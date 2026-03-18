import { Meteor } from 'meteor/meteor';
import { check, Match } from 'meteor/check';
import { Roles } from 'meteor/roles';
import { Email } from 'meteor/email';
import { Tickets } from './collection';

let renderEmail;
if (Meteor.isServer) {
  renderEmail = require('../../email/render').renderEmail;
}

Meteor.methods({
  async 'tickets.create'({ title, description, priority }) {
    check(title, String);
    check(description, String);
    check(priority, Match.OneOf('low', 'medium', 'high'));
    if (!this.userId) throw new Meteor.Error('not-authorized');

    const ticketId = await Tickets.insertAsync({
      title,
      description,
      priority,
      status: 'open',
      createdBy: this.userId,
      assignedTo: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      resolvedAt: null,
      messages: [],
    });

    if (Meteor.isServer) {
      const user = await Meteor.users.findOneAsync(this.userId);
      const email = user?.emails?.[0]?.address;
      if (email) {
        const html = await renderEmail('ticket-created.mjml', {
          userName: email.split('@')[0],
          ticketTitle: title,
          ticketId,
          appUrl: Meteor.absoluteUrl(),
        });
        await Email.sendAsync({
          from: 'Helpdesk <noreply@helpdesk.local>',
          to: email,
          subject: `Ticket #${ticketId.slice(-6)} created: ${title}`,
          html,
        });
      }
    }

    return ticketId;
  },

  async 'tickets.assign'(ticketId, agentId) {
    check(ticketId, String);
    check(agentId, String);
    if (!this.userId) throw new Meteor.Error('not-authorized');
    if (!await Roles.userIsInRoleAsync(this.userId, 'tickets.assign')) {
      throw new Meteor.Error('not-authorized', 'Cannot assign tickets');
    }

    await Tickets.updateAsync(ticketId, {
      $set: { assignedTo: agentId, status: 'in-progress', updatedAt: new Date() },
    });

    if (Meteor.isServer) {
      const agent = await Meteor.users.findOneAsync(agentId);
      const ticket = await Tickets.findOneAsync(ticketId);
      const email = agent?.emails?.[0]?.address;
      if (email && ticket) {
        const html = await renderEmail('ticket-assigned.mjml', {
          agentName: email.split('@')[0],
          ticketTitle: ticket.title,
          ticketId,
          appUrl: Meteor.absoluteUrl(),
        });
        await Email.sendAsync({
          from: 'Helpdesk <noreply@helpdesk.local>',
          to: email,
          subject: `Ticket assigned to you: ${ticket.title}`,
          html,
        });
      }
    }
  },

  async 'tickets.resolve'(ticketId) {
    check(ticketId, String);
    if (!this.userId) throw new Meteor.Error('not-authorized');
    if (!await Roles.userIsInRoleAsync(this.userId, 'tickets.resolve')) {
      throw new Meteor.Error('not-authorized', 'Cannot resolve tickets');
    }

    const ticket = await Tickets.findOneAsync(ticketId);
    if (!ticket) throw new Meteor.Error('not-found');

    await Tickets.updateAsync(ticketId, {
      $set: { status: 'resolved', resolvedAt: new Date(), updatedAt: new Date() },
    });

    if (Meteor.isServer) {
      const creator = await Meteor.users.findOneAsync(ticket.createdBy);
      const email = creator?.emails?.[0]?.address;
      if (email) {
        const html = await renderEmail('ticket-resolved.mjml', {
          userName: email.split('@')[0],
          ticketTitle: ticket.title,
          ticketId,
          appUrl: Meteor.absoluteUrl(),
        });
        await Email.sendAsync({
          from: 'Helpdesk <noreply@helpdesk.local>',
          to: email,
          subject: `Ticket resolved: ${ticket.title}`,
          html,
        });
      }
    }
  },

  async 'tickets.close'(ticketId) {
    check(ticketId, String);
    if (!this.userId) throw new Meteor.Error('not-authorized');

    const ticket = await Tickets.findOneAsync(ticketId);
    if (!ticket) throw new Meteor.Error('not-found');

    const canCloseAny = await Roles.userIsInRoleAsync(this.userId, 'tickets.view.all');
    if (ticket.createdBy !== this.userId && !canCloseAny) {
      throw new Meteor.Error('not-authorized', 'Cannot close this ticket');
    }

    await Tickets.updateAsync(ticketId, {
      $set: { status: 'closed', updatedAt: new Date() },
    });
  },

  async 'tickets.addMessage'(ticketId, text) {
    check(ticketId, String);
    check(text, String);
    if (!this.userId) throw new Meteor.Error('not-authorized');

    const ticket = await Tickets.findOneAsync(ticketId);
    if (!ticket) throw new Meteor.Error('not-found');

    const canViewAll = await Roles.userIsInRoleAsync(this.userId, 'tickets.view.all');
    if (ticket.createdBy !== this.userId && !canViewAll) {
      throw new Meteor.Error('not-authorized');
    }

    await Tickets.updateAsync(ticketId, {
      $push: { messages: { userId: this.userId, text, createdAt: new Date() } },
      $set: { updatedAt: new Date() },
    });
  },

  async 'tickets.setStatus'(ticketId, status) {
    check(ticketId, String);
    check(status, Match.OneOf('open', 'in-progress', 'resolved', 'closed'));
    if (!this.userId) throw new Meteor.Error('not-authorized');

    const ticket = await Tickets.findOneAsync(ticketId);
    if (!ticket) throw new Meteor.Error('not-found');

    const canManageAll = await Roles.userIsInRoleAsync(this.userId, 'tickets.view.all');
    if (ticket.createdBy !== this.userId && !canManageAll) {
      throw new Meteor.Error('not-authorized', 'Cannot update this ticket');
    }

    const update = { status, updatedAt: new Date() };
    if (status === 'resolved' && !ticket.resolvedAt) {
      update.resolvedAt = new Date();
    }

    await Tickets.updateAsync(ticketId, { $set: update });
  },
});

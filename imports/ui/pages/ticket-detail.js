import { Meteor } from 'meteor/meteor';
import { Template } from 'meteor/templating';
import { FlowRouter } from 'meteor/ostrio:flow-router-extra';
import { Roles } from 'meteor/roles';
import { Tickets } from '../../api/tickets/collection';
import '../components/message';
import './ticket-detail.html';

const STATUS_COLORS = { open: 'primary', 'in-progress': 'warning', resolved: 'success', closed: 'secondary' };
const PRIORITY_COLORS = { low: 'info', medium: 'warning', high: 'danger' };

Template.ticketDetail.onCreated(function () {
  this.autorun(() => {
    const id = FlowRouter.getParam('id');
    if (id) {
      this.subscribe('tickets.single', id);
      this.subscribe('users.agents');
    }
  });
});

Template.ticketDetail.helpers({
  ticket() {
    return Tickets.findOne(FlowRouter.getParam('id'));
  },
  statusColor(status) { return STATUS_COLORS[status] || 'light'; },
  priorityColor(priority) { return PRIORITY_COLORS[priority] || 'light'; },
  userName(userId) {
    if (!userId) return '—';
    const user = Meteor.users.findOne(userId);
    return user?.emails?.[0]?.address?.split('@')[0] || '—';
  },
  formatDate(date) {
    return date ? date.toLocaleString() : '—';
  },
  agents() {
    return Meteor.users.find({});
  },
  agentEmail(agent) {
    return agent?.emails?.[0]?.address || '—';
  },
  canResolve(status) {
    return status !== 'resolved' && status !== 'closed';
  },
  canClose(ticket) {
    if (ticket.status === 'closed') return false;
    const canViewAll = Roles.userIsInRole(Meteor.userId(), 'tickets.view.all');
    return ticket.createdBy === Meteor.userId() || canViewAll;
  },
  canMessage(ticket) {
    if (ticket.status === 'closed') return false;
    const canViewAll = Roles.userIsInRole(Meteor.userId(), 'tickets.view.all');
    return ticket.createdBy === Meteor.userId() || canViewAll;
  },
});

Template.ticketDetail.events({
  async 'click .btn-assign'(e, instance) {
    const agentId = instance.find('.select-agent')?.value;
    if (!agentId) return alert('Please select an agent');
    const ticketId = FlowRouter.getParam('id');
    try {
      await Meteor.callAsync('tickets.assign', ticketId, agentId);
    } catch (err) {
      alert(err.reason || err.message);
    }
  },

  async 'click .btn-resolve'(e) {
    const ticketId = FlowRouter.getParam('id');
    try {
      await Meteor.callAsync('tickets.resolve', ticketId);
    } catch (err) {
      alert(err.reason || err.message);
    }
  },

  async 'click .btn-close-ticket'(e) {
    const ticketId = FlowRouter.getParam('id');
    try {
      await Meteor.callAsync('tickets.close', ticketId);
    } catch (err) {
      alert(err.reason || err.message);
    }
  },

  async 'submit .add-message-form'(e) {
    e.preventDefault();
    const ticketId = FlowRouter.getParam('id');
    const text = e.target.text.value.trim();
    if (!text) return;
    try {
      await Meteor.callAsync('tickets.addMessage', ticketId, text);
      e.target.reset();
    } catch (err) {
      alert(err.reason || err.message);
    }
  },
});

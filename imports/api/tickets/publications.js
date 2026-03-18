import { Meteor } from 'meteor/meteor';
import { Roles } from 'meteor/roles';
import { Tickets } from './collection';

Meteor.publish('tickets.own', function () {
  if (!this.userId) return this.ready();
  return Tickets.find({ createdBy: this.userId });
});

Meteor.publish('tickets.all', async function () {
  if (!this.userId) return this.ready();
  if (!await Roles.userIsInRoleAsync(this.userId, 'tickets.view.all')) {
    return this.ready();
  }
  return Tickets.find({});
});

Meteor.publish('tickets.single', function (ticketId) {
  if (!this.userId) return this.ready();
  return Tickets.find({ _id: ticketId });
});

Meteor.publish('tickets.stats', async function () {
  if (!this.userId) return this.ready();
  if (!await Roles.userIsInRoleAsync(this.userId, 'dashboard.view')) {
    return this.ready();
  }
  return Tickets.find({}, {
    fields: { status: 1, createdAt: 1, resolvedAt: 1, assignedTo: 1 },
  });
});

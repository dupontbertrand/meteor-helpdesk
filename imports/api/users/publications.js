import { Meteor } from 'meteor/meteor';
import { Roles } from 'meteor/roles';

Meteor.publish('users.all', async function () {
  if (!this.userId) return this.ready();
  if (!await Roles.userIsInRoleAsync(this.userId, 'users.manage')) {
    return this.ready();
  }
  return Meteor.users.find({}, {
    fields: { emails: 1, createdAt: 1 },
  });
});

Meteor.publish('users.agents', async function () {
  if (!this.userId) return this.ready();
  if (!await Roles.userIsInRoleAsync(this.userId, 'tickets.assign')) {
    return this.ready();
  }
  return Meteor.users.find({}, {
    fields: { emails: 1 },
  });
});

Meteor.publish(null, function () {
  if (!this.userId) return this.ready();
  return Meteor.roleAssignment.find({ 'user._id': this.userId });
});

Meteor.publish('roleAssignments.all', async function () {
  if (!this.userId) return this.ready();
  if (!await Roles.userIsInRoleAsync(this.userId, 'users.manage')) {
    return this.ready();
  }
  return Meteor.roleAssignment.find({});
});

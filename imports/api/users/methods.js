import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import { check, Match } from 'meteor/check';
import { Roles } from 'meteor/roles';

Meteor.methods({
  async 'users.setRole'(userId, roleName) {
    check(userId, String);
    check(roleName, Match.OneOf('admin', 'agent', 'user'));
    if (!this.userId) throw new Meteor.Error('not-authorized');
    if (!await Roles.userIsInRoleAsync(this.userId, 'users.manage')) {
      throw new Meteor.Error('not-authorized', 'Cannot manage users');
    }
    await Roles.setUserRolesAsync(userId, [roleName]);
  },

  async 'users.sendResetEmail'(userId) {
    check(userId, String);
    if (!this.userId) throw new Meteor.Error('not-authorized');
    if (!await Roles.userIsInRoleAsync(this.userId, 'users.manage')) {
      throw new Meteor.Error('not-authorized', 'Cannot manage users');
    }
    await Accounts.sendResetPasswordEmail(userId);
  },

  async 'users.delete'(userId) {
    check(userId, String);
    if (!this.userId) throw new Meteor.Error('not-authorized');
    if (!await Roles.userIsInRoleAsync(this.userId, 'users.manage')) {
      throw new Meteor.Error('not-authorized', 'Cannot manage users');
    }
    if (userId === this.userId) {
      throw new Meteor.Error('bad-request', 'Cannot delete yourself');
    }
    await Meteor.users.removeAsync(userId);
  },
});

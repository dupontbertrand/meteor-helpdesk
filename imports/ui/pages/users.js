import { Meteor } from 'meteor/meteor';
import { Template } from 'meteor/templating';
import { Roles } from 'meteor/roles';
import './users.html';

const ROLE_COLORS = { admin: 'danger', agent: 'warning', user: 'secondary' };

Template.usersPage.onCreated(function () {
  this.subscribe('users.all');
  this.subscribe('roleAssignments.all');
});

Template.usersPage.helpers({
  allUsers() {
    return Meteor.users.find({}, { sort: { createdAt: 1 } });
  },
  userEmail(user) {
    return user?.emails?.[0]?.address || '—';
  },
  currentRole(user) {
    for (const role of ['admin', 'agent', 'user']) {
      if (Roles.userIsInRole(user._id, role)) return role;
    }
    return 'none';
  },
  roleColor(role) {
    return ROLE_COLORS[role] || 'light';
  },
  isSelf(userId) {
    return userId === Meteor.userId();
  },
  formatDate(date) {
    return date ? date.toLocaleDateString() : '—';
  },
});

Template.usersPage.events({
  async 'click .btn-delete-user'(e) {
    const userId = e.currentTarget.dataset.userId;
    if (!confirm('Delete this user? This cannot be undone.')) return;
    try {
      await Meteor.callAsync('users.delete', userId);
    } catch (err) {
      alert(err.reason || err.message);
    }
  },
});

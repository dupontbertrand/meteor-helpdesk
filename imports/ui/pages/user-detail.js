import { Meteor } from 'meteor/meteor';
import { Template } from 'meteor/templating';
import { ReactiveVar } from 'meteor/reactive-var';
import { FlowRouter } from 'meteor/ostrio:flow-router-extra';
import { Roles } from 'meteor/roles';
import './user-detail.html';

const ROLE_COLORS = { admin: 'danger', agent: 'warning', user: 'secondary' };

Template.userDetail.onCreated(function () {
  this.formResult = new ReactiveVar('');
  this.subscribe('users.all');
  this.subscribe('roleAssignments.all');
});

Template.userDetail.helpers({
  user() {
    return Meteor.users.findOne(FlowRouter.getParam('id'));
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
  roles() {
    const userId = FlowRouter.getParam('id');
    return [
      { name: 'admin', label: 'Admin', color: 'danger', active: Roles.userIsInRole(userId, 'admin') },
      { name: 'agent', label: 'Agent', color: 'warning', active: Roles.userIsInRole(userId, 'agent') },
      { name: 'user', label: 'User', color: 'secondary', active: Roles.userIsInRole(userId, 'user') },
    ];
  },
  emailVerified(user) {
    return user?.emails?.[0]?.verified;
  },
  formatDate(date) {
    return date ? date.toLocaleString() : '—';
  },
  isSelf(userId) {
    return userId === Meteor.userId();
  },
  formResult() {
    return Template.instance().formResult.get();
  },
});

Template.userDetail.events({
  async 'click .btn-set-role'(e) {
    const role = e.currentTarget.dataset.role;
    const userId = FlowRouter.getParam('id');
    try {
      await Meteor.callAsync('users.setRole', userId, role);
    } catch (err) {
      alert(err.reason || err.message);
    }
  },

  async 'click .btn-send-reset'(e, instance) {
    const userId = FlowRouter.getParam('id');
    instance.formResult.set('Sending...');
    try {
      await Meteor.callAsync('users.sendResetEmail', userId);
      instance.formResult.set('Reset email sent — check /__meteor_mail__/');
    } catch (err) {
      instance.formResult.set(`Error: ${err.reason || err.message}`);
    }
  },

  async 'click .btn-delete-user'(e) {
    const userId = FlowRouter.getParam('id');
    if (!confirm('Delete this user? This cannot be undone.')) return;
    try {
      await Meteor.callAsync('users.delete', userId);
      FlowRouter.go('/users');
    } catch (err) {
      alert(err.reason || err.message);
    }
  },
});

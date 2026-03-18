import { Meteor } from 'meteor/meteor';
import { Template } from 'meteor/templating';
import { FlowRouter } from 'meteor/ostrio:flow-router-extra';
import { Roles } from 'meteor/roles';
import './app.html';

Template.App_layout.helpers({
  isActive(routeName) {
    return FlowRouter.getRouteName() === routeName;
  },
  userEmail() {
    return Meteor.user()?.emails?.[0]?.address;
  },
  userRole() {
    const userId = Meteor.userId();
    if (!userId) return '';
    for (const role of ['admin', 'agent', 'user']) {
      if (Roles.userIsInRole(userId, role)) return role;
    }
    return '';
  },
});

Template.App_layout.events({
  'click #btn-logout'(e) {
    e.preventDefault();
    Meteor.logout(() => FlowRouter.go('/login'));
  },
});

import { Meteor } from 'meteor/meteor';
import { Template } from 'meteor/templating';
import { ReactiveVar } from 'meteor/reactive-var';
import { Accounts } from 'meteor/accounts-base';
import { FlowRouter } from 'meteor/ostrio:flow-router-extra';
import './login.html';

Template.login.onCreated(function () {
  this.isLoginMode = new ReactiveVar(true);
  this.error = new ReactiveVar('');
});

Template.login.helpers({
  isLoginMode() { return Template.instance().isLoginMode.get(); },
  error() { return Template.instance().error.get(); },
});

Template.login.events({
  'click [data-mode]'(e, instance) {
    e.preventDefault();
    instance.isLoginMode.set(e.currentTarget.dataset.mode === 'login');
    instance.error.set('');
  },

  'submit .auth-form'(e, instance) {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;
    instance.error.set('');

    const callback = (err) => {
      if (err) {
        instance.error.set(err.reason || err.message);
      } else {
        FlowRouter.go('/tickets');
      }
    };

    if (instance.isLoginMode.get()) {
      Meteor.loginWithPassword(email, password, callback);
    } else {
      Accounts.createUser({ email, password }, callback);
    }
  },
});

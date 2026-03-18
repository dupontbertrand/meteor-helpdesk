import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import { FlowRouter } from 'meteor/ostrio:flow-router-extra';
import { BlazeLayout } from 'meteor/harry97:blaze-layout';

// Handle accounts token URLs
Accounts.onResetPasswordLink((token, done) => {
  const newPassword = prompt('Enter your new password:');
  if (newPassword) {
    Accounts.resetPassword(token, newPassword, (err) => {
      if (err) {
        alert('Reset failed: ' + err.message);
      } else {
        alert('Password reset successfully!');
        FlowRouter.go('/tickets');
      }
      done();
    });
  } else {
    done();
  }
});

Accounts.onEnrollmentLink((token, done) => {
  const newPassword = prompt('Set your password:');
  if (newPassword) {
    Accounts.resetPassword(token, newPassword, (err) => {
      if (err) {
        alert('Enrollment failed: ' + err.message);
      } else {
        alert('Password set successfully!');
        FlowRouter.go('/tickets');
      }
      done();
    });
  } else {
    done();
  }
});

Accounts.onEmailVerificationLink((token, done) => {
  Accounts.verifyEmail(token, (err) => {
    if (err) {
      alert('Verification failed: ' + err.message);
    } else {
      alert('Email verified!');
    }
    done();
  });
});

// Import all templates so they're registered
import '../../ui/layouts/app';
import '../../ui/pages/login';
import '../../ui/pages/tickets-list';
import '../../ui/pages/ticket-detail';
import '../../ui/pages/dashboard';
import '../../ui/pages/users';
import '../../ui/pages/user-detail';

const requireLogin = (context, redirect) => {
  if (!Meteor.userId()) {
    redirect('/login');
  }
};

const requireLogout = (context, redirect) => {
  if (Meteor.userId()) {
    redirect('/tickets');
  }
};

FlowRouter.route('/', {
  name: 'home',
  triggersEnter: [requireLogin],
  action() {
    FlowRouter.go('/tickets');
  },
});

FlowRouter.route('/login', {
  name: 'login',
  triggersEnter: [requireLogout],
  action() {
    BlazeLayout.render('App_layout', { main: 'login' });
  },
});

FlowRouter.route('/tickets', {
  name: 'tickets',
  triggersEnter: [requireLogin],
  action() {
    BlazeLayout.render('App_layout', { main: 'ticketsList' });
  },
});

FlowRouter.route('/ticket/:id', {
  name: 'ticket.detail',
  triggersEnter: [requireLogin],
  action() {
    BlazeLayout.render('App_layout', { main: 'ticketDetail' });
  },
});

FlowRouter.route('/dashboard', {
  name: 'dashboard',
  triggersEnter: [requireLogin],
  action() {
    BlazeLayout.render('App_layout', { main: 'dashboard' });
  },
});

FlowRouter.route('/users', {
  name: 'users',
  triggersEnter: [requireLogin],
  action() {
    BlazeLayout.render('App_layout', { main: 'usersPage' });
  },
});

FlowRouter.route('/user/:id', {
  name: 'user.detail',
  triggersEnter: [requireLogin],
  action() {
    BlazeLayout.render('App_layout', { main: 'userDetail' });
  },
});

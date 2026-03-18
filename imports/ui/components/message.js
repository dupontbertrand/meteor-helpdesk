import { Meteor } from 'meteor/meteor';
import { Template } from 'meteor/templating';
import './message.html';

Template.messageItem.helpers({
  isOwn() { return this.userId === Meteor.userId(); },
  senderName() {
    const user = Meteor.users.findOne(this.userId);
    return user?.emails?.[0]?.address?.split('@')[0] || 'Unknown';
  },
  formatTime(date) {
    if (!date) return '';
    return date.toLocaleString();
  },
});

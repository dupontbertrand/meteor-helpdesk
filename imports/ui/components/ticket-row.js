import { Meteor } from 'meteor/meteor';
import { Template } from 'meteor/templating';
import './ticket-row.html';

const STATUS_COLORS = { open: 'primary', 'in-progress': 'warning', resolved: 'success', closed: 'secondary' };
const PRIORITY_COLORS = { low: 'info', medium: 'warning', high: 'danger' };

Template.ticketRow.helpers({
  statusColor() { return STATUS_COLORS[this.status] || 'light'; },
  priorityColor() { return PRIORITY_COLORS[this.priority] || 'light'; },
  assignedName() {
    if (!this.assignedTo) return '—';
    const user = Meteor.users.findOne(this.assignedTo);
    return user?.emails?.[0]?.address?.split('@')[0] || '—';
  },
  formatDate(date) {
    if (!date) return '—';
    return date.toLocaleDateString();
  },
});

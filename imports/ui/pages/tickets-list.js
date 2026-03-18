import { Meteor } from 'meteor/meteor';
import { Template } from 'meteor/templating';
import { Roles } from 'meteor/roles';
import { Modal } from 'bootstrap';
import { Tickets } from '../../api/tickets/collection';
import './tickets-list.html';

const COLUMNS = [
  { status: 'open', label: 'Open', color: 'primary' },
  { status: 'in-progress', label: 'In Progress', color: 'warning' },
  { status: 'resolved', label: 'Resolved', color: 'success' },
  { status: 'closed', label: 'Closed', color: 'secondary' },
];

const PRIORITY_COLORS = { low: 'info', medium: 'warning', high: 'danger' };

let draggedTicketId = null;

Template.ticketsList.onCreated(function () {
  this.autorun(() => {
    const canViewAll = Roles.userIsInRole(Meteor.userId(), 'tickets.view.all');
    if (canViewAll) {
      this.subscribe('tickets.all');
    } else {
      this.subscribe('tickets.own');
    }
  });
});

Template.ticketsList.onRendered(function () {
  // Delegate drag events on the kanban board
  const board = this.find('.kanban-board');
  if (!board) return;

  board.addEventListener('dragstart', (e) => {
    const card = e.target.closest('.kanban-card');
    if (!card) return;
    draggedTicketId = card.dataset.ticketId;
    card.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });

  board.addEventListener('dragend', (e) => {
    const card = e.target.closest('.kanban-card');
    if (card) card.classList.remove('dragging');
    draggedTicketId = null;
    board.querySelectorAll('.kanban-cards').forEach(c => c.classList.remove('drag-over'));
  });

  board.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const column = e.target.closest('.kanban-cards');
    if (column) {
      board.querySelectorAll('.kanban-cards').forEach(c => c.classList.remove('drag-over'));
      column.classList.add('drag-over');
    }
  });

  board.addEventListener('dragleave', (e) => {
    const column = e.target.closest('.kanban-cards');
    if (column && !column.contains(e.relatedTarget)) {
      column.classList.remove('drag-over');
    }
  });

  board.addEventListener('drop', async (e) => {
    e.preventDefault();
    const column = e.target.closest('.kanban-cards');
    if (!column || !draggedTicketId) return;
    column.classList.remove('drag-over');

    const newStatus = column.dataset.status;
    try {
      await Meteor.callAsync('tickets.setStatus', draggedTicketId, newStatus);
    } catch (err) {
      alert(err.reason || err.message);
    }
  });
});

Template.ticketsList.helpers({
  columns() {
    return COLUMNS.map(col => ({
      ...col,
      tickets: Tickets.find({ status: col.status }, { sort: { updatedAt: -1 } }).fetch(),
      count: Tickets.find({ status: col.status }).count(),
    }));
  },
  priorityColor(priority) { return PRIORITY_COLORS[priority] || 'light'; },
  userName(userId) {
    if (!userId) return '';
    const user = Meteor.users.findOne(userId);
    return user?.emails?.[0]?.address?.split('@')[0] || '';
  },
  formatDate(date) {
    if (!date) return '';
    return date.toLocaleDateString();
  },
});

Template.ticketsList.events({
  async 'submit .new-ticket-form'(e) {
    e.preventDefault();
    const { title, description, priority } = e.target;
    try {
      await Meteor.callAsync('tickets.create', {
        title: title.value,
        description: description.value,
        priority: priority.value,
      });
      e.target.reset();
      Modal.getInstance(document.getElementById('newTicketModal'))?.hide();
    } catch (err) {
      alert(err.reason || err.message);
    }
  },
});

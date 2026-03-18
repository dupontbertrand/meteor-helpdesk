import { Meteor } from 'meteor/meteor';
import { Template } from 'meteor/templating';
import { Chart } from 'chart.js/auto';
import { Tickets } from '../../api/tickets/collection';
import './dashboard.html';

Template.dashboard.onCreated(function () {
  this.subscribe('tickets.stats');
  this.subscribe('users.agents');
  this.charts = [];
});

Template.dashboard.onRendered(function () {
  this.autorun(() => {
    const tickets = Tickets.find().fetch();
    if (!tickets.length) return;

    // Destroy previous charts before re-creating
    this.charts.forEach(c => c.destroy());
    this.charts = [];

    // --- Doughnut: tickets by status ---
    const statusCounts = { open: 0, 'in-progress': 0, resolved: 0, closed: 0 };
    tickets.forEach(t => { if (statusCounts[t.status] != null) statusCounts[t.status]++; });

    const statusCtx = this.find('#statusChart');
    if (statusCtx) {
      this.charts.push(new Chart(statusCtx, {
        type: 'doughnut',
        data: {
          labels: ['Open', 'In Progress', 'Resolved', 'Closed'],
          datasets: [{
            data: Object.values(statusCounts),
            backgroundColor: ['#0d6efd', '#ffc107', '#198754', '#6c757d'],
          }],
        },
        options: { responsive: true, maintainAspectRatio: false },
      }));
    }

    // --- Line: tickets per day (last 7 days) ---
    const now = new Date();
    const labels = [];
    const dailyCounts = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const key = d.toLocaleDateString('en', { month: 'short', day: 'numeric' });
      labels.push(key);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const dayEnd = new Date(dayStart.getTime() + 86400000);
      dailyCounts.push(tickets.filter(t => t.createdAt >= dayStart && t.createdAt < dayEnd).length);
    }

    const dailyCtx = this.find('#dailyChart');
    if (dailyCtx) {
      this.charts.push(new Chart(dailyCtx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Tickets',
            data: dailyCounts,
            borderColor: '#0d6efd',
            backgroundColor: 'rgba(13,110,253,0.1)',
            fill: true,
            tension: 0.3,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
        },
      }));
    }

    // --- Bar: avg resolution time by agent ---
    const agentTimes = {};
    tickets.filter(t => t.resolvedAt && t.assignedTo).forEach(t => {
      const hours = (t.resolvedAt - t.createdAt) / 3600000;
      if (!agentTimes[t.assignedTo]) agentTimes[t.assignedTo] = [];
      agentTimes[t.assignedTo].push(hours);
    });

    const agentLabels = [];
    const agentAvgs = [];
    for (const [agentId, times] of Object.entries(agentTimes)) {
      const user = Meteor.users.findOne(agentId);
      agentLabels.push(user?.emails?.[0]?.address?.split('@')[0] || agentId.slice(-6));
      agentAvgs.push(Math.round(times.reduce((a, b) => a + b, 0) / times.length));
    }

    const resCtx = this.find('#resolutionChart');
    if (resCtx) {
      this.charts.push(new Chart(resCtx, {
        type: 'bar',
        data: {
          labels: agentLabels,
          datasets: [{
            label: 'Avg Hours',
            data: agentAvgs,
            backgroundColor: '#198754',
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { beginAtZero: true } },
        },
      }));
    }
  });
});

Template.dashboard.onDestroyed(function () {
  this.charts.forEach(c => c.destroy());
});

Template.dashboard.helpers({
  totalTickets() { return Tickets.find().count(); },
  countByStatus(status) { return Tickets.find({ status }).count(); },
});

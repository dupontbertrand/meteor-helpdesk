import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import { Roles } from 'meteor/roles';
import { Tickets } from '../../api/tickets/collection';

Meteor.startup(async () => {
  // --- Permissions (leaf roles) ---
  const permissions = [
    'tickets.create', 'tickets.view.own',
    'tickets.view.all', 'tickets.assign', 'tickets.resolve',
    'users.manage', 'agents.manage', 'dashboard.view',
  ];
  for (const p of permissions) {
    await Roles.createRoleAsync(p, { unlessExists: true });
  }

  // --- Role groups ---
  await Roles.createRoleAsync('user', { unlessExists: true });
  await Roles.createRoleAsync('agent', { unlessExists: true });
  await Roles.createRoleAsync('admin', { unlessExists: true });

  // --- Hierarchy: admin → agent → user ---
  await Roles.addRolesToParentAsync(['tickets.create', 'tickets.view.own'], 'user');
  await Roles.addRolesToParentAsync('user', 'agent');
  await Roles.addRolesToParentAsync(['tickets.view.all', 'tickets.assign', 'tickets.resolve'], 'agent');
  await Roles.addRolesToParentAsync('agent', 'admin');
  await Roles.addRolesToParentAsync(['users.manage', 'agents.manage', 'dashboard.view'], 'admin');

  // --- Seed users ---
  const userCount = await Meteor.users.find().countAsync();
  if (userCount > 0) return;

  const adminId = await Accounts.createUserAsync({ email: 'admin@test.com', password: 'password' });
  const agentId = await Accounts.createUserAsync({ email: 'agent@test.com', password: 'password' });
  const userId = await Accounts.createUserAsync({ email: 'user@test.com', password: 'password' });

  await Roles.addUsersToRolesAsync(adminId, 'admin');
  await Roles.addUsersToRolesAsync(agentId, 'agent');
  await Roles.addUsersToRolesAsync(userId, 'user');

  console.log('Seeded 3 users: admin@test.com, agent@test.com, user@test.com (password: password)');

  // --- Seed tickets ---
  const now = Date.now();
  const DAY = 86400000;
  const statuses = ['open', 'in-progress', 'resolved', 'closed'];
  const priorities = ['low', 'medium', 'high'];

  const sampleTickets = [
    { title: 'Cannot login to dashboard', description: 'I get a 403 error when trying to access the admin dashboard.', status: 'open', priority: 'high', createdBy: userId, assignedTo: null, daysAgo: 6 },
    { title: 'Email notifications not received', description: 'I created a ticket yesterday but never got the confirmation email.', status: 'in-progress', priority: 'medium', createdBy: userId, assignedTo: agentId, daysAgo: 5 },
    { title: 'Password reset link expired', description: 'The reset link I received says it has expired after only 10 minutes.', status: 'resolved', priority: 'medium', createdBy: userId, assignedTo: agentId, daysAgo: 5, resolvedDaysAgo: 4 },
    { title: 'Feature request: dark mode', description: 'It would be great to have a dark mode option in the app.', status: 'open', priority: 'low', createdBy: userId, assignedTo: null, daysAgo: 4 },
    { title: 'Page loads slowly on mobile', description: 'The tickets page takes over 5 seconds to load on my phone.', status: 'in-progress', priority: 'high', createdBy: userId, assignedTo: agentId, daysAgo: 4 },
    { title: 'Typo in welcome email', description: 'The welcome email says "Welcom" instead of "Welcome".', status: 'resolved', priority: 'low', createdBy: userId, assignedTo: agentId, daysAgo: 3, resolvedDaysAgo: 2 },
    { title: 'Cannot upload attachments', description: 'When I try to attach a file to a ticket, nothing happens.', status: 'open', priority: 'medium', createdBy: userId, assignedTo: null, daysAgo: 3 },
    { title: 'Two-factor authentication broken', description: '2FA codes are not accepted even though they are correct.', status: 'in-progress', priority: 'high', createdBy: userId, assignedTo: agentId, daysAgo: 2 },
    { title: 'Export tickets to CSV', description: 'We need the ability to export tickets to a CSV file for reporting.', status: 'closed', priority: 'low', createdBy: userId, assignedTo: agentId, daysAgo: 6, resolvedDaysAgo: 1 },
    { title: 'Search not finding results', description: 'Searching for tickets by title returns no results even when tickets exist.', status: 'open', priority: 'medium', createdBy: userId, assignedTo: null, daysAgo: 1 },
    { title: 'Notification sounds too loud', description: 'The browser notification sound is very loud and there is no volume control.', status: 'resolved', priority: 'low', createdBy: userId, assignedTo: agentId, daysAgo: 1, resolvedDaysAgo: 0 },
    { title: 'API rate limiting errors', description: 'Getting 429 errors when making multiple API calls in quick succession.', status: 'in-progress', priority: 'high', createdBy: userId, assignedTo: agentId, daysAgo: 0 },
  ];

  for (const t of sampleTickets) {
    const createdAt = new Date(now - t.daysAgo * DAY + Math.random() * DAY * 0.5);
    const resolvedAt = t.resolvedDaysAgo != null ? new Date(now - t.resolvedDaysAgo * DAY) : null;

    const messages = [
      { userId: t.createdBy, text: t.description, createdAt },
    ];
    if (t.assignedTo) {
      messages.push({
        userId: t.assignedTo,
        text: 'I\'m looking into this.',
        createdAt: new Date(createdAt.getTime() + 3600000),
      });
    }
    if (t.status === 'resolved' || t.status === 'closed') {
      messages.push({
        userId: t.assignedTo || agentId,
        text: 'This has been fixed. Please let us know if the issue persists.',
        createdAt: resolvedAt || new Date(createdAt.getTime() + 7200000),
      });
    }

    await Tickets.insertAsync({
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
      createdBy: t.createdBy,
      assignedTo: t.assignedTo,
      createdAt,
      updatedAt: resolvedAt || createdAt,
      resolvedAt,
      messages,
    });
  }

  console.log(`Seeded ${sampleTickets.length} tickets`);
});

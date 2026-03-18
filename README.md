# Meteor Helpdesk

A helpdesk ticket system demonstrating Meteor 3.4+ with Blaze, built-in roles & permissions, MJML email templates, Chart.js dashboards, and Bootstrap 5.

## Quick Start

```bash
cd meteor-helpdesk
meteor npm install
meteor
```

Open http://localhost:3000

## Why This Example?

This app demonstrates:

- **Hierarchical roles & granular permissions** with Meteor's built-in `roles` package (since 3.1.0)
- **Permission-based access control** in methods, publications, and Blaze templates (`{{#if isInRole}}`)
- **MJML email templates** compiled server-side with variable substitution
- **Email preview in dev mode** with `dupontbertrand:mail-preview` at `/__meteor_mail__/`
- **Chart.js dashboards** with reactive Meteor data
- **Bootstrap 5** integration via npm
- **Flow Router** for client-side routing
- **Meteor 3 async patterns** (async methods, `insertAsync`, `updateAsync`, etc.)

## Stack

- Meteor 3.4+ / Blaze
- Bootstrap 5 (npm)
- Chart.js (npm)
- MJML (npm)
- accounts-password (Meteor core)
- roles (Meteor core)
- dupontbertrand:mail-preview (dev-only)
- ostrio:flow-router-extra

## Test Accounts

| Email | Password | Role |
|-------|----------|------|
| admin@test.com | password | Admin |
| agent@test.com | password | Agent |
| user@test.com | password | User |

## Roles & Permissions

```
admin → agent → user

Permissions:
  user:  tickets.create, tickets.view.own
  agent: tickets.view.all, tickets.assign, tickets.resolve
  admin: users.manage, agents.manage, dashboard.view
```

## Email Preview

In development, all outgoing emails are captured by the mail-preview package.
Visit http://localhost:3000/__meteor_mail__/ to view them.

Emails are sent when:
- A ticket is created (to the creator)
- A ticket is assigned (to the agent)
- A ticket is resolved (to the creator)

## License

MIT

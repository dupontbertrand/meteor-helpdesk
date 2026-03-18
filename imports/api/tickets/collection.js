import { Mongo } from 'meteor/mongo';

/**
 * @typedef {Object} Ticket
 * @property {string} _id
 * @property {string} title
 * @property {string} description
 * @property {'open'|'in-progress'|'resolved'|'closed'} status
 * @property {'low'|'medium'|'high'} priority
 * @property {string} createdBy - userId
 * @property {string} [assignedTo] - userId
 * @property {Date} createdAt
 * @property {Date} updatedAt
 * @property {Date} [resolvedAt]
 * @property {Array<{userId: string, text: string, createdAt: Date}>} messages
 */

export const Tickets = new Mongo.Collection('tickets');

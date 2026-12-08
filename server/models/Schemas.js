const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['agency', 'client'], required: true },
  companyName: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

const workspaceSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { type: String, default: 'Web & App Development' },
  description: { type: String, default: '' },
  agencyLead: { type: String, required: true },
  clientName: { type: String, required: true },
  clientCompany: { type: String, required: true },
  baseBudget: { type: Number, required: true },
  status: { type: String, enum: ['active', 'completed', 'archived'], default: 'active' },
  targetDate: { type: String, required: true },
});

const milestoneSchema = new mongoose.Schema({
  workspaceId: { type: String, required: true, index: true },
  code: { type: String, required: true },
  phase: { type: String, required: true },
  deliverableUrl: { type: String, default: '#' },
  deliverableLabel: { type: String, default: 'Deliverable Package' },
  dueDate: { type: String, required: true },
  amount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['In Progress', 'Ready for Review', 'Approved'],
    default: 'In Progress',
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Approved', 'Paid'],
    default: 'Pending',
  },
  approvedAt: { type: String, default: null },
  stamp: { type: String, default: null },
});

const changeRequestSchema = new mongoose.Schema({
  workspaceId: { type: String, required: true, index: true },
  code: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  extraCost: { type: Number, required: true },
  extraDays: { type: Number, required: true },
  status: {
    type: String,
    enum: ['Pending Approval', 'Approved & Locked', 'Declined'],
    default: 'Pending Approval',
  },
  locked: { type: Boolean, default: false },
  createdAt: { type: String, required: true },
  decidedAt: { type: String, default: null },
  stamp: { type: String, default: null },
});

const auditLogSchema = new mongoose.Schema({
  workspaceId: { type: String, required: true, index: true },
  code: { type: String, required: true },
  timestamp: { type: String, required: true },
  eventType: { type: String, required: true },
  itemRef: { type: String, required: true },
  actor: { type: String, required: true },
  actorRole: { type: String, required: true },
  stamp: { type: String, required: true },
  details: { type: String, required: true },
});

module.exports = {
  User: mongoose.model('User', userSchema),
  Workspace: mongoose.model('Workspace', workspaceSchema),
  Milestone: mongoose.model('Milestone', milestoneSchema),
  ChangeRequest: mongoose.model('ChangeRequest', changeRequestSchema),
  AuditLog: mongoose.model('AuditLog', auditLogSchema),
};

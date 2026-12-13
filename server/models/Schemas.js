const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['agency', 'client'], required: true },
  companyName: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

const milestoneSubSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    phase: { type: String, required: true },
    dueDate: { type: String, required: true },
    deliverableUrl: { type: String, default: '#' },
    deliverableLabel: { type: String, default: 'Deliverable Package' },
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
  },
  { _id: false }
);

const changeRequestSubSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    extraCost: { type: Number, required: true },
    extraDays: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Pending Approval', 'Approved & Locked', 'Declined'],
      default: 'Pending Approval',
    },
    createdAt: { type: String, required: true },
    decidedAt: { type: String, default: null },
    stamp: { type: String, default: null },
  },
  { _id: false }
);

const messageSubSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    sender: { type: String, required: true },
    senderRole: { type: String, enum: ['Owner', 'Client'], required: true },
    text: { type: String, required: true },
    timestamp: { type: String, required: true },
  },
  { _id: false }
);

const auditLogSubSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    timestamp: { type: String, required: true },
    eventType: { type: String, required: true },
    itemRef: { type: String, required: true },
    actor: { type: String, required: true },
    actorRole: { type: String, required: true },
    stamp: { type: String, required: true },
    details: { type: String, required: true },
  },
  { _id: false }
);

const workspaceSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    category: { type: String, default: 'Web & App Development' },
    description: { type: String, default: '' },
    agencyLead: { type: String, default: 'Muhammad Adil' },
    clientName: { type: String, required: true },
    clientCompany: { type: String, default: '' },
    clientEmail: { type: String, default: '', index: true },
    baseBudget: { type: Number, required: true },
    status: { type: String, default: 'Active' },
    targetDate: { type: String, required: true },
    milestones: { type: [milestoneSubSchema], default: [] },
    changeRequests: { type: [changeRequestSubSchema], default: [] },
    messages: { type: [messageSubSchema], default: [] },
    auditLogs: { type: [auditLogSubSchema], default: [] },
  },
  { timestamps: true }
);

const serviceRequestSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    clientName: { type: String, required: true },
    clientEmail: { type: String, default: 'client@example.com' },
    clientCompany: { type: String, default: '' },
    service: { type: String, required: true },
    addons: { type: [String], default: [] },
    budget: { type: Number, required: true },
    details: { type: String, required: true },
    status: {
      type: String,
      enum: ['Pending Owner Review', 'Approved', 'Rejected'],
      default: 'Pending Owner Review',
    },
    ownerNote: { type: String, default: '' },
    createdAt: { type: String, required: true },
  },
  { timestamps: false }
);

module.exports = {
  User: mongoose.model('User', userSchema),
  Workspace: mongoose.model('Workspace', workspaceSchema),
  ServiceRequest: mongoose.model('ServiceRequest', serviceRequestSchema),
};

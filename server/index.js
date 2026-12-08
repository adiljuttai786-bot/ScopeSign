require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { authenticateToken, requireRole, JWT_SECRET } = require('./middleware/auth');
const { INITIAL_WORKSPACES } = require('./data/seedData');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

// In-memory store (starts clean; populated from Client Service Requests or Owner manual creation)
let workspacesStore = [];
let usersStore = [];
let serviceRequestsStore = [];

const getCurrentTimestamp = () =>
  new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

const generateStamp = () => {
  const hex = Math.random().toString(16).substring(2, 8).toUpperCase();
  const ipLast = Math.floor(Math.random() * 200) + 20;
  return `IP 192.168.4.${ipLast} • #SIG-${hex}`;
};

// Health check
app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ScopeSign API v1',
    database: mongoose.connection.readyState === 1 ? 'MongoDB Atlas Connected' : 'In-Memory Store (Ready for MongoDB Atlas)',
  });
});

// Auth: Register
app.post('/api/v1/auth/register', async (req, res) => {
  const { name, email, password, role, companyName } = req.body;
  if (!name || !email || !password || !['agency', 'client'].includes(role)) {
    return res.status(400).json({ error: 'Name, email, password, and valid role (agency|client) are required.' });
  }
  const existing = usersStore.find((u) => u.email === email);
  if (existing) {
    return res.status(409).json({ error: 'Email already registered.' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: `USR-${Date.now()}`,
    name,
    email,
    passwordHash,
    role,
    companyName: companyName || '',
  };
  usersStore.push(user);
  const token = jwt.sign({ id: user.id, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, companyName: user.companyName } });
});

// Auth: Login
app.post('/api/v1/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = usersStore.find((u) => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }
  const token = jwt.sign({ id: user.id, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, companyName: user.companyName } });
});

// Workspaces: List all
app.get('/api/v1/workspaces', authenticateToken, (req, res) => {
  res.json(workspacesStore);
});

// Workspaces: Create new (Agency Only)
app.post('/api/v1/workspaces', authenticateToken, requireRole('agency'), (req, res) => {
  const { name, category, clientName, clientCompany, baseBudget, targetDate } = req.body;
  if (!name || !clientName || !baseBudget) {
    return res.status(400).json({ error: 'Project name, client name, and base budget are required.' });
  }
  const newWs = {
    id: `WS-0${workspacesStore.length + 1}`,
    name,
    category: category || 'Web & App Development',
    clientName,
    clientCompany: clientCompany || clientName,
    agencyLead: req.user.name || 'Muhammad Adil',
    baseBudget: Number(baseBudget),
    targetDate: targetDate || '2027-02-01',
    milestones: [],
    changeRequests: [],
    auditLogs: [
      {
        id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: getCurrentTimestamp(),
        eventType: 'Workspace Created',
        itemRef: `WS-0${workspacesStore.length + 1}`,
        actor: req.user.name || 'Muhammad Adil',
        actorRole: 'Agency Admin',
        stamp: generateStamp(),
        details: `Initialized project workspace "${name}" with base budget $${Number(baseBudget).toLocaleString()}.`,
      },
    ],
  };
  workspacesStore.push(newWs);
  res.status(201).json(newWs);
});

// Workspaces: Update status or details (Owner / Agency Only)
app.patch('/api/v1/workspaces/:id', authenticateToken, requireRole('agency'), (req, res) => {
  const ws = workspacesStore.find((w) => w.id === req.params.id);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });

  const { status, name, baseBudget, targetDate } = req.body;
  if (status) ws.status = status;
  if (name) ws.name = name;
  if (baseBudget !== undefined) ws.baseBudget = Number(baseBudget);
  if (targetDate) ws.targetDate = targetDate;

  ws.auditLogs.unshift({
    id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: getCurrentTimestamp(),
    eventType: status === 'Rejected' ? 'Project Rejected' : 'Project Updated',
    itemRef: ws.id,
    actor: ws.agencyLead,
    actorRole: 'Owner (Agency Admin)',
    stamp: generateStamp(),
    details:
      status === 'Rejected'
        ? `Owner rejected project "${ws.name}".`
        : `Owner updated project details for "${ws.name}".`,
  });

  res.json(ws);
});

// Milestones: Add (Agency Only)
app.post('/api/v1/workspaces/:id/milestones', authenticateToken, requireRole('agency'), (req, res) => {
  const ws = workspacesStore.find((w) => w.id === req.params.id);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });

  const { phase, dueDate, deliverableLabel, deliverableUrl, amount } = req.body;
  if (!phase || !amount) return res.status(400).json({ error: 'Phase title and amount are required' });

  const newMs = {
    id: `MS-${Math.floor(400 + Math.random() * 500)}`,
    phase,
    dueDate: dueDate || '2026-12-30',
    deliverableUrl: deliverableUrl || '#',
    deliverableLabel: deliverableLabel || 'Deliverable Package',
    amount: Number(amount),
    status: 'In Progress',
    paymentStatus: 'Pending',
    approvedAt: null,
    stamp: null,
  };

  ws.milestones.push(newMs);
  ws.auditLogs.unshift({
    id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: getCurrentTimestamp(),
    eventType: 'New Request',
    itemRef: newMs.id,
    actor: ws.agencyLead,
    actorRole: 'Agency Admin',
    stamp: generateStamp(),
    details: `Added new milestone "${newMs.phase}" ($${newMs.amount.toLocaleString()}).`,
  });

  res.status(201).json(ws);
});

// Milestones: Submit for Review (Agency Only)
app.patch('/api/v1/workspaces/:id/milestones/:msId/submit', authenticateToken, requireRole('agency'), (req, res) => {
  const ws = workspacesStore.find((w) => w.id === req.params.id);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });

  const ms = ws.milestones.find((m) => m.id === req.params.msId);
  if (!ms) return res.status(404).json({ error: 'Milestone not found' });

  ms.status = 'Ready for Review';
  ws.auditLogs.unshift({
    id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: getCurrentTimestamp(),
    eventType: 'Milestone Submitted',
    itemRef: ms.id,
    actor: ws.agencyLead,
    actorRole: 'Agency Admin',
    stamp: generateStamp(),
    details: `Submitted "${ms.phase}" for client review & sign-off.`,
  });

  res.json(ws);
});

// Milestones: Approve Deliverable (Client Only)
app.patch('/api/v1/workspaces/:id/milestones/:msId/approve', authenticateToken, requireRole('client'), (req, res) => {
  const ws = workspacesStore.find((w) => w.id === req.params.id);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });

  const ms = ws.milestones.find((m) => m.id === req.params.msId);
  if (!ms) return res.status(404).json({ error: 'Milestone not found' });
  if (ms.status === 'Approved') return res.status(400).json({ error: 'Milestone already approved and locked' });

  const timestamp = getCurrentTimestamp();
  const stamp = generateStamp();
  ms.status = 'Approved';
  ms.paymentStatus = 'Approved';
  ms.approvedAt = timestamp;
  ms.stamp = stamp;

  ws.auditLogs.unshift({
    id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp,
    eventType: 'Milestone Approval',
    itemRef: ms.id,
    actor: ws.clientName,
    actorRole: 'Client',
    stamp,
    details: `Signed off "${ms.phase}". Payment status transitioned to Approved.`,
  });

  res.json(ws);
});

// Milestones: Mark Paid (Agency Only)
app.patch('/api/v1/workspaces/:id/milestones/:msId/pay', authenticateToken, requireRole('agency'), (req, res) => {
  const ws = workspacesStore.find((w) => w.id === req.params.id);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });

  const ms = ws.milestones.find((m) => m.id === req.params.msId);
  if (!ms) return res.status(404).json({ error: 'Milestone not found' });

  ms.paymentStatus = 'Paid';
  ws.auditLogs.unshift({
    id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: getCurrentTimestamp(),
    eventType: 'Payment Update',
    itemRef: ms.id,
    actor: ws.agencyLead,
    actorRole: 'Agency Admin',
    stamp: generateStamp(),
    details: `Marked ${ms.id} invoice ($${ms.amount.toLocaleString()}) as Paid.`,
  });

  res.json(ws);
});

// Scope-Change Requests: Create (Agency Only)
app.post('/api/v1/workspaces/:id/changes', authenticateToken, requireRole('agency'), (req, res) => {
  const ws = workspacesStore.find((w) => w.id === req.params.id);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });

  const { title, description, extraCost, extraDays } = req.body;
  if (!title || !extraCost) return res.status(400).json({ error: 'Title and extraCost are required' });

  const timestamp = getCurrentTimestamp();
  const newScr = {
    id: `SCR-${Math.floor(400 + Math.random() * 500)}`,
    title,
    description: description || 'Additional out-of-scope requirement.',
    extraCost: Number(extraCost),
    extraDays: Number(extraDays) || 1,
    status: 'Pending Approval',
    createdAt: timestamp,
    decidedAt: null,
    stamp: null,
  };

  ws.changeRequests.unshift(newScr);
  ws.auditLogs.unshift({
    id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp,
    eventType: 'New Request',
    itemRef: newScr.id,
    actor: ws.agencyLead,
    actorRole: 'Agency Admin',
    stamp: generateStamp(),
    details: `Created Scope-Change Request "${newScr.title}" (+$${newScr.extraCost.toLocaleString()}, +${newScr.extraDays} days).`,
  });

  res.status(201).json(ws);
});

// Scope-Change Requests: Decision (Client Only)
app.patch('/api/v1/workspaces/:id/changes/:scrId/decision', authenticateToken, requireRole('client'), (req, res) => {
  const ws = workspacesStore.find((w) => w.id === req.params.id);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });

  const scr = ws.changeRequests.find((c) => c.id === req.params.scrId);
  if (!scr) return res.status(404).json({ error: 'Scope-Change Request not found' });
  if (scr.status === 'Approved & Locked') {
    return res.status(403).json({ error: 'Immutable: This scope-change request is already locked.' });
  }

  const { decision } = req.body; // 'approve' | 'decline'
  const timestamp = getCurrentTimestamp();
  const stamp = generateStamp();

  if (decision === 'approve') {
    scr.status = 'Approved & Locked';
    scr.decidedAt = timestamp;
    scr.stamp = stamp;
    ws.auditLogs.unshift({
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp,
      eventType: 'Scope Lock',
      itemRef: scr.id,
      actor: ws.clientName,
      actorRole: 'Client',
      stamp,
      details: `Approved & Locked "${scr.title}" (+$${scr.extraCost.toLocaleString()}, +${scr.extraDays} days). Budget updated.`,
    });
  } else {
    scr.status = 'Declined';
    scr.decidedAt = timestamp;
    scr.stamp = stamp;
    ws.auditLogs.unshift({
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp,
      eventType: 'Scope Declined',
      itemRef: scr.id,
      actor: ws.clientName,
      actorRole: 'Client',
      stamp,
      details: `Declined Scope-Change Request "${scr.title}".`,
    });
  }

  res.json(ws);
});

// Public: List & Submit Client Service Requests / Queries
app.get('/api/v1/requests', (req, res) => {
  res.json(serviceRequestsStore);
});

app.post('/api/v1/requests', (req, res) => {
  const { clientName, clientEmail, service, budget, details } = req.body;
  if (!clientName || !service || !details) {
    return res.status(400).json({ error: 'Name, service, and project details are required.' });
  }
  const newReq = {
    id: `REQ-${101 + serviceRequestsStore.length}`,
    clientName,
    clientEmail: clientEmail || 'client@example.com',
    service,
    budget: Number(budget) || 5000,
    details,
    status: 'Pending Owner Review',
    ownerNote: '',
    createdAt: getCurrentTimestamp(),
  };
  serviceRequestsStore.unshift(newReq);
  res.status(201).json(newReq);
});

// Owner Only: Approve or Reject a Client Service Request
app.patch('/api/v1/requests/:id/decision', authenticateToken, requireRole('agency'), (req, res) => {
  const item = serviceRequestsStore.find((r) => r.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Request not found' });

  const { decision, ownerNote } = req.body; // 'Approved' | 'Rejected'
  item.status = decision;
  item.ownerNote =
    ownerNote ||
    (decision === 'Approved'
      ? 'Approved by Owner. Project onboarding started.'
      : 'Declined by Owner.');

  if (decision === 'Approved') {
    const newWsId = `WS-0${workspacesStore.length + 1}`;
    workspacesStore.push({
      id: newWsId,
      name: `${item.clientName} — ${item.service}`,
      category: item.service,
      clientName: item.clientName,
      clientCompany: item.clientEmail,
      agencyLead: 'Muhammad Adil',
      baseBudget: item.budget,
      status: 'active',
      targetDate: '2027-02-15',
      milestones: [],
      changeRequests: [],
      auditLogs: [
        {
          id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
          timestamp: getCurrentTimestamp(),
          eventType: 'Request Approved',
          itemRef: item.id,
          actor: 'Muhammad Adil',
          actorRole: 'Owner (Agency Admin)',
          stamp: generateStamp(),
          details: `Approved client service request ${item.id} (${item.service}).`,
        },
      ],
    });
  }

  res.json({ request: item, workspaces: workspacesStore });
});

// Messages: Client <-> Owner progress chat
app.post('/api/v1/workspaces/:id/messages', authenticateToken, (req, res) => {
  const ws = workspacesStore.find((w) => w.id === req.params.id);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });

  const { text } = req.body;
  if (!text || !text.trim()) return res.status(400).json({ error: 'Message text is required' });

  if (!ws.messages) ws.messages = [];
  ws.messages.push({
    id: `MSG-${Date.now()}`,
    sender: req.user.role === 'agency' ? ws.agencyLead : ws.clientName,
    senderRole: req.user.role === 'agency' ? 'Owner' : 'Client',
    text: text.trim(),
    timestamp: getCurrentTimestamp(),
  });

  res.status(201).json(ws);
});

// Connect to MongoDB Atlas if URI is provided, then start server
async function startServer() {
  if (MONGODB_URI && MONGODB_URI.trim() !== '') {
    try {
      await mongoose.connect(MONGODB_URI);
      console.log('Connected to MongoDB Atlas');
    } catch (err) {
      console.warn('MongoDB Atlas connection failed, falling back to in-memory store:', err.message);
    }
  } else {
    console.log('No MONGODB_URI set — running with pre-seeded in-memory store (ready for MongoDB Atlas).');
  }

  app.listen(PORT, () => {
    console.log(`ScopeSign API server running on http://localhost:${PORT}`);
  });
}

startServer();

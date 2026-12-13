require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const fs = require('fs');
const path = require('path');

const { authenticateToken, optionalAuth, requireRole, JWT_SECRET } = require('./middleware/auth');

const OWNER_PASSWORD = process.env.OWNER_PASSWORD || '12345';

// A client may only touch workspaces linked to their own account email
const canAccess = (req, ws) => {
  if (req.user.role === 'agency') return true;
  const email = (req.user.email || '').toLowerCase();
  return (
    !!email &&
    ((ws.clientEmail || '').toLowerCase() === email || (ws.clientCompany || '').toLowerCase() === email)
  );
};
const { User, Workspace, ServiceRequest } = require('./models/Schemas');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

// Local fallback persistence (keeps data across restarts if MongoDB Atlas IP is not whitelisted yet)
const LOCAL_STORE_PATH = path.join(__dirname, 'data', 'localStore.json');
let workspacesMemory = [];
let usersMemory = [];
let requestsMemory = [];

function loadLocalStore() {
  try {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, 'utf8'));
      workspacesMemory = Array.isArray(parsed.workspaces) ? parsed.workspaces : [];
      requestsMemory = Array.isArray(parsed.requests) ? parsed.requests : [];
      usersMemory = Array.isArray(parsed.users) ? parsed.users : [];
    }
  } catch {}
}

function persistLocalStore() {
  try {
    fs.writeFileSync(
      LOCAL_STORE_PATH,
      JSON.stringify({ workspaces: workspacesMemory, requests: requestsMemory, users: usersMemory }, null, 2)
    );
  } catch {}
}

loadLocalStore();

const isDbConnected = () => mongoose.connection.readyState === 1;

const getCurrentTimestamp = () =>
  new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

const generateStamp = () => {
  const hex = Math.random().toString(16).substring(2, 8).toUpperCase();
  const ipLast = Math.floor(Math.random() * 200) + 20;
  return `IP 192.168.4.${ipLast} • #SIG-${hex}`;
};

// Helper: Data access layer supporting MongoDB Atlas + seamless fallback
const db = {
  async getAllWorkspaces() {
    if (isDbConnected()) {
      return await Workspace.find().sort({ createdAt: 1 }).lean();
    }
    return workspacesMemory;
  },
  async getWorkspaceById(id) {
    if (isDbConnected()) {
      return await Workspace.findOne({ id });
    }
    return workspacesMemory.find((w) => w.id === id) || null;
  },
  async createWorkspace(wsData) {
    if (isDbConnected()) {
      const doc = new Workspace(wsData);
      await doc.save();
      return doc.toObject();
    }
    workspacesMemory.push(wsData);
    persistLocalStore();
    return wsData;
  },
  async saveWorkspace(wsDoc) {
    if (isDbConnected() && typeof wsDoc.save === 'function') {
      await wsDoc.save();
      return wsDoc.toObject();
    }
    persistLocalStore();
    return wsDoc;
  },
  async countWorkspaces() {
    if (isDbConnected()) return await Workspace.countDocuments();
    return workspacesMemory.length;
  },
  async getAllRequests() {
    if (isDbConnected()) {
      return await ServiceRequest.find().sort({ _id: -1 }).lean();
    }
    return requestsMemory;
  },
  async getRequestById(id) {
    if (isDbConnected()) {
      return await ServiceRequest.findOne({ id });
    }
    return requestsMemory.find((r) => r.id === id) || null;
  },
  async createRequest(reqData) {
    if (isDbConnected()) {
      const doc = new ServiceRequest(reqData);
      await doc.save();
      return doc.toObject();
    }
    requestsMemory.unshift(reqData);
    persistLocalStore();
    return reqData;
  },
  async saveRequest(reqDoc) {
    if (isDbConnected() && typeof reqDoc.save === 'function') {
      await reqDoc.save();
      return reqDoc.toObject();
    }
    persistLocalStore();
    return reqDoc;
  },
  async countRequests() {
    if (isDbConnected()) return await ServiceRequest.countDocuments();
    return requestsMemory.length;
  },
};

// Health check
app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ScopeSign API v1',
    database: isDbConnected() ? 'MongoDB Atlas Connected' : 'In-Memory Store',
    connected: isDbConnected(),
  });
});

// Auth: Register
app.post('/api/v1/auth/register', async (req, res) => {
  try {
    const { name, email, password, role, companyName } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userPayload = {
      id: `USR-${Date.now()}`,
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      role: 'client', // public sign-up can only create client accounts
      companyName: companyName || '',
    };

    if (isDbConnected()) {
      const existing = await User.findOne({ email: userPayload.email });
      if (existing) return res.status(409).json({ error: 'Email already registered.' });
      await new User(userPayload).save();
    } else {
      if (usersMemory.find((u) => u.email === userPayload.email)) {
        return res.status(409).json({ error: 'Email already registered.' });
      }
      usersMemory.push(userPayload);
      persistLocalStore();
    }

    const token = jwt.sign({ id: userPayload.id, name: userPayload.name, role: userPayload.role, email: userPayload.email }, JWT_SECRET, {
      expiresIn: '7d',
    });
    res.status(201).json({
      token,
      user: {
        id: userPayload.id,
        name: userPayload.name,
        email: userPayload.email,
        role: userPayload.role,
        companyName: userPayload.companyName,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed.' });
  }
});

// Auth: Login
app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();
    const user = isDbConnected()
      ? await User.findOne({ email: normalizedEmail })
      : usersMemory.find((u) => u.email === normalizedEmail);

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = jwt.sign({ id: user.id, name: user.name, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, companyName: user.companyName },
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed.' });
  }
});

// Auth: Secret Owner login (password from OWNER_PASSWORD env, default 12345)
app.post('/api/v1/auth/owner-login', (req, res) => {
  const { password } = req.body;
  if (password !== OWNER_PASSWORD) {
    return res.status(401).json({ error: 'Incorrect Owner password.' });
  }
  const user = { id: 'OWNER-01', name: 'Muhammad Adil', role: 'agency', email: 'owner@scopesign.io' };
  const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user });
});

// Workspaces: Owner sees all, a client sees only their own
app.get('/api/v1/workspaces', authenticateToken, async (req, res) => {
  try {
    const list = await db.getAllWorkspaces();
    res.json(req.user.role === 'agency' ? list : list.filter((ws) => canAccess(req, ws)));
  } catch (err) {
    res.status(500).json({ error: 'Failed to load workspaces.' });
  }
});

// Workspaces: Create new (Owner / Agency Only)
app.post('/api/v1/workspaces', authenticateToken, requireRole('agency'), async (req, res) => {
  try {
    const { name, category, clientName, clientCompany, baseBudget, targetDate } = req.body;
    if (!name || !clientName || !baseBudget) {
      return res.status(400).json({ error: 'Project name, client name, and base budget are required.' });
    }
    const count = await db.countWorkspaces();
    const newId = `WS-${String(count + 1).padStart(2, '0')}`;
    const newWs = {
      id: newId,
      name: name.trim(),
      category: category || 'Web App Development',
      clientName: clientName.trim(),
      clientCompany: (clientCompany || clientName).trim(),
      clientEmail: (req.body.clientEmail || ((clientCompany || '').includes('@') ? clientCompany : '')).toLowerCase().trim(),
      agencyLead: req.user.name || 'Muhammad Adil',
      baseBudget: Number(baseBudget),
      status: 'Active',
      targetDate: targetDate || '2027-02-15',
      milestones: [],
      changeRequests: [],
      messages: [],
      auditLogs: [
        {
          id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
          timestamp: getCurrentTimestamp(),
          eventType: 'Workspace Created',
          itemRef: newId,
          actor: req.user.name || 'Muhammad Adil',
          actorRole: 'Owner (Agency Admin)',
          stamp: generateStamp(),
          details: `Initialized project workspace "${name.trim()}" with base budget $${Number(baseBudget).toLocaleString()}.`,
        },
      ],
    };

    const created = await db.createWorkspace(newWs);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create workspace.' });
  }
});

// Workspaces: Update status or details (Owner / Agency Only)
app.patch('/api/v1/workspaces/:id', authenticateToken, requireRole('agency'), async (req, res) => {
  try {
    const ws = await db.getWorkspaceById(req.params.id);
    if (!ws) return res.status(404).json({ error: 'Workspace not found' });

    const { status, name, category, baseBudget, targetDate } = req.body;
    if (status) ws.status = status;
    if (name) ws.name = name.trim();
    if (category) ws.category = category;
    if (baseBudget !== undefined && baseBudget !== '') ws.baseBudget = Number(baseBudget);
    if (targetDate) ws.targetDate = targetDate;

    ws.auditLogs.unshift({
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: getCurrentTimestamp(),
      eventType:
        status === 'Rejected'
          ? 'Project Rejected'
          : status === 'Active'
          ? 'Project Reopened'
          : 'Project Updated',
      itemRef: ws.id,
      actor: ws.agencyLead,
      actorRole: 'Owner (Agency Admin)',
      stamp: generateStamp(),
      details:
        status === 'Rejected'
          ? `Owner rejected project "${ws.name}".`
          : status === 'Active'
          ? `Owner reopened project "${ws.name}".`
          : `Owner updated details for "${ws.name}" ($${Number(ws.baseBudget).toLocaleString()}, target ${ws.targetDate}).`,
    });

    const saved = await db.saveWorkspace(ws);
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update workspace.' });
  }
});

// Milestones: Add (Owner / Agency Only)
app.post('/api/v1/workspaces/:id/milestones', authenticateToken, requireRole('agency'), async (req, res) => {
  try {
    const ws = await db.getWorkspaceById(req.params.id);
    if (!ws) return res.status(404).json({ error: 'Workspace not found' });

    const { phase, dueDate, deliverableLabel, deliverableUrl, amount } = req.body;
    if (!phase || !amount) return res.status(400).json({ error: 'Phase title and amount are required' });

    const newMs = {
      id: `MS-${101 + ws.milestones.length}`,
      phase: phase.trim(),
      dueDate: dueDate || '2027-01-15',
      deliverableUrl: (deliverableUrl || '').trim() || 'https://staging.scopesign.io/deliverable',
      deliverableLabel: (deliverableLabel || '').trim() || 'Deliverable Package',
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
      eventType: 'New Milestone',
      itemRef: newMs.id,
      actor: ws.agencyLead,
      actorRole: 'Owner (Agency Admin)',
      stamp: generateStamp(),
      details: `Added milestone "${newMs.phase}" ($${newMs.amount.toLocaleString()}).`,
    });

    const saved = await db.saveWorkspace(ws);
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add milestone.' });
  }
});

// Milestones: Submit for Review (Owner / Agency Only)
app.patch('/api/v1/workspaces/:id/milestones/:msId/submit', authenticateToken, requireRole('agency'), async (req, res) => {
  try {
    const ws = await db.getWorkspaceById(req.params.id);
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
      actorRole: 'Owner (Agency Admin)',
      stamp: generateStamp(),
      details: `Submitted "${ms.phase}" for client review & sign-off.`,
    });

    const saved = await db.saveWorkspace(ws);
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit milestone.' });
  }
});

// Milestones: Approve Deliverable (Client Only)
app.patch('/api/v1/workspaces/:id/milestones/:msId/approve', authenticateToken, requireRole('client'), async (req, res) => {
  try {
    const ws = await db.getWorkspaceById(req.params.id);
    if (!ws) return res.status(404).json({ error: 'Workspace not found' });
    if (!canAccess(req, ws)) return res.status(403).json({ error: 'Forbidden: not your project.' });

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

    const saved = await db.saveWorkspace(ws);
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: 'Failed to approve milestone.' });
  }
});

// Milestones: Mark Paid (Owner / Agency Only)
app.patch('/api/v1/workspaces/:id/milestones/:msId/pay', authenticateToken, requireRole('agency'), async (req, res) => {
  try {
    const ws = await db.getWorkspaceById(req.params.id);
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
      actorRole: 'Owner (Agency Admin)',
      stamp: generateStamp(),
      details: `Marked ${ms.id} invoice ($${ms.amount.toLocaleString()}) as Paid.`,
    });

    const saved = await db.saveWorkspace(ws);
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update payment.' });
  }
});

// Scope-Change Requests: Create (Owner / Agency Only)
app.post('/api/v1/workspaces/:id/changes', authenticateToken, requireRole('agency'), async (req, res) => {
  try {
    const ws = await db.getWorkspaceById(req.params.id);
    if (!ws) return res.status(404).json({ error: 'Workspace not found' });

    const { title, description, extraCost, extraDays } = req.body;
    if (!title || !extraCost) return res.status(400).json({ error: 'Title and extraCost are required' });

    const timestamp = getCurrentTimestamp();
    const newScr = {
      id: `SCR-${101 + ws.changeRequests.length}`,
      title: title.trim(),
      description: (description || '').trim() || 'Additional out-of-scope requirement.',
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
      actorRole: 'Owner (Agency Admin)',
      stamp: generateStamp(),
      details: `Created Scope-Change Request "${newScr.title}" (+$${newScr.extraCost.toLocaleString()}, +${newScr.extraDays} days).`,
    });

    const saved = await db.saveWorkspace(ws);
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create scope-change request.' });
  }
});

// Scope-Change Requests: Decision (Client Only)
app.patch('/api/v1/workspaces/:id/changes/:scrId/decision', authenticateToken, requireRole('client'), async (req, res) => {
  try {
    const ws = await db.getWorkspaceById(req.params.id);
    if (!ws) return res.status(404).json({ error: 'Workspace not found' });
    if (!canAccess(req, ws)) return res.status(403).json({ error: 'Forbidden: not your project.' });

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

    const saved = await db.saveWorkspace(ws);
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: 'Failed to process scope decision.' });
  }
});

// Public: List & Submit Client Service Requests / Queries
app.get('/api/v1/requests', optionalAuth, async (req, res) => {
  try {
    const list = await db.getAllRequests();
    if (!req.user) return res.json([]); // guests never see other people's requests
    if (req.user.role === 'agency') return res.json(list);
    const email = (req.user.email || '').toLowerCase();
    res.json(list.filter((r) => (r.clientEmail || '').toLowerCase() === email));
  } catch (err) {
    res.status(500).json({ error: 'Failed to load requests.' });
  }
});

app.post('/api/v1/requests', optionalAuth, async (req, res) => {
  try {
    const { clientName, clientEmail, clientCompany, service, addons, budget, details } = req.body;
    if (!clientName || !service || !details) {
      return res.status(400).json({ error: 'Name, service, and project details are required.' });
    }
    const count = await db.countRequests();
    const newReq = {
      id: `REQ-${101 + count}`,
      clientName: clientName.trim(),
      clientEmail: (req.user && req.user.role === 'client' ? req.user.email : clientEmail || 'client@example.com')
        .toLowerCase()
        .trim(),
      clientCompany: (clientCompany || '').trim(),
      service,
      addons: Array.isArray(addons) ? addons : [],
      budget: Number(budget) || 5000,
      details: details.trim(),
      status: 'Pending Owner Review',
      ownerNote: '',
      createdAt: getCurrentTimestamp(),
    };
    const created = await db.createRequest(newReq);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit request.' });
  }
});

// Owner Only: Approve or Reject a Client Service Request
app.patch('/api/v1/requests/:id/decision', authenticateToken, requireRole('agency'), async (req, res) => {
  try {
    const item = await db.getRequestById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Request not found' });

    const { decision, ownerNote } = req.body; // 'Approved' | 'Rejected'
    item.status = decision;
    item.ownerNote =
      (ownerNote || '').trim() ||
      (decision === 'Approved'
        ? 'Approved by Owner (Muhammad Adil). Project workspace initialized.'
        : 'Declined by Owner after review.');

    const savedReq = await db.saveRequest(item);

    if (decision === 'Approved') {
      const wsCount = await db.countWorkspaces();
      const newWsId = `WS-${String(wsCount + 1).padStart(2, '0')}`;
      await db.createWorkspace({
        id: newWsId,
        name: `${item.clientName} — ${item.service}`,
        category: item.service,
        description: item.details,
        clientName: item.clientName,
        clientCompany: item.clientCompany || item.clientEmail,
        clientEmail: (item.clientEmail || '').toLowerCase(),
        agencyLead: 'Muhammad Adil',
        baseBudget: item.budget,
        status: 'Active',
        targetDate: '2027-02-15',
        milestones: [],
        changeRequests: [],
        messages: [
          {
            id: `MSG-${Date.now()}`,
            sender: 'Muhammad Adil',
            senderRole: 'Owner',
            text: `Welcome ${item.clientName}! Your ${item.service} request (${item.id}) has been approved. You can track milestones and message me here anytime.`,
            timestamp: getCurrentTimestamp(),
          },
        ],
        auditLogs: [
          {
            id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
            timestamp: getCurrentTimestamp(),
            eventType: 'Request Approved',
            itemRef: item.id,
            actor: 'Muhammad Adil',
            actorRole: 'Owner (Agency Admin)',
            stamp: generateStamp(),
            details: `Approved client service request ${item.id} (${item.service}, $${Number(item.budget).toLocaleString()}).`,
          },
        ],
      });
    }

    const workspaces = await db.getAllWorkspaces();
    res.json({ request: savedReq, workspaces });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update request decision.' });
  }
});

// Messages: Client <-> Owner progress chat
app.post('/api/v1/workspaces/:id/messages', authenticateToken, async (req, res) => {
  try {
    const ws = await db.getWorkspaceById(req.params.id);
    if (!ws) return res.status(404).json({ error: 'Workspace not found' });
    if (!canAccess(req, ws)) return res.status(403).json({ error: 'Forbidden: not your project.' });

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

    const saved = await db.saveWorkspace(ws);
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: 'Failed to send message.' });
  }
});

// Start Express immediately so frontend never waits, and connect to MongoDB Atlas concurrently
async function startServer() {
  app.listen(PORT, () => {
    console.log(`ScopeSign API server running on http://localhost:${PORT}`);
  });

  if (MONGODB_URI && MONGODB_URI.trim() !== '') {
    try {
      await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 6000 });
      console.log('Connected to MongoDB Atlas (Full Persistence Active)');
    } catch (err) {
      console.warn('MongoDB Atlas connection failed, running with in-memory store:', err.message);
    }
  } else {
    console.log('No MONGODB_URI set — running with in-memory store.');
  }
}

startServer();

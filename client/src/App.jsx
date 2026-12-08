import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard,
  Milestone,
  FileDiff,
  ShieldCheck,
  Building2,
  UserCheck,
  ChevronDown,
  Plus,
  CheckCircle2,
  Clock,
  XCircle,
  Lock,
  ExternalLink,
  DollarSign,
  Calendar,
  Search,
  Filter,
  AlertCircle,
  ArrowRight,
  Menu,
  X,
  FileText,
  Sparkles,
  Send,
  CreditCard,
  Check,
  LogOut,
  KeyRound
} from 'lucide-react';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);

const StatusBadge = ({ status }) => {
  const styles = {
    Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Approved & Locked': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Ready for Review': 'bg-amber-50 text-amber-700 border-amber-200',
    'Pending Approval': 'bg-amber-50 text-amber-700 border-amber-200',
    Pending: 'bg-slate-100 text-slate-600 border-slate-200',
    'In Progress': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Declined: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const icons = {
    Approved: <CheckCircle2 className="w-3.5 h-3.5" />,
    Paid: <Check className="w-3.5 h-3.5" />,
    'Approved & Locked': <Lock className="w-3.5 h-3.5" />,
    'Ready for Review': <Clock className="w-3.5 h-3.5" />,
    'Pending Approval': <Clock className="w-3.5 h-3.5" />,
    Pending: <Clock className="w-3.5 h-3.5" />,
    'In Progress': <Sparkles className="w-3.5 h-3.5" />,
    Declined: <XCircle className="w-3.5 h-3.5" />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
        styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {icons[status]}
      {status}
    </span>
  );
};

export default function App() {
  // Auth Gate State (Dashboard is hidden until password is entered)
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginRole, setLoginRole] = useState('agency');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  // Public Client Service Request & Query State
  const [serviceRequests, setServiceRequests] = useState([]);
  const [selectedService, setSelectedService] = useState('Web App Development');
  const [intakeForm, setIntakeForm] = useState({
    clientName: '',
    clientEmail: '',
    budget: '5000',
    details: '',
  });
  const [selectedAddons, setSelectedAddons] = useState([]);

  const toggleAddon = (label, price) => {
    setSelectedAddons((prev) => {
      const exists = prev.includes(label);
      const next = exists ? prev.filter((a) => a !== label) : [...prev, label];
      setIntakeForm((f) => ({
        ...f,
        budget: String(Math.max(500, Number(f.budget || 0) + (exists ? -price : price))),
      }));
      return next;
    });
  };

  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState('WS-01');
  const [role, setRole] = useState('agency'); // 'agency' | 'client'
  const [activeTab, setActiveTab] = useState('overview');
  const [clientTab, setClientTab] = useState('progress'); // 'progress' | 'profile'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Modals
  const [showAddMilestoneModal, setShowAddMilestoneModal] = useState(false);
  const [showAddScrModal, setShowAddScrModal] = useState(false);
  const [showAddWorkspaceModal, setShowAddWorkspaceModal] = useState(false);
  const [confirmModal, setConfirmModal] = useState(null);

  // Forms
  const [milestoneForm, setMilestoneForm] = useState({
    phase: '',
    dueDate: '2026-12-30',
    deliverableLabel: '',
    deliverableUrl: 'https://staging.scopesign.io/deliverable',
    amount: '',
  });

  const [scrForm, setScrForm] = useState({
    title: '',
    description: '',
    extraCost: '',
    extraDays: '',
  });

  const [workspaceForm, setWorkspaceForm] = useState({
    name: '',
    category: 'Full-Stack Web App',
    clientName: '',
    clientCompany: '',
    baseBudget: '',
    targetDate: '2027-02-15',
  });

  // Audit Log Filters
  const [auditSearch, setAuditSearch] = useState('');
  const [auditFilter, setAuditFilter] = useState('All');
  const [messageInput, setMessageInput] = useState('');

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !workspace) return;
    const res = await fetch(`/api/v1/workspaces/${workspace.id}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-demo-role': role },
      body: JSON.stringify({ text: messageInput }),
    });
    const data = await res.json();
    if (res.ok) {
      replaceWorkspace(data);
      setMessageInput('');
      addToast('Message sent!');
    }
  };

  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const refreshData = () => {
    fetch('/api/v1/workspaces', {
      headers: { 'x-demo-role': role },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setWorkspaces(data);
          if (data.length > 0 && !data.some((w) => w.id === selectedWorkspaceId)) {
            setSelectedWorkspaceId(data[0].id);
          }
        }
      })
      .catch(() => addToast('Could not reach API server', 'info'))
      .finally(() => setLoading(false));

    fetch('/api/v1/requests')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setServiceRequests(data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    refreshData();
  }, [isAuthenticated, role]);

  const handleIntakeSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/v1/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...intakeForm, service: selectedService }),
    });
    const data = await res.json();
    if (res.ok) {
      setServiceRequests((prev) => [data, ...prev]);
      setIntakeForm({ clientName: '', clientEmail: '', budget: '8000', details: '' });
      addToast(`Request ${data.id} submitted! Watch its status below.`);
    }
  };

  const handleRequestDecision = async (reqId, decision) => {
    try {
      const res = await fetch(`/api/v1/requests/${reqId}/decision`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-demo-role': 'agency' },
        body: JSON.stringify({ decision }),
      });
      const data = await res.json();
      if (res.ok) {
        setServiceRequests((prev) => prev.map((r) => (r.id === reqId ? data.request : r)));
        if (data.workspaces) {
          setWorkspaces(data.workspaces);
          if (data.workspaces.length > 0 && !selectedWorkspaceId) {
            setSelectedWorkspaceId(data.workspaces[0].id);
          }
        }
        addToast(`Request ${reqId} marked as ${decision}.`);
      } else {
        addToast(data.error || 'Could not update request.', 'info');
      }
    } catch {
      addToast('Network error while updating request.', 'info');
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === '12345') {
      setRole(loginRole);
      setIsAuthenticated(true);
      setLoginError('');
      setPasswordInput('');
      setActiveTab('overview');
    } else {
      setLoginError('Incorrect password. Please enter 12345 to continue.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPasswordInput('');
    setLoginError('');
  };

  const workspace = useMemo(
    () => workspaces.find((w) => w.id === selectedWorkspaceId) || workspaces[0],
    [workspaces, selectedWorkspaceId]
  );

  const metrics = useMemo(() => {
    if (!workspace) return null;
    const totalMilestones = workspace.milestones.length;
    const completedMilestones = workspace.milestones.filter((m) => m.status === 'Approved').length;
    const progressPercent =
      totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

    const lockedScrCost = workspace.changeRequests
      .filter((c) => c.status === 'Approved & Locked')
      .reduce((sum, c) => sum + c.extraCost, 0);

    const totalApprovedBudget = workspace.baseBudget + lockedScrCost;
    const pendingMilestones = workspace.milestones.filter((m) => m.status === 'Ready for Review');
    const pendingScrs = workspace.changeRequests.filter((c) => c.status === 'Pending Approval');

    return {
      totalMilestones,
      completedMilestones,
      progressPercent,
      lockedScrCost,
      totalApprovedBudget,
      pendingMilestones,
      pendingScrs,
      pendingClientApprovals: pendingMilestones.length + pendingScrs.length,
    };
  }, [workspace]);

  const replaceWorkspace = (updatedWs) => {
    setWorkspaces((prev) => prev.map((w) => (w.id === updatedWs.id ? updatedWs : w)));
  };

  // --- API-Backed Actions ---
  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/v1/workspaces', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-demo-role': role },
      body: JSON.stringify(workspaceForm),
    });
    const data = await res.json();
    if (res.ok) {
      setWorkspaces((prev) => [...prev, data]);
      setSelectedWorkspaceId(data.id);
      setShowAddWorkspaceModal(false);
      setWorkspaceForm({
        name: '',
        category: 'Full-Stack Web App',
        clientName: '',
        clientCompany: '',
        baseBudget: '',
        targetDate: '2027-02-15',
      });
      addToast(`Workspace "${data.name}" created.`);
    } else {
      addToast(data.error || 'Failed to create workspace', 'info');
    }
  };

  const handleRejectProject = async () => {
    const res = await fetch(`/api/v1/workspaces/${workspace.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-demo-role': role },
      body: JSON.stringify({ status: 'Rejected' }),
    });
    const data = await res.json();
    if (res.ok) {
      replaceWorkspace(data);
      addToast(`Project "${workspace.name}" marked as Rejected.`, 'info');
    }
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    const res = await fetch(`/api/v1/workspaces/${workspace.id}/milestones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-demo-role': role },
      body: JSON.stringify(milestoneForm),
    });
    const data = await res.json();
    if (res.ok) {
      replaceWorkspace(data);
      setMilestoneForm({
        phase: '',
        dueDate: '2026-12-30',
        deliverableLabel: '',
        deliverableUrl: 'https://staging.scopesign.io/deliverable',
        amount: '',
      });
      setShowAddMilestoneModal(false);
      addToast(`Milestone added to ${workspace.name}.`);
    }
  };

  const handleSubmitMilestoneForReview = async (ms) => {
    const res = await fetch(`/api/v1/workspaces/${workspace.id}/milestones/${ms.id}/submit`, {
      method: 'PATCH',
      headers: { 'x-demo-role': role },
    });
    const data = await res.json();
    if (res.ok) {
      replaceWorkspace(data);
      addToast(`${ms.id} submitted for Client Review.`);
    }
  };

  const handleMarkMilestonePaid = async (ms) => {
    const res = await fetch(`/api/v1/workspaces/${workspace.id}/milestones/${ms.id}/pay`, {
      method: 'PATCH',
      headers: { 'x-demo-role': role },
    });
    const data = await res.json();
    if (res.ok) {
      replaceWorkspace(data);
      addToast(`Payment status for ${ms.id} marked as Paid.`);
    }
  };

  const handleAddScr = async (e) => {
    e.preventDefault();
    const res = await fetch(`/api/v1/workspaces/${workspace.id}/changes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-demo-role': role },
      body: JSON.stringify(scrForm),
    });
    const data = await res.json();
    if (res.ok) {
      replaceWorkspace(data);
      setScrForm({ title: '', description: '', extraCost: '', extraDays: '' });
      setShowAddScrModal(false);
      addToast(`Scope-Change Request sent to client.`);
    }
  };

  const executeConfirmedAction = async () => {
    if (!confirmModal) return;
    const { type, item } = confirmModal;

    if (type === 'approve_milestone') {
      const res = await fetch(`/api/v1/workspaces/${workspace.id}/milestones/${item.id}/approve`, {
        method: 'PATCH',
        headers: { 'x-demo-role': role },
      });
      const data = await res.json();
      if (res.ok) {
        replaceWorkspace(data);
        addToast(`Deliverable ${item.id} approved and locked.`);
      }
    } else if (type === 'approve_scr' || type === 'decline_scr') {
      const decision = type === 'approve_scr' ? 'approve' : 'decline';
      const res = await fetch(`/api/v1/workspaces/${workspace.id}/changes/${item.id}/decision`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-demo-role': role },
        body: JSON.stringify({ decision }),
      });
      const data = await res.json();
      if (res.ok) {
        replaceWorkspace(data);
        addToast(
          decision === 'approve'
            ? `${item.id} locked! ${formatCurrency(item.extraCost)} added to Approved Budget.`
            : `Scope-Change Request ${item.id} declined.`,
          decision === 'approve' ? 'success' : 'info'
        );
      }
    }
    setConfirmModal(null);
  };

  const filteredAuditLogs = useMemo(() => {
    if (!workspace) return [];
    return workspace.auditLogs.filter((log) => {
      const matchesType = auditFilter === 'All' || log.eventType === auditFilter;
      const q = auditSearch.toLowerCase();
      const matchesSearch =
        !q ||
        log.itemRef.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        log.stamp.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [workspace, auditSearch, auditFilter]);

  // ================= PUBLIC CLIENT SERVICE INTAKE + PASSWORD LOGIN =================
  if (!isAuthenticated) {
    const services = [
      {
        title: 'Web App Development',
        price: 'From $5,000',
        defaultBudget: '5000',
        timeline: '3–6 Weeks',
        desc: 'Custom React, Node.js & MongoDB web platforms and portals.',
      },
      {
        title: 'Mobile App (iOS/Android)',
        price: 'From $7,500',
        defaultBudget: '7500',
        timeline: '4–8 Weeks',
        desc: 'Cross-platform mobile apps with real-time backend sync.',
      },
      {
        title: 'SaaS & Cloud Platform',
        price: 'From $10,000',
        defaultBudget: '10000',
        timeline: '6–10 Weeks',
        desc: 'Multi-tenant dashboards, subscriptions, and APIs.',
      },
      {
        title: 'E-Commerce Storefront',
        price: 'From $3,500',
        defaultBudget: '3500',
        timeline: '2–4 Weeks',
        desc: 'High-converting online stores with inventory & checkout.',
      },
    ];

    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
        {/* Full-Width Professional Navbar */}
        <header className="bg-white/95 backdrop-blur-xs border-b border-slate-200 sticky top-0 z-30 w-full">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-slate-900 text-lg leading-none block">
                  ScopeSign
                </span>
                <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider">
                  Software &amp; App Development
                </span>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
              <a href="#services" className="hover:text-indigo-600 transition">
                Services
              </a>
              <a href="#request-form" className="hover:text-indigo-600 transition">
                Request Project
              </a>
              <a href="#track-status" className="hover:text-indigo-600 transition">
                Track Status
              </a>
              <a href="#faqs" className="hover:text-indigo-600 transition">
                FAQs
              </a>
              <a href="#terms" className="hover:text-indigo-600 transition">
                Terms &amp; Policy
              </a>
            </nav>

            <button
              onClick={() => setShowLoginModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5" /> Owner / Portal Login
            </button>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
          {/* Hero */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" /> Transparent Software &amp; App Development
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Start Your Software Project
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Select a service below, enter your project details or queries, and track whether
                your request is approved or rejected by the Owner in real time.
              </p>
              <div className="flex flex-wrap gap-3 pt-2 text-xs font-semibold text-indigo-200">
                <span className="px-3 py-1.5 rounded-lg bg-white/10">1. Choose Service</span>
                <span className="px-3 py-1.5 rounded-lg bg-white/10">2. Submit Query</span>
                <span className="px-3 py-1.5 rounded-lg bg-white/10">3. Track Approval</span>
              </div>
            </div>
          </div>

          {/* Step 1: Select Service */}
          <section id="services" className="space-y-3 scroll-mt-20">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              1. Select a Service
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {services.map((srv) => {
                const active = selectedService === srv.title;
                return (
                  <button
                    key={srv.title}
                    type="button"
                    onClick={() => {
                      setSelectedService(srv.title);
                      setIntakeForm((prev) => ({ ...prev, budget: srv.defaultBudget }));
                    }}
                    className={`text-left p-5 rounded-2xl border transition flex flex-col justify-between ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-600/20 scale-[1.01]'
                        : 'bg-white text-slate-900 border-slate-200 hover:border-indigo-300 hover:shadow-sm'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold">{srv.title}</p>
                      <p
                        className={`text-xs mt-1.5 leading-relaxed ${
                          active ? 'text-indigo-100' : 'text-slate-500'
                        }`}
                      >
                        {srv.desc}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-current/10 flex items-center justify-between text-xs font-semibold">
                      <span>{srv.price}</span>
                      <span className="opacity-80">{srv.timeline}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Project Details & Queries Form */}
          <section id="request-form" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs scroll-mt-20">
            <h2 className="text-base font-bold text-slate-900 mb-1">
              2. Project Details &amp; Queries ({selectedService})
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              Tell us what you need. The Owner will review your request and update its status.
            </p>
            <form onSubmit={handleIntakeSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Ali Khan"
                    value={intakeForm.clientName}
                    onChange={(e) =>
                      setIntakeForm({ ...intakeForm, clientName: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="ali@company.com"
                    value={intakeForm.clientEmail}
                    onChange={(e) =>
                      setIntakeForm({ ...intakeForm, clientEmail: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estimated Budget (USD)
                  </label>
                  <input
                    type="number"
                    required
                    min="500"
                    value={intakeForm.budget}
                    onChange={(e) => setIntakeForm({ ...intakeForm, budget: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Optional Feature Add-Ons (updates estimated budget)
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'User Auth & Roles', price: 800 },
                    { label: 'Admin Analytics Dashboard', price: 1200 },
                    { label: 'Payment Integration', price: 1000 },
                    { label: 'API & Database Setup', price: 900 },
                  ].map((addon) => {
                    const active = selectedAddons.includes(addon.label);
                    return (
                      <button
                        key={addon.label}
                        type="button"
                        onClick={() => toggleAddon(addon.label, addon.price)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {addon.label} (+${addon.price})
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Project Details &amp; Queries
                </label>
                <textarea
                  rows="3"
                  required
                  placeholder="Describe what you want built, features, timeline, or any questions..."
                  value={intakeForm.details}
                  onChange={(e) => setIntakeForm({ ...intakeForm, details: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition"
              >
                Submit Project Request
              </button>
            </form>
          </section>

          {/* Step 3: Live Request Status Tracker */}
          <section id="track-status" className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs scroll-mt-20">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">
                3. Live Project Request Status
              </h2>
              <p className="text-xs text-slate-500">
                Watch your submitted requests get Approved or Rejected by the Owner.
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {serviceRequests.map((req) => (
                <div
                  key={req.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-600">
                        {req.id}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {req.clientName} — {req.service}
                      </span>
                      <span className="text-xs font-mono text-slate-500">
                        ({formatCurrency(req.budget)})
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{req.details}</p>
                    {req.ownerNote && (
                      <p className="text-xs text-slate-500 mt-1 italic">
                        Owner Note: {req.ownerNote}
                      </p>
                    )}
                  </div>
                  <span
                    className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border ${
                      req.status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : req.status === 'Rejected'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Client Feedback & Reviews */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Client Feedback &amp; Reviews</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-2">
                <p className="text-amber-500 font-bold">★★★★★</p>
                <p className="text-slate-600 leading-relaxed">
                  "ScopeSign made our FinTech web platform launch completely stress-free. Every milestone and extra feature was crystal clear."
                </p>
                <p className="font-bold text-slate-900 pt-1">— Sarah Jenkins, Nexus Financial</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-2">
                <p className="text-amber-500 font-bold">★★★★★</p>
                <p className="text-slate-600 leading-relaxed">
                  "No more messy WhatsApp threads. We could track our app progress and approve deliverables in one click."
                </p>
                <p className="font-bold text-slate-900 pt-1">— David Chen, Apex Logistics</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-2">
                <p className="text-amber-500 font-bold">★★★★★</p>
                <p className="text-slate-600 leading-relaxed">
                  "Professional delivery and transparent pricing from day one. Highly recommend Muhammad Adil and the ScopeSign portal."
                </p>
                <p className="font-bold text-slate-900 pt-1">— Elena Rostova, Verve Commerce</p>
              </div>
            </div>
          </section>

          {/* FAQs Section */}
          <section id="faqs" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs scroll-mt-20 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Frequently Asked Questions (FAQs)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <p className="font-bold text-slate-900">How does ScopeSign prevent scope creep?</p>
                <p className="text-slate-600 leading-relaxed">
                  Any extra feature outside the original agreement is logged as a Scope-Change Request with exact cost and timeline impact, and only starts after you click Approve &amp; Lock.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <p className="font-bold text-slate-900">How do I track my project progress?</p>
                <p className="text-slate-600 leading-relaxed">
                  Once the Owner approves your request, sign in to the Client Portal to view your live progress bar, deliverables, and message the Owner directly.
                </p>
              </div>
            </div>
          </section>

          {/* Terms & Policy Section */}
          <section id="terms" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs scroll-mt-20 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Terms &amp; Policy</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              All project milestones, deliverable sign-offs, and Scope-Change Requests recorded in ScopeSign are timestamped and locked for mutual transparency. Approved changes update the agreed project budget and delivery timeline. Client data and project details are kept strictly confidential.
            </p>
          </section>
        </main>

        {/* Professional Black Footer */}
        <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-white">ScopeSign</p>
                <p className="text-slate-400">Software &amp; App Development Client Portal</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-slate-400">
              <a href="#services" className="hover:text-white transition">Services</a>
              <a href="#faqs" className="hover:text-white transition">FAQs</a>
              <a href="#terms" className="hover:text-white transition">Terms &amp; Policy</a>
            </div>
            <div className="text-right">
              <p className="text-white font-semibold">Owner: Muhammad Adil</p>
              <p className="text-slate-500">© 2026 ScopeSign. All rights reserved.</p>
            </div>
          </div>
        </footer>

        {/* Password Login Modal */}
        {showLoginModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
              <div className="p-6 pb-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">Portal Sign In</h3>
                <button
                  onClick={() => setShowLoginModal(false)}
                  className="p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleLogin} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setLoginRole('agency')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition ${
                      loginRole === 'agency'
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <Building2 className="w-4 h-4" /> Owner (Agency)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoginRole('client')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition ${
                      loginRole === 'client'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <UserCheck className="w-4 h-4" /> Client Portal
                  </button>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      setLoginError('');
                    }}
                    placeholder="Enter password (12345)"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                  {loginError && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600">{loginError}</p>
                  )}
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    Demo password: <span className="font-mono font-semibold">12345</span>
                  </p>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold"
                >
                  Sign In
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center mx-auto animate-pulse">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-600">Loading ScopeSign Portal...</p>
        </div>
      </div>
    );
  }

  if (!workspace || !metrics) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
        <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="font-bold text-slate-900">ScopeSign — Owner Admin</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddWorkspaceModal(true)}
              className="px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
            >
              + Add Project Manually
            </button>
            <button
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Sign Out
            </button>
          </div>
        </header>
        <main className="max-w-4xl mx-auto p-6 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-1">
              Incoming Client Service Requests
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              No active projects yet. Approve an incoming client request below or add a project manually.
            </p>
            {serviceRequests.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">
                No client requests yet. Submit one from the public page!
              </p>
            ) : (
              <div className="space-y-3">
                {serviceRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {req.id} • {req.clientName} ({req.service}) — {formatCurrency(req.budget)}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">{req.details}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {req.status === 'Pending Owner Review' ? (
                        <>
                          <button
                            onClick={() => handleRequestDecision(req.id, 'Rejected')}
                            className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleRequestDecision(req.id, 'Approved')}
                            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                          >
                            Approve &amp; Create Project
                          </button>
                        </>
                      ) : (
                        <StatusBadge status={req.status === 'Rejected' ? 'Declined' : 'Approved'} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  // ================= SIMPLE CLIENT PORTAL VIEW =================
  if (role === 'client') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
        {/* Clean Client Header */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-900 leading-tight">
                  {workspace.name}
                </h1>
                <p className="text-xs text-slate-500">
                  Client Portal • {workspace.clientName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 mr-2">
                <button
                  onClick={() => setClientTab('progress')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                    clientTab === 'progress'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Project &amp; Tasks
                </button>
                <button
                  onClick={() => setClientTab('profile')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                    clientTab === 'profile'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Profile &amp; Orders
                </button>
              </div>
              <button
                onClick={() => setRole('agency')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
              >
                Switch to Agency
              </button>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          {clientTab === 'profile' ? (
            <div className="space-y-6">
              {/* Client Profile Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-lg font-bold">
                    {workspace.clientName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{workspace.clientName}</h2>
                    <p className="text-xs text-slate-500">
                      {workspace.clientCompany} • Verified Client Account
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold self-start sm:self-center">
                  {workspaces.length} Active Order{workspaces.length === 1 ? '' : 's'}
                </span>
              </div>

              {/* Current Orders List */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="px-6 py-4 border-b border-slate-100">
                  <h3 className="text-base font-bold text-slate-900">Your Current Orders</h3>
                  <p className="text-xs text-slate-500">
                    Select any order to track its progress and tasks.
                  </p>
                </div>
                <div className="divide-y divide-slate-100">
                  {workspaces.map((w) => (
                    <div
                      key={w.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-indigo-600">
                            {w.id}
                          </span>
                          <p className="text-sm font-bold text-slate-900">{w.name}</p>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Budget: {formatCurrency(w.baseBudget)} • Target Launch: {w.targetDate}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedWorkspaceId(w.id);
                          setClientTab('progress');
                        }}
                        className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0"
                      >
                        Track Order &amp; Tasks
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Track Your Project Progress & Budget */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Track Your Project Progress
                </h2>
                <p className="text-xs text-slate-500">
                  Project Total:{' '}
                  <strong className="text-slate-800">
                    {formatCurrency(metrics.totalApprovedBudget)}
                  </strong>{' '}
                  • Target Launch: <strong className="text-slate-800">{workspace.targetDate}</strong>
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                {metrics.progressPercent}% Complete
              </span>
            </div>
            <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${metrics.progressPercent}%` }}
              />
            </div>
            {workspace.milestones.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {workspace.milestones.map((m, i) => (
                  <div
                    key={m.id}
                    className={`px-3 py-2 rounded-lg border text-xs font-semibold truncate ${
                      m.status === 'Approved'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : m.status === 'Ready for Review'
                        ? 'bg-amber-50 border-amber-200 text-amber-800'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    {i + 1}. {m.phase}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Simple 3-Card Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase">Project Progress</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{metrics.progressPercent}%</p>
              <p className="text-xs text-slate-500 mt-1">
                {metrics.completedMilestones} of {metrics.totalMilestones} steps approved
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase">Agreed Budget</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {formatCurrency(metrics.totalApprovedBudget)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Includes {formatCurrency(metrics.lockedScrCost)} in approved extras
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase">Waiting for You</p>
              <p className="text-3xl font-bold text-amber-600 mt-2">
                {metrics.pendingClientApprovals}
              </p>
              <p className="text-xs text-slate-500 mt-1">Items needing your approval</p>
            </div>
          </div>

          {/* Needs Your Approval */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-amber-50/50">
              <h2 className="text-base font-bold text-slate-900">Needs Your Approval</h2>
              <p className="text-xs text-slate-600">
                Review finished work or extra-work requests below and click Approve.
              </p>
            </div>
            <div className="p-6 space-y-3">
              {metrics.pendingClientApprovals === 0 ? (
                <div className="text-center py-6 text-slate-500">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
                  <p className="text-sm font-semibold text-slate-700">Everything is approved!</p>
                  <p className="text-xs">You have no pending items right now.</p>
                </div>
              ) : (
                <>
                  {metrics.pendingScrs.map((scr) => (
                    <div
                      key={scr.id}
                      className="p-4 rounded-xl border border-amber-200 bg-amber-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <span className="text-xs font-bold text-amber-800 uppercase">
                          Extra Work Request • +{formatCurrency(scr.extraCost)} • +{scr.extraDays} Days
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-1">{scr.title}</h3>
                        <p className="text-xs text-slate-600 mt-0.5">{scr.description}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => setConfirmModal({ type: 'decline_scr', item: scr })}
                          className="px-3.5 py-2 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50"
                        >
                          Decline
                        </button>
                        <button
                          onClick={() => setConfirmModal({ type: 'approve_scr', item: scr })}
                          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          Approve &amp; Lock
                        </button>
                      </div>
                    </div>
                  ))}

                  {metrics.pendingMilestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <span className="text-xs font-bold text-indigo-700 uppercase">
                          Completed Step • {formatCurrency(ms.amount)}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-1">{ms.phase}</h3>
                        <a
                          href={ms.deliverableUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline mt-1"
                        >
                          View {ms.deliverableLabel} <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <button
                        onClick={() => setConfirmModal({ type: 'approve_milestone', item: ms })}
                        className="shrink-0 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        Approve Deliverable
                      </button>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Project Steps Overview */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">Project Steps</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {workspace.milestones.map((ms) => (
                <div
                  key={ms.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{ms.phase}</p>
                    <p className="text-xs text-slate-500">
                      Due {ms.dueDate} • {formatCurrency(ms.amount)}
                    </p>
                  </div>
                  <StatusBadge status={ms.status} />
                </div>
              ))}
            </div>
          </div>

          {/* Client <-> Owner Progress Messaging */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">Ask About Project Progress</h2>
              <p className="text-xs text-slate-500">
                Send a message directly to the Owner ({workspace.agencyLead}).
              </p>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2.5 max-h-56 overflow-y-auto">
                {(!workspace.messages || workspace.messages.length === 0) ? (
                  <p className="text-xs text-slate-400 text-center py-4">
                    No messages yet. Ask a question about your project progress below!
                  </p>
                ) : (
                  workspace.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-3 rounded-xl text-xs max-w-lg ${
                        msg.senderRole === 'Client'
                          ? 'bg-emerald-50 border border-emerald-200 ml-auto text-emerald-950'
                          : 'bg-slate-100 border border-slate-200 text-slate-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 mb-1">
                        <span className="font-bold">
                          {msg.sender} ({msg.senderRole})
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {msg.timestamp.slice(11, 16)}
                        </span>
                      </div>
                      <p>{msg.text}</p>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Ask about project progress or deliverables..."
                  className="flex-1 px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
            </>
          )}
        </main>

        {/* Client Confirmation Modal */}
        {confirmModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
              <h3 className="text-base font-bold">
                {confirmModal.type === 'approve_milestone' && 'Confirm Deliverable Approval'}
                {confirmModal.type === 'approve_scr' && 'Confirm & Lock Extra Work'}
                {confirmModal.type === 'decline_scr' && 'Decline Extra Work'}
              </h3>
              <p className="text-sm font-semibold text-slate-800">
                {confirmModal.item.phase || confirmModal.item.title}
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setConfirmModal(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={executeConfirmedAction}
                  className={`px-4 py-2 rounded-lg text-white text-xs font-semibold ${
                    confirmModal.type === 'decline_scr' ? 'bg-rose-600' : 'bg-emerald-600'
                  }`}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Client Toasts */}
        <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="px-4 py-3 rounded-lg shadow-lg border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 bg-white"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ================= AGENCY ADMIN DASHBOARD =================
  const navItems = [
    { id: 'overview', label: 'Command Overview', icon: LayoutDashboard },
    {
      id: 'requests',
      label: 'Client Requests',
      icon: FileText,
      badge: serviceRequests.filter((r) => r.status === 'Pending Owner Review').length,
    },
    { id: 'milestones', label: 'Milestones & Deliverables', icon: Milestone },
    {
      id: 'changes',
      label: 'Scope-Change Requests',
      icon: FileDiff,
      badge: metrics.pendingScrs.length,
    },
    { id: 'audit', label: 'Audit & Approval Log', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row font-sans antialiased">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Executive Dark Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-slate-950 text-slate-100 flex flex-col transition-transform duration-200 ease-out border-r border-slate-800 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white tracking-tight text-lg block leading-none">
                ScopeSign
              </span>
              <span className="text-[10px] font-semibold text-indigo-400 tracking-widest uppercase">
                DEV AGENCY PORTAL
              </span>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workspace Selector */}
        <div className="p-4 border-b border-slate-800/80 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Client Project
            </label>
            <button
              onClick={() => setShowAddWorkspaceModal(true)}
              className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5"
            >
              <Plus className="w-3 h-3" /> New
            </button>
          </div>
          <div className="relative">
            <select
              value={selectedWorkspaceId}
              onChange={(e) => setSelectedWorkspaceId(e.target.value)}
              className="w-full appearance-none bg-slate-900 hover:bg-slate-800/90 border border-slate-800 rounded-lg pl-3 pr-9 py-2.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition cursor-pointer"
            >
              {workspaces.map((w) => (
                <option key={w.id} value={w.id} className="bg-slate-900 text-white">
                  {w.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <div className="px-1 flex items-center justify-between text-xs text-slate-400">
            <span className="truncate">{workspace.clientCompany}</span>
            <span className="font-mono text-[11px] text-slate-500">{workspace.id}</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/20'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span className="px-2 py-0.5 text-xs font-mono font-semibold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-900/50 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              MA
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{workspace.agencyLead}</p>
              <p className="text-xs text-slate-400 truncate">Agency Admin</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign Out"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {workspace.name}
              </h1>
              <p className="hidden sm:block text-xs text-slate-500">
                Target Launch:{' '}
                <span className="font-mono font-medium text-slate-700">
                  {workspace.targetDate}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {workspace.status === 'Rejected' ? (
              <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
                Project Rejected
              </span>
            ) : (
              <button
                onClick={handleRejectProject}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition"
              >
                <XCircle className="w-3.5 h-3.5" />
                Reject Project
              </button>
            )}
            <button
              onClick={() => setRole('client')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold transition"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Preview Client Portal
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <span>Project Progress</span>
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl font-bold font-mono text-slate-900">
                      {metrics.progressPercent}%
                    </span>
                    <span className="text-xs text-slate-500">complete</span>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <span>Total Approved Budget</span>
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl font-bold font-mono text-slate-900">
                      {formatCurrency(metrics.totalApprovedBudget)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500 font-mono">
                    Base {formatCurrency(workspace.baseBudget)} +{' '}
                    <span className="text-emerald-700 font-semibold">
                      {formatCurrency(metrics.lockedScrCost)}
                    </span>
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <span>Pending Approvals</span>
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl font-bold font-mono text-slate-900">
                      {metrics.pendingClientApprovals}
                    </span>
                    <span className="text-xs text-amber-700 font-medium">waiting</span>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <span>Completed Milestones</span>
                    <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl font-bold font-mono text-slate-900">
                      {metrics.completedMilestones}
                    </span>
                    <span className="text-sm font-mono text-slate-400">
                      / {metrics.totalMilestones}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Required + Recent Audit */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col">
                  <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">
                      Waiting for Client Approval
                    </h2>
                    <button
                      onClick={() => setShowAddScrModal(true)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      <Plus className="w-3.5 h-3.5" /> New SCR
                    </button>
                  </div>
                  <div className="p-5 space-y-3 flex-1">
                    {metrics.pendingScrs.map((scr) => (
                      <div
                        key={scr.id}
                        className="p-4 rounded-lg border border-amber-200 bg-amber-50/40 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-xs font-bold text-amber-800">
                            {scr.id} • +{formatCurrency(scr.extraCost)}
                          </span>
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {scr.title}
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('changes')}
                          className="text-xs font-semibold text-amber-800 hover:underline shrink-0"
                        >
                          View <ArrowRight className="w-3.5 h-3.5 inline" />
                        </button>
                      </div>
                    ))}
                    {metrics.pendingMilestones.map((ms) => (
                      <div
                        key={ms.id}
                        className="p-4 rounded-lg border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-xs font-bold text-indigo-700">
                            {ms.id} • {formatCurrency(ms.amount)}
                          </span>
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {ms.phase}
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('milestones')}
                          className="text-xs font-semibold text-indigo-600 hover:underline shrink-0"
                        >
                          View <ArrowRight className="w-3.5 h-3.5 inline" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col">
                  <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">Recent Audit Trail</h2>
                    <button
                      onClick={() => setActiveTab('audit')}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      View All
                    </button>
                  </div>
                  <div className="p-5 space-y-4 flex-1">
                    {workspace.auditLogs.slice(0, 4).map((log) => (
                      <div key={log.id} className="flex gap-3">
                        <div className="mt-1 w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-slate-800">
                              {log.eventType} ({log.itemRef})
                            </span>
                            <span className="font-mono text-[11px] text-slate-400">
                              {log.timestamp.slice(0, 16)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">{log.details}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'requests' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Incoming Client Service Requests
                </h2>
                <p className="text-sm text-slate-500">
                  As the Owner, approve a request to create a project workspace, or reject it.
                </p>
              </div>
              <div className="space-y-3">
                {serviceRequests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100">
                          {req.id}
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {req.clientName} ({req.service})
                        </span>
                        <span className="text-xs font-mono text-slate-500">
                          {formatCurrency(req.budget)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">{req.details}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {req.status === 'Pending Owner Review' ? (
                        <>
                          <button
                            onClick={() => handleRequestDecision(req.id, 'Rejected')}
                            className="px-3.5 py-2 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleRequestDecision(req.id, 'Approved')}
                            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                          >
                            Approve &amp; Create Project
                          </button>
                        </>
                      ) : (
                        <StatusBadge status={req.status === 'Rejected' ? 'Declined' : 'Approved'} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'milestones' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Milestones &amp; Deliverables</h2>
                <button
                  onClick={() => setShowAddMilestoneModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" /> Add Milestone
                </button>
              </div>
              <div className="space-y-3">
                {workspace.milestones.map((ms) => (
                  <div
                    key={ms.id}
                    className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100">
                          {ms.id}
                        </span>
                        <StatusBadge status={ms.status} />
                        <span className="text-xs text-slate-500">
                          Payment: <strong>{ms.paymentStatus}</strong>
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{ms.phase}</h3>
                      <p className="text-xs text-slate-500">
                        Due {ms.dueDate} • {formatCurrency(ms.amount)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {ms.status === 'In Progress' && (
                        <button
                          onClick={() => handleSubmitMilestoneForReview(ms)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                        >
                          <Send className="w-3.5 h-3.5" /> Submit for Review
                        </button>
                      )}
                      {ms.status === 'Approved' && ms.paymentStatus !== 'Paid' && (
                        <button
                          onClick={() => handleMarkMilestonePaid(ms)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          <CreditCard className="w-3.5 h-3.5" /> Mark as Paid
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'changes' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Scope-Change Requests (SCR)</h2>
                <button
                  onClick={() => setShowAddScrModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" /> Create Request
                </button>
              </div>
              <div className="space-y-3">
                {workspace.changeRequests.map((scr) => (
                  <div key={scr.id} className="bg-white rounded-xl border border-slate-200 p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100">
                        {scr.id}
                      </span>
                      <StatusBadge status={scr.status} />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{scr.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{scr.description}</p>
                    <p className="text-xs font-mono font-bold text-indigo-700 mt-2">
                      +{formatCurrency(scr.extraCost)} • +{scr.extraDays} Days
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-lg font-bold text-slate-900">Audit &amp; Approval Log</h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={auditSearch}
                      onChange={(e) => setAuditSearch(e.target.value)}
                      placeholder="Search..."
                      className="pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs w-48"
                    />
                  </div>
                  <select
                    value={auditFilter}
                    onChange={(e) => setAuditFilter(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="All">All Events</option>
                    <option value="Milestone Approval">Milestone Approvals</option>
                    <option value="Scope Lock">Scope Locks</option>
                    <option value="Payment Update">Payment Updates</option>
                  </select>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Event</th>
                      <th className="py-3 px-4">Ref</th>
                      <th className="py-3 px-4">Actor</th>
                      <th className="py-3 px-4">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAuditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-3 px-4 font-mono text-slate-500">{log.timestamp}</td>
                        <td className="py-3 px-4 font-semibold">{log.eventType}</td>
                        <td className="py-3 px-4 font-mono text-indigo-600">{log.itemRef}</td>
                        <td className="py-3 px-4">{log.actor}</td>
                        <td className="py-3 px-4 text-slate-600">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {showAddWorkspaceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">New Client Project</h3>
              <button onClick={() => setShowAddWorkspaceModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleCreateWorkspace} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Project Name"
                value={workspaceForm.name}
                onChange={(e) => setWorkspaceForm({ ...workspaceForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
              <input
                type="text"
                required
                placeholder="Client Name"
                value={workspaceForm.clientName}
                onChange={(e) => setWorkspaceForm({ ...workspaceForm, clientName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
              <input
                type="number"
                required
                placeholder="Base Budget (USD)"
                value={workspaceForm.baseBudget}
                onChange={(e) => setWorkspaceForm({ ...workspaceForm, baseBudget: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
              >
                Create Workspace
              </button>
            </form>
          </div>
        </div>
      )}

      {showAddMilestoneModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Add Milestone</h3>
              <button onClick={() => setShowAddMilestoneModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleAddMilestone} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Phase Title"
                value={milestoneForm.phase}
                onChange={(e) => setMilestoneForm({ ...milestoneForm, phase: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
              <input
                type="number"
                required
                placeholder="Amount (USD)"
                value={milestoneForm.amount}
                onChange={(e) => setMilestoneForm({ ...milestoneForm, amount: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
              >
                Save Milestone
              </button>
            </form>
          </div>
        </div>
      )}

      {showAddScrModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">New Scope-Change Request</h3>
              <button onClick={() => setShowAddScrModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleAddScr} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Request Title"
                value={scrForm.title}
                onChange={(e) => setScrForm({ ...scrForm, title: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
              <textarea
                rows="3"
                required
                placeholder="Details..."
                value={scrForm.description}
                onChange={(e) => setScrForm({ ...scrForm, description: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  placeholder="Extra Cost ($)"
                  value={scrForm.extraCost}
                  onChange={(e) => setScrForm({ ...scrForm, extraCost: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
                <input
                  type="number"
                  required
                  placeholder="Extra Days"
                  value={scrForm.extraDays}
                  onChange={(e) => setScrForm({ ...scrForm, extraDays: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
              >
                Send to Client
              </button>
            </form>
          </div>
        </div>
      )}

      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold">
              {confirmModal.type === 'approve_milestone' && 'Confirm Deliverable Approval'}
              {confirmModal.type === 'approve_scr' && 'Confirm & Lock Extra Work'}
              {confirmModal.type === 'decline_scr' && 'Decline Extra Work'}
            </h3>
            <p className="text-sm font-semibold text-slate-800">
              {confirmModal.item.phase || confirmModal.item.title}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={executeConfirmedAction}
                className={`px-4 py-2 rounded-lg text-white text-xs font-semibold ${
                  confirmModal.type === 'decline_scr' ? 'bg-rose-600' : 'bg-emerald-600'
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="px-4 py-3 rounded-lg shadow-lg border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 bg-white"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

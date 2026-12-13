import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { ShieldCheck } from 'lucide-react';
import PublicPortal from './components/PublicPortal';
import ClientPortal from './components/ClientPortal';
import OwnerDashboard from './components/OwnerDashboard';
import { OwnerLoginModal, ClientAuthModal } from './components/AuthModals';
import {
  formatCurrency,
  ToastContainer,
  AddWorkspaceModal,
  EditWorkspaceModal,
  AddMilestoneModal,
  AddScrModal,
  ConfirmActionModal,
} from './components/SharedUI';

const currentUserRole = () => {
  try {
    return JSON.parse(localStorage.getItem('ss_user') || '{}').role || 'agency';
  } catch {
    return 'agency';
  }
};

export default function App() {
  // Authentication & View State
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(localStorage.getItem('ss_token')));
  const [token, setToken] = useState(() => localStorage.getItem('ss_token') || '');
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ss_user') || 'null');
    } catch {
      return null;
    }
  });
  const [authModal, setAuthModal] = useState(null); // 'owner' | 'client' | 'client-register' | null
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginRole, setLoginRole] = useState('agency');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  // Public Client Service Intake State
  const [serviceRequests, setServiceRequests] = useState([]);
  const [selectedService, setSelectedService] = useState('Web App Development');
  const [intakeForm, setIntakeForm] = useState({
    clientName: '',
    clientEmail: '',
    clientCompany: '',
    budget: '5000',
    details: '',
  });
  const [selectedAddons, setSelectedAddons] = useState([]);

  // Portal & Workspace State
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState('');
  const [role, setRole] = useState(() => currentUserRole());
  const [activeTab, setActiveTab] = useState('overview');
  const [clientTab, setClientTab] = useState('progress'); // 'progress' | 'profile'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Shared Modals
  const [showAddWorkspaceModal, setShowAddWorkspaceModal] = useState(false);
  const [showEditWorkspaceModal, setShowEditWorkspaceModal] = useState(false);
  const [showAddMilestoneModal, setShowAddMilestoneModal] = useState(false);
  const [showAddScrModal, setShowAddScrModal] = useState(false);
  const [confirmModal, setConfirmModal] = useState(null);

  // Form States
  const [workspaceForm, setWorkspaceForm] = useState({
    name: '',
    category: 'Web App Development',
    clientName: '',
    clientCompany: '',
    baseBudget: '',
    targetDate: '2027-02-15',
  });

  const [editWorkspaceForm, setEditWorkspaceForm] = useState({
    name: '',
    baseBudget: '',
    targetDate: '',
  });

  const [milestoneForm, setMilestoneForm] = useState({
    phase: '',
    dueDate: '2027-01-15',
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

  // Chat & Audit Filters
  const [messageInput, setMessageInput] = useState('');
  const [auditSearch, setAuditSearch] = useState('');
  const [auditFilter, setAuditFilter] = useState('All');

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const authHeaders = () => (token ? { Authorization: `Bearer ${token}` } : {});

  // Secret pathway to the Owner Dashboard: ?owner=adil, #owner-portal, or Ctrl+Shift+O
  useEffect(() => {
    const checkUrl = () => {
      const params = new URLSearchParams(window.location.search);
      if (params.get('owner') === 'adil' || window.location.hash === '#owner-portal') {
        setAuthModal('owner');
      }
    };
    const onKey = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'O' || e.key === 'o')) {
        e.preventDefault();
        setAuthModal('owner');
      }
    };
    checkUrl();
    window.addEventListener('hashchange', checkUrl);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', checkUrl);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const [wsRes, reqRes, healthRes] = await Promise.all([
        fetch('/api/v1/workspaces', { headers: { ...authHeaders() } }),
        fetch('/api/v1/requests', { headers: authHeaders() }),
        fetch('/api/v1/health'),
      ]);

      if (wsRes.ok) {
        const wsData = await wsRes.json();
        if (Array.isArray(wsData)) {
          setWorkspaces(wsData);
          setSelectedWorkspaceId((prev) => {
            if (prev && wsData.some((w) => w.id === prev)) return prev;
            return wsData.length > 0 ? wsData[0].id : '';
          });
        }
      }

      if (reqRes.ok) {
        const reqData = await reqRes.json();
        if (Array.isArray(reqData)) setServiceRequests(reqData);
      }

      if (healthRes.ok) {
        const health = await healthRes.json();
        setDbConnected(Boolean(health.connected));
      }
    } catch {
      addToast('Could not connect to API server.', 'error');
    } finally {
      setLoading(false);
    }
  }, [token, addToast]);

  useEffect(() => {
    refreshData();
  }, [isAuthenticated, role, refreshData]);

  // Derived Current Workspace & Metrics
  const workspace = useMemo(
    () => workspaces.find((w) => w.id === selectedWorkspaceId) || workspaces[0] || null,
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
      .reduce((sum, c) => sum + Number(c.extraCost || 0), 0);

    const totalApprovedBudget = Number(workspace.baseBudget || 0) + lockedScrCost;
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

  const filteredAuditLogs = useMemo(() => {
    if (!workspace) return [];
    return workspace.auditLogs.filter((log) => {
      const matchesType = auditFilter === 'All' || log.eventType === auditFilter;
      const q = auditSearch.toLowerCase().trim();
      const matchesSearch =
        !q ||
        log.itemRef.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        log.stamp.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [workspace, auditSearch, auditFilter]);

  const replaceWorkspace = (updatedWs) => {
    setWorkspaces((prev) => prev.map((w) => (w.id === updatedWs.id ? updatedWs : w)));
  };

  // --- Handlers ---
  const toggleAddon = (label, price) => {
    const exists = selectedAddons.includes(label);
    const next = exists
      ? selectedAddons.filter((a) => a !== label)
      : [...selectedAddons, label];
    setSelectedAddons(next);
    setIntakeForm((f) => ({
      ...f,
      budget: String(Math.max(500, Number(f.budget || 0) + (exists ? -price : price))),
    }));
  };

  const handleOpenLogin = (presetRole = 'client') => {
    setAuthModal(presetRole === 'agency' ? 'owner' : presetRole);
  };

  const startSession = (tok, user) => {
    localStorage.setItem('ss_token', tok);
    localStorage.setItem('ss_user', JSON.stringify(user));
    setToken(tok);
    setCurrentUser(user);
    setRole(user.role);
    setIsAuthenticated(true);
    setAuthModal(null);
    setActiveTab(user.role === 'agency' ? 'requests' : 'overview');
    setClientTab('progress');
    setLoading(true);
    if (window.location.search || window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const handleOwnerLogin = async (password) => {
    try {
      const res = await fetch('/api/v1/auth/owner-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) return data.error || 'Incorrect Owner password.';
      startSession(data.token, data.user);
      addToast('Welcome back, Muhammad Adil (Owner).', 'info');
      return null;
    } catch {
      return 'Could not reach the server.';
    }
  };

  const handleClientAuth = async (mode, form) => {
    try {
      const res = await fetch(mode === 'register' ? '/api/v1/auth/register' : '/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) return data.error || 'Authentication failed.';
      startSession(data.token, data.user);
      addToast(
        mode === 'register' ? `Account created! Welcome, ${data.user.name}.` : `Welcome back, ${data.user.name}.`
      );
      return null;
    } catch {
      return 'Could not reach the server.';
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('ss_token');
    localStorage.removeItem('ss_user');
    setToken('');
    setCurrentUser(null);
    setIsAuthenticated(false);
    setWorkspaces([]);
    setServiceRequests([]);
    setSelectedWorkspaceId('');
    addToast('Signed out cleanly.', 'info');
  };

  const handleIntakeSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/v1/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...intakeForm,
          service: selectedService,
          addons: selectedAddons,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setServiceRequests((prev) => [data, ...prev]);
        setIntakeForm({
          clientName: '',
          clientEmail: '',
          clientCompany: '',
          budget: '5000',
          details: '',
        });
        setSelectedAddons([]);
        addToast(`Request ${data.id} submitted! Watch its live status below.`);
        document.getElementById('track-status')?.scrollIntoView({ behavior: 'smooth' });
      } else {
        addToast(data.error || 'Could not submit request.', 'error');
      }
    } catch {
      addToast('Network error submitting request.', 'error');
    }
  };

  const handleRequestDecision = async (reqId, decision, ownerNote = '') => {
    try {
      const res = await fetch(`/api/v1/requests/${reqId}/decision`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ decision, ownerNote }),
      });
      const data = await res.json();
      if (res.ok) {
        setServiceRequests((prev) => prev.map((r) => (r.id === reqId ? data.request : r)));
        if (Array.isArray(data.workspaces)) {
          setWorkspaces(data.workspaces);
          if (decision === 'Approved' && data.workspaces.length > 0) {
            const latest = data.workspaces[data.workspaces.length - 1];
            setSelectedWorkspaceId(latest.id);
          }
        }
        addToast(
          decision === 'Approved'
            ? `Request ${reqId} Approved! Workspace created.`
            : `Request ${reqId} marked as Rejected.`,
          decision === 'Approved' ? 'success' : 'info'
        );
      } else {
        addToast(data.error || 'Could not update request.', 'error');
      }
    } catch {
      addToast('Network error while updating request.', 'error');
    }
  };

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/v1/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(workspaceForm),
      });
      const data = await res.json();
      if (res.ok) {
        setWorkspaces((prev) => [...prev, data]);
        setSelectedWorkspaceId(data.id);
        setShowAddWorkspaceModal(false);
        setActiveTab('overview');
        setWorkspaceForm({
          name: '',
          category: 'Web App Development',
          clientName: '',
          clientCompany: '',
          baseBudget: '',
          targetDate: '2027-02-15',
        });
        addToast(`Workspace "${data.name}" created.`);
      } else {
        addToast(data.error || 'Failed to create workspace.', 'error');
      }
    } catch {
      addToast('Network error creating workspace.', 'error');
    }
  };

  const handleOpenEditWorkspace = () => {
    if (!workspace) return;
    setEditWorkspaceForm({
      name: workspace.name,
      baseBudget: String(workspace.baseBudget),
      targetDate: workspace.targetDate,
    });
    setShowEditWorkspaceModal(true);
  };

  const handleEditWorkspace = async (e) => {
    e.preventDefault();
    if (!workspace) return;
    try {
      const res = await fetch(`/api/v1/workspaces/${workspace.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(editWorkspaceForm),
      });
      const data = await res.json();
      if (res.ok) {
        replaceWorkspace(data);
        setShowEditWorkspaceModal(false);
        addToast('Project details updated.');
      } else {
        addToast(data.error || 'Could not update project.', 'error');
      }
    } catch {
      addToast('Network error updating project.', 'error');
    }
  };

  const handleRejectOrReopenProject = async (nextStatus) => {
    if (!workspace) return;
    try {
      const res = await fetch(`/api/v1/workspaces/${workspace.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (res.ok) {
        replaceWorkspace(data);
        addToast(
          nextStatus === 'Rejected'
            ? `Project "${workspace.name}" marked as Rejected.`
            : `Project "${workspace.name}" reopened as Active.`,
          'info'
        );
      }
    } catch {
      addToast('Network error updating project status.', 'error');
    }
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    if (!workspace) return;
    try {
      const res = await fetch(`/api/v1/workspaces/${workspace.id}/milestones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(milestoneForm),
      });
      const data = await res.json();
      if (res.ok) {
        replaceWorkspace(data);
        setMilestoneForm({
          phase: '',
          dueDate: '2027-01-15',
          deliverableLabel: '',
          deliverableUrl: 'https://staging.scopesign.io/deliverable',
          amount: '',
        });
        setShowAddMilestoneModal(false);
        addToast(`Milestone added to ${workspace.name}.`);
      } else {
        addToast(data.error || 'Could not add milestone.', 'error');
      }
    } catch {
      addToast('Network error adding milestone.', 'error');
    }
  };

  const handleSubmitMilestoneForReview = async (ms) => {
    if (!workspace) return;
    const res = await fetch(`/api/v1/workspaces/${workspace.id}/milestones/${ms.id}/submit`, {
      method: 'PATCH',
      headers: { ...authHeaders() },
    });
    const data = await res.json();
    if (res.ok) {
      replaceWorkspace(data);
      addToast(`${ms.id} submitted for Client Review.`);
    }
  };

  const handleMarkMilestonePaid = async (ms) => {
    if (!workspace) return;
    const res = await fetch(`/api/v1/workspaces/${workspace.id}/milestones/${ms.id}/pay`, {
      method: 'PATCH',
      headers: { ...authHeaders() },
    });
    const data = await res.json();
    if (res.ok) {
      replaceWorkspace(data);
      addToast(`Payment for ${ms.id} marked as Paid.`);
    }
  };

  const handleAddScr = async (e) => {
    e.preventDefault();
    if (!workspace) return;
    const res = await fetch(`/api/v1/workspaces/${workspace.id}/changes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(scrForm),
    });
    const data = await res.json();
    if (res.ok) {
      replaceWorkspace(data);
      setScrForm({ title: '', description: '', extraCost: '', extraDays: '' });
      setShowAddScrModal(false);
      addToast('Scope-Change Request sent to Client.');
    }
  };

  const executeConfirmedAction = async () => {
    if (!confirmModal || !workspace) return;
    const { type, item } = confirmModal;
    try {
      if (type === 'approve_milestone') {
        const res = await fetch(
          `/api/v1/workspaces/${workspace.id}/milestones/${item.id}/approve`,
          { method: 'PATCH', headers: { ...authHeaders() } }
        );
        const data = await res.json();
        if (res.ok) {
          replaceWorkspace(data);
          addToast(`Deliverable ${item.id} approved and locked!`);
        } else {
          addToast(data.error || 'Could not approve milestone.', 'error');
        }
      } else if (type === 'approve_scr' || type === 'decline_scr') {
        const decision = type === 'approve_scr' ? 'approve' : 'decline';
        const res = await fetch(
          `/api/v1/workspaces/${workspace.id}/changes/${item.id}/decision`,
          {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', ...authHeaders() },
            body: JSON.stringify({ decision }),
          }
        );
        const data = await res.json();
        if (res.ok) {
          replaceWorkspace(data);
          addToast(
            decision === 'approve'
              ? `${item.id} locked! +${formatCurrency(item.extraCost)} added to Agreed Budget.`
              : `Extra-work request ${item.id} declined.`,
            decision === 'approve' ? 'success' : 'info'
          );
        } else {
          addToast(data.error || 'Could not process decision.', 'error');
        }
      }
    } catch {
      addToast('Network error processing approval.', 'error');
    } finally {
      setConfirmModal(null);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !workspace) return;
    try {
      const res = await fetch(`/api/v1/workspaces/${workspace.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ text: messageInput }),
      });
      const data = await res.json();
      if (res.ok) {
        replaceWorkspace(data);
        setMessageInput('');
        addToast('Message sent!');
      } else {
        addToast(data.error || 'Failed to send message.', 'error');
      }
    } catch {
      addToast('Network error sending message.', 'error');
    }
  };

  return (
    <>
      {!isAuthenticated ? (
        <PublicPortal
          serviceRequests={serviceRequests}
          selectedService={selectedService}
          setSelectedService={setSelectedService}
          intakeForm={intakeForm}
          setIntakeForm={setIntakeForm}
          selectedAddons={selectedAddons}
          toggleAddon={toggleAddon}
          onSubmitIntake={handleIntakeSubmit}
          onOpenLogin={handleOpenLogin}
          dbConnected={dbConnected}
        />
      ) : loading ? (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto animate-pulse shadow-lg shadow-indigo-600/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-600">Loading ScopeSign Portal...</p>
          </div>
        </div>
      ) : role === 'client' ? (
        <ClientPortal
          workspaces={workspaces}
          workspace={workspace}
          metrics={metrics}
          clientTab={clientTab}
          setClientTab={setClientTab}
          setSelectedWorkspaceId={setSelectedWorkspaceId}
          setRole={setRole}
          onLogout={handleLogout}
          onRefresh={refreshData}
          setConfirmModal={setConfirmModal}
          messageInput={messageInput}
          setMessageInput={setMessageInput}
          onSendMessage={handleSendMessage}
          serviceRequests={serviceRequests}
          currentUser={currentUser}
        />
      ) : (
        <OwnerDashboard
          workspaces={workspaces}
          workspace={workspace}
          metrics={metrics}
          selectedWorkspaceId={selectedWorkspaceId}
          setSelectedWorkspaceId={setSelectedWorkspaceId}
          serviceRequests={serviceRequests}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          setRole={setRole}
          onLogout={handleLogout}
          onRefresh={refreshData}
          dbConnected={dbConnected}
          onOpenAddWorkspace={() => setShowAddWorkspaceModal(true)}
          onOpenEditWorkspace={handleOpenEditWorkspace}
          onOpenAddMilestone={() => setShowAddMilestoneModal(true)}
          onOpenAddScr={() => setShowAddScrModal(true)}
          onRejectOrReopenProject={handleRejectOrReopenProject}
          onRequestDecision={handleRequestDecision}
          onSubmitMilestoneForReview={handleSubmitMilestoneForReview}
          onMarkMilestonePaid={handleMarkMilestonePaid}
          messageInput={messageInput}
          setMessageInput={setMessageInput}
          onSendMessage={handleSendMessage}
          auditSearch={auditSearch}
          setAuditSearch={setAuditSearch}
          auditFilter={auditFilter}
          setAuditFilter={setAuditFilter}
          filteredAuditLogs={filteredAuditLogs}
        />
      )}

      {/* Global Modals & Toasts (always mounted regardless of view) */}
      <OwnerLoginModal
        open={authModal === 'owner'}
        onClose={() => setAuthModal(null)}
        onSubmit={handleOwnerLogin}
      />
      <ClientAuthModal
        key={authModal || 'closed'}
        open={authModal === 'client' || authModal === 'client-register'}
        initialMode={authModal === 'client-register' ? 'register' : 'signin'}
        onClose={() => setAuthModal(null)}
        onSubmit={handleClientAuth}
      />
      <AddWorkspaceModal
        open={showAddWorkspaceModal}
        onClose={() => setShowAddWorkspaceModal(false)}
        form={workspaceForm}
        setForm={setWorkspaceForm}
        onSubmit={handleCreateWorkspace}
      />
      <EditWorkspaceModal
        open={showEditWorkspaceModal}
        onClose={() => setShowEditWorkspaceModal(false)}
        form={editWorkspaceForm}
        setForm={setEditWorkspaceForm}
        onSubmit={handleEditWorkspace}
      />
      <AddMilestoneModal
        open={showAddMilestoneModal}
        onClose={() => setShowAddMilestoneModal(false)}
        form={milestoneForm}
        setForm={setMilestoneForm}
        onSubmit={handleAddMilestone}
      />
      <AddScrModal
        open={showAddScrModal}
        onClose={() => setShowAddScrModal(false)}
        form={scrForm}
        setForm={setScrForm}
        onSubmit={handleAddScr}
      />
      <ConfirmActionModal
        confirmModal={confirmModal}
        onClose={() => setConfirmModal(null)}
        onConfirm={executeConfirmedAction}
      />
      <ToastContainer toasts={toasts} />
    </>
  );
}

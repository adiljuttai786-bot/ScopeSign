import React, { useState } from 'react';
import {
  LayoutDashboard,
  Milestone,
  FileDiff,
  ShieldCheck,
  UserCheck,
  ChevronDown,
  Plus,
  CheckCircle2,
  XCircle,
  DollarSign,
  Search,
  AlertCircle,
  ArrowRight,
  Menu,
  X,
  FileText,
  Sparkles,
  Send,
  CreditCard,
  LogOut,
  MessageSquare,
  Database,
  Pencil,
  RefreshCw,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { formatCurrency, StatusBadge } from './SharedUI';

export default function OwnerDashboard({
  workspaces,
  workspace,
  metrics,
  selectedWorkspaceId,
  setSelectedWorkspaceId,
  serviceRequests,
  activeTab,
  setActiveTab,
  mobileMenuOpen,
  setMobileMenuOpen,
  setRole,
  onLogout,
  onRefresh,
  dbConnected,
  onOpenAddWorkspace,
  onOpenEditWorkspace,
  onOpenAddMilestone,
  onOpenAddScr,
  onRejectOrReopenProject,
  onRequestDecision,
  onSubmitMilestoneForReview,
  onMarkMilestonePaid,
  messageInput,
  setMessageInput,
  onSendMessage,
  auditSearch,
  setAuditSearch,
  auditFilter,
  setAuditFilter,
  filteredAuditLogs,
}) {
  const [ownerNotes, setOwnerNotes] = useState({});

  const pendingReqCount = serviceRequests.filter(
    (r) => r.status === 'Pending Owner Review'
  ).length;

  const messageCount = workspace?.messages?.length || 0;

  const navItems = [
    { id: 'overview', label: 'Command Overview', icon: LayoutDashboard, disabled: !workspace },
    {
      id: 'requests',
      label: 'Client Requests',
      icon: FileText,
      badge: pendingReqCount,
      disabled: false,
    },
    { id: 'milestones', label: 'Milestones & Deliverables', icon: Milestone, disabled: !workspace },
    {
      id: 'changes',
      label: 'Scope-Change Requests',
      icon: FileDiff,
      badge: metrics?.pendingScrs?.length || 0,
      disabled: !workspace,
    },
    {
      id: 'messages',
      label: 'Client Messages',
      icon: MessageSquare,
      badge: messageCount,
      disabled: !workspace,
    },
    { id: 'audit', label: 'Audit & Approval Log', icon: ShieldCheck, disabled: !workspace },
  ];

  // If no workspaces exist yet, force display to 'requests' tab inside the clean executive layout
  const currentTab = !workspace ? 'requests' : activeTab;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row font-sans">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ================= EXECUTIVE DARK SIDEBAR ================= */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-slate-950 text-slate-100 flex flex-col transition-transform duration-200 ease-out border-r border-slate-800 shrink-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-white tracking-tight text-lg block leading-none">
                ScopeSign
              </span>
              <span className="text-[10px] font-bold text-indigo-400 tracking-widest uppercase">
                OWNER COMMAND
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

        {/* Project Workspace Selector */}
        <div className="p-4 border-b border-slate-800/80 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Workspace
            </label>
            <button
              onClick={onOpenAddWorkspace}
              className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5 transition"
            >
              <Plus className="w-3.5 h-3.5" /> New
            </button>
          </div>

          {workspaces.length === 0 ? (
            <button
              onClick={onOpenAddWorkspace}
              className="w-full py-2.5 px-3 rounded-xl border border-dashed border-slate-700 text-xs font-semibold text-slate-300 hover:border-indigo-500 hover:text-white transition text-center"
            >
              + Create First Project
            </button>
          ) : (
            <>
              <div className="relative">
                <select
                  value={selectedWorkspaceId}
                  onChange={(e) => setSelectedWorkspaceId(e.target.value)}
                  className="w-full appearance-none bg-slate-900 hover:bg-slate-800/90 border border-slate-800 rounded-xl pl-3 pr-9 py-2.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition cursor-pointer"
                >
                  {workspaces.map((w) => (
                    <option key={w.id} value={w.id} className="bg-slate-900 text-white">
                      {w.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              {workspace && (
                <div className="px-1 flex items-center justify-between text-xs text-slate-400">
                  <span className="truncate">{workspace.clientCompany}</span>
                  <span className="font-mono text-[11px] text-slate-500">{workspace.id}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                disabled={item.disabled}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  item.disabled
                    ? 'text-slate-600 cursor-not-allowed opacity-60'
                    : isActive
                    ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/20'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 text-xs font-mono font-bold rounded-full ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* DB Status + Owner Profile Footer */}
        <div className="p-4 border-t border-slate-800/80 space-y-3 bg-slate-900/50">
          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
            <span className="flex items-center gap-1.5">
              <Database
                className={`w-3.5 h-3.5 ${dbConnected ? 'text-emerald-400' : 'text-amber-400'}`}
              />
              {dbConnected ? 'MongoDB Atlas' : 'Local Persistent DB'}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-mono text-[10px] font-bold">
              LIVE
            </span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                MA
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">Muhammad Adil</p>
                <p className="text-xs text-slate-400 truncate">Owner (Agency Admin)</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              title="Sign Out"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ================= MAIN CONTENT AREA ================= */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                  {workspace ? workspace.name : 'Owner Command Center'}
                </h1>
                {workspace && (
                  <StatusBadge status={workspace.status || 'Active'} />
                )}
              </div>
              {workspace && (
                <p className="hidden sm:block text-xs text-slate-500">
                  Client: <strong>{workspace.clientName}</strong> • Target Launch:{' '}
                  <span className="font-mono font-semibold text-slate-700">
                    {workspace.targetDate}
                  </span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onRefresh}
              title="Refresh data"
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>

            {workspace && (
              <>
                <button
                  onClick={onOpenEditWorkspace}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                {workspace.status === 'Rejected' ? (
                  <button
                    onClick={() => onRejectOrReopenProject('Active')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reopen
                  </button>
                ) : (
                  <button
                    onClick={() => onRejectOrReopenProject('Rejected')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                )}
                <button
                  onClick={() => setRole('client')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold transition"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Preview Client Portal</span>
                  <span className="md:hidden">Client</span>
                </button>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* ================= OVERVIEW TAB ================= */}
          {currentTab === 'overview' && workspace && metrics && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
                    <span>Project Progress</span>
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold font-mono text-slate-900">
                      {metrics.progressPercent}%
                    </span>
                    <span className="text-xs text-slate-500">complete</span>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
                    <span>Approved Budget</span>
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="mt-3">
                    <span className="text-3xl font-extrabold font-mono text-slate-900">
                      {formatCurrency(metrics.totalApprovedBudget)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500 font-mono">
                    Base {formatCurrency(workspace.baseBudget)} +{' '}
                    <span className="text-emerald-700 font-bold">
                      {formatCurrency(metrics.lockedScrCost)}
                    </span>
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
                    <span>Pending Approvals</span>
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold font-mono text-slate-900">
                      {metrics.pendingClientApprovals}
                    </span>
                    <span className="text-xs text-amber-700 font-semibold">waiting on client</span>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
                    <span>Signed Milestones</span>
                    <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold font-mono text-slate-900">
                      {metrics.completedMilestones}
                    </span>
                    <span className="text-sm font-mono text-slate-400">
                      / {metrics.totalMilestones}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                  <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-slate-900">
                      Waiting for Client Approval
                    </h2>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={onOpenAddMilestone}
                        className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
                      >
                        <Plus className="w-3.5 h-3.5" /> Milestone
                      </button>
                      <button
                        onClick={onOpenAddScr}
                        className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:text-amber-800"
                      >
                        <Plus className="w-3.5 h-3.5" /> SCR
                      </button>
                    </div>
                  </div>
                  <div className="p-5 space-y-3 flex-1">
                    {metrics.pendingClientApprovals === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-8">
                        Nothing waiting on the client. Add a milestone and click Submit for Review!
                      </p>
                    ) : (
                      <>
                        {metrics.pendingScrs.map((scr) => (
                          <div
                            key={scr.id}
                            className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <span className="font-mono text-xs font-bold text-amber-800">
                                {scr.id} • +{formatCurrency(scr.extraCost)}
                              </span>
                              <p className="text-sm font-bold text-slate-900 truncate">
                                {scr.title}
                              </p>
                            </div>
                            <button
                              onClick={() => setActiveTab('changes')}
                              className="text-xs font-bold text-amber-800 hover:underline shrink-0"
                            >
                              View <ArrowRight className="w-3.5 h-3.5 inline" />
                            </button>
                          </div>
                        ))}
                        {metrics.pendingMilestones.map((ms) => (
                          <div
                            key={ms.id}
                            className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <span className="font-mono text-xs font-bold text-indigo-700">
                                {ms.id} • {formatCurrency(ms.amount)}
                              </span>
                              <p className="text-sm font-bold text-slate-900 truncate">
                                {ms.phase}
                              </p>
                            </div>
                            <button
                              onClick={() => setActiveTab('milestones')}
                              className="text-xs font-bold text-indigo-600 hover:underline shrink-0"
                            >
                              View <ArrowRight className="w-3.5 h-3.5 inline" />
                            </button>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                  <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-slate-900">Recent Audit Trail</h2>
                    <button
                      onClick={() => setActiveTab('audit')}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
                    >
                      View All
                    </button>
                  </div>
                  <div className="p-5 space-y-4 flex-1">
                    {workspace.auditLogs.slice(0, 4).map((log) => (
                      <div key={log.id} className="flex gap-3">
                        <div className="mt-1.5 w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-800">
                              {log.eventType}{' '}
                              <span className="font-mono text-indigo-600">({log.itemRef})</span>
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
            </div>
          )}

          {/* ================= CLIENT SERVICE REQUESTS TAB ================= */}
          {currentTab === 'requests' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Incoming Client Service Requests
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    As Owner, approve a request to automatically spin up its client workspace, or reject it with a note.
                  </p>
                </div>
                <button
                  onClick={onOpenAddWorkspace}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition"
                >
                  <Plus className="w-4 h-4" /> Add Project Manually
                </button>
              </div>

              {serviceRequests.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2 shadow-sm">
                  <FileText className="w-9 h-9 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">No client requests yet</p>
                  <p className="text-xs text-slate-500">
                    When clients submit the public intake form, their requests appear here for your approval.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {serviceRequests.map((req) => (
                    <div
                      key={req.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                              {req.id}
                            </span>
                            <span className="text-sm font-bold text-slate-900">
                              {req.clientName} — {req.service}
                            </span>
                            <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                              {formatCurrency(req.budget)}
                            </span>
                            <span className="text-xs text-slate-400">{req.clientEmail}</span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{req.details}</p>
                          {req.addons && req.addons.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {req.addons.map((a) => (
                                <span
                                  key={a}
                                  className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold"
                                >
                                  + {a}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <StatusBadge status={req.status} />
                      </div>

                      {req.status === 'Pending Owner Review' && (
                        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                          <input
                            type="text"
                            value={ownerNotes[req.id] || ''}
                            onChange={(e) =>
                              setOwnerNotes((prev) => ({ ...prev, [req.id]: e.target.value }))
                            }
                            placeholder="Optional Owner response note (shown to client)..."
                            className="flex-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                          />
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() =>
                                onRequestDecision(req.id, 'Rejected', ownerNotes[req.id] || '')
                              }
                              className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50 transition"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() =>
                                onRequestDecision(req.id, 'Approved', ownerNotes[req.id] || '')
                              }
                              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition"
                            >
                              Approve &amp; Create Project
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= MILESTONES TAB ================= */}
          {currentTab === 'milestones' && workspace && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Milestones &amp; Deliverables
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add phases, submit deliverables for Client sign-off, and mark invoices Paid.
                  </p>
                </div>
                <button
                  onClick={onOpenAddMilestone}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition"
                >
                  <Plus className="w-4 h-4" /> Add Milestone
                </button>
              </div>

              {workspace.milestones.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2 shadow-sm">
                  <Milestone className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">No milestones created yet</p>
                  <p className="text-xs text-slate-500">
                    Click <strong>Add Milestone</strong> above to define Phase 1 and send it to the client.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {workspace.milestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {ms.id}
                          </span>
                          <StatusBadge status={ms.status} />
                          <span className="text-xs text-slate-500">
                            Payment: <strong className="text-slate-800">{ms.paymentStatus}</strong>
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900">{ms.phase}</h3>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                          <span>Due {ms.dueDate}</span>
                          <span className="font-mono font-bold text-slate-800">
                            {formatCurrency(ms.amount)}
                          </span>
                          <a
                            href={ms.deliverableUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-indigo-600 hover:underline font-medium"
                          >
                            {ms.deliverableLabel} <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {ms.status === 'In Progress' && (
                          <button
                            onClick={() => onSubmitMilestoneForReview(ms)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition"
                          >
                            <Send className="w-3.5 h-3.5" /> Submit for Review
                          </button>
                        )}
                        {ms.status === 'Approved' && ms.paymentStatus !== 'Paid' && (
                          <button
                            onClick={() => onMarkMilestonePaid(ms)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition"
                          >
                            <CreditCard className="w-3.5 h-3.5" /> Mark as Paid
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= SCOPE-CHANGE REQUESTS TAB ================= */}
          {currentTab === 'changes' && workspace && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Scope-Change Requests (SCR)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Log formal extra work requests. Execution begins only after the Client clicks Approve &amp; Lock.
                  </p>
                </div>
                <button
                  onClick={onOpenAddScr}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition"
                >
                  <Plus className="w-4 h-4" /> Create Request
                </button>
              </div>

              {workspace.changeRequests.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2 shadow-sm">
                  <FileDiff className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">No Scope-Change Requests yet</p>
                  <p className="text-xs text-slate-500">
                    Log an out-of-scope addition whenever the client requests extra features.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {workspace.changeRequests.map((scr) => (
                    <div
                      key={scr.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100">
                          {scr.id}
                        </span>
                        <StatusBadge status={scr.status} />
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{scr.title}</h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{scr.description}</p>
                      <p className="text-xs font-mono font-bold text-indigo-700 mt-2.5">
                        +{formatCurrency(scr.extraCost)} Extra Cost • +{scr.extraDays} Days Impact
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= CLIENT MESSAGES TAB (OWNER REPLY) ================= */}
          {currentTab === 'messages' && workspace && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm animate-fade-in">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Client Progress Messages ({workspace.clientName})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Reply directly to client progress inquiries inside this project workspace.
                  </p>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {!workspace.messages || workspace.messages.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-8">
                      No messages in this workspace yet. Send a progress update to the client below!
                    </p>
                  ) : (
                    workspace.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-3.5 rounded-2xl text-xs max-w-lg ${
                          msg.senderRole === 'Owner'
                            ? 'bg-indigo-600 text-white ml-auto rounded-br-sm'
                            : 'bg-slate-100 text-slate-900 border border-slate-200 rounded-bl-sm'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4 mb-1">
                          <span className="font-bold">
                            {msg.sender} ({msg.senderRole})
                          </span>
                          <span
                            className={`text-[10px] font-mono ${
                              msg.senderRole === 'Owner' ? 'text-indigo-100' : 'text-slate-400'
                            }`}
                          >
                            {msg.timestamp.slice(11, 16)}
                          </span>
                        </div>
                        <p className="leading-relaxed">{msg.text}</p>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={onSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder={`Reply to ${workspace.clientName}...`}
                    className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition"
                  >
                    <Send className="w-3.5 h-3.5" /> Reply
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ================= AUDIT LOG TAB ================= */}
          {currentTab === 'audit' && workspace && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Audit &amp; Approval Log
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tamper-evident record of every project creation, sign-off, scope lock, and payment update.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={auditSearch}
                      onChange={(e) => setAuditSearch(e.target.value)}
                      placeholder="Search actor, ID, stamp..."
                      className="pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs w-52 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                  </div>
                  <select
                    value={auditFilter}
                    onChange={(e) => setAuditFilter(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
                  >
                    <option value="All">All Events</option>
                    <option value="Milestone Approval">Milestone Approvals</option>
                    <option value="Scope Lock">Scope Locks</option>
                    <option value="Payment Update">Payment Updates</option>
                    <option value="Request Approved">Request Approved</option>
                  </select>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                      <th className="py-3.5 px-4">Timestamp</th>
                      <th className="py-3.5 px-4">Event</th>
                      <th className="py-3.5 px-4">Ref</th>
                      <th className="py-3.5 px-4">Actor</th>
                      <th className="py-3.5 px-4">Verification Stamp</th>
                      <th className="py-3.5 px-4">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAuditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 font-mono text-slate-500 whitespace-nowrap">
                          {log.timestamp}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-800 whitespace-nowrap">
                          {log.eventType}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-indigo-600 whitespace-nowrap">
                          {log.itemRef}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="font-semibold text-slate-800">{log.actor}</div>
                          <div className="text-[10px] text-slate-400">{log.actorRole}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                          {log.stamp}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 min-w-[220px]">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

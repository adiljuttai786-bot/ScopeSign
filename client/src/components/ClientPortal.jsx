import React from 'react';
import {
  ShieldCheck,
  LogOut,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  MessageSquare,
  Send,
  Lock,
  XCircle,
  Clock,
  FolderKanban,
  UserCircle2,
  DollarSign,
  Calendar,
} from 'lucide-react';
import { formatCurrency, StatusBadge } from './SharedUI';

export default function ClientPortal({
  workspaces,
  workspace,
  metrics,
  clientTab,
  setClientTab,
  setSelectedWorkspaceId,
  setRole,
  onLogout,
  onRefresh,
  setConfirmModal,
  messageInput,
  setMessageInput,
  onSendMessage,
  serviceRequests = [],
  currentUser,
}) {
  // Clean empty state when no project has been approved by the Owner yet
  if (!workspace || !metrics) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-900 leading-tight">
                  ScopeSign Client Portal
                </h1>
                <p className="text-xs text-slate-500">Waiting for active orders</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onRefresh}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </button>
              <span className="hidden sm:inline text-xs font-semibold text-slate-600">
                {currentUser?.name}
              </span>
              <button
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 max-w-md w-full text-center shadow-sm space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <Clock className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">No Active Orders Yet</h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Once you submit a project request on the main page and Owner{' '}
              <strong className="text-slate-700">Muhammad Adil</strong> approves it, your project
              progress bar, milestones, and chat will appear right here.
            </p>
            {serviceRequests.length > 0 && (
              <div className="text-left space-y-2 pt-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Your Submitted Requests
                </p>
                {serviceRequests.map((r) => (
                  <div
                    key={r.id}
                    className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">
                        {r.id} • {r.service}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {formatCurrency(r.budget)}
                        {r.ownerNote ? ` — ${r.ownerNote}` : ''}
                      </p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                onClick={onLogout}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
              >
                Submit a Project Request
              </button>
              <button
                onClick={onRefresh}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
              >
                Check Again
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const paidAmount = workspace.milestones
    .filter((m) => m.paymentStatus === 'Paid')
    .reduce((sum, m) => sum + Number(m.amount || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Clean Sticky Client Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-slate-900 leading-tight truncate">
                {workspace.name}
              </h1>
              <p className="text-[11px] text-slate-500 truncate">
                Client Portal • {workspace.clientName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 mr-1">
              <button
                onClick={() => setClientTab('progress')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  clientTab === 'progress'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FolderKanban className="w-3.5 h-3.5" /> Project &amp; Tasks
              </button>
              <button
                onClick={() => setClientTab('profile')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  clientTab === 'profile'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCircle2 className="w-3.5 h-3.5" /> Profile &amp; Orders
              </button>
            </div>

            <button
              onClick={onRefresh}
              title="Refresh latest updates"
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <span className="hidden sm:inline-flex px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
              {currentUser?.name || workspace.clientName}
            </span>
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
            >
              <LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex gap-2 bg-slate-50">
          <button
            onClick={() => setClientTab('progress')}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition ${
              clientTab === 'progress'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            Project &amp; Tasks
          </button>
          <button
            onClick={() => setClientTab('profile')}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition ${
              clientTab === 'profile'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            Profile &amp; Orders ({workspaces.length})
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {clientTab === 'profile' ? (
          /* ================= DEDICATED CLIENT PROFILE & ORDERS PAGE ================= */
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center text-lg font-extrabold shadow-md shadow-emerald-600/20">
                  {workspace.clientName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">{workspace.clientName}</h2>
                  <p className="text-xs text-slate-500">
                    {workspace.clientCompany} • Verified ScopeSign Client
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                  {workspaces.length} Total Order{workspaces.length === 1 ? '' : 's'}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/60">
                <h3 className="text-base font-extrabold text-slate-900">Your Current Orders</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select any order to view its live progress bar, deliverables, and chat with Owner Muhammad Adil.
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                {workspaces.map((w) => {
                  const totalMs = w.milestones.length;
                  const doneMs = w.milestones.filter((m) => m.status === 'Approved').length;
                  const pct = totalMs > 0 ? Math.round((doneMs / totalMs) * 100) : 0;
                  const extraLocked = w.changeRequests
                    .filter((c) => c.status === 'Approved & Locked')
                    .reduce((s, c) => s + Number(c.extraCost || 0), 0);
                  const orderTotal = Number(w.baseBudget || 0) + extraLocked;
                  const isCurrent = w.id === workspace.id;

                  return (
                    <div
                      key={w.id}
                      className={`px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                        isCurrent ? 'bg-emerald-50/30' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {w.id}
                          </span>
                          <p className="text-sm font-bold text-slate-900">{w.name}</p>
                          <StatusBadge status={w.status || 'Active'} />
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-slate-800">
                            <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                            {formatCurrency(orderTotal)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            Target: {w.targetDate}
                          </span>
                          <span className="font-semibold text-emerald-700">{pct}% Complete</span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedWorkspaceId(w.id);
                          setClientTab('progress');
                        }}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition shrink-0"
                      >
                        Track Order &amp; Tasks
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* ================= PROJECT PROGRESS, APPROVALS & CHAT ================= */
          <div className="space-y-6 animate-fade-in">
            {workspace.status === 'Rejected' && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2.5">
                <XCircle className="w-4 h-4 shrink-0" />
                This project has been marked as Rejected by the Owner. Please message the Owner for details.
              </div>
            )}

            {/* Track Your Project Progress & Budget Card */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-sm space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-600">
                    Live Order Tracker • {workspace.id}
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                    Track Your Project Progress
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Agreed Total:{' '}
                    <strong className="text-slate-900 font-mono">
                      {formatCurrency(metrics.totalApprovedBudget)}
                    </strong>{' '}
                    • Paid: <strong className="text-emerald-700 font-mono">{formatCurrency(paidAmount)}</strong>{' '}
                    • Target Launch: <strong className="text-slate-800">{workspace.targetDate}</strong>
                  </p>
                </div>
                <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold font-mono">
                  {metrics.progressPercent}% Complete
                </span>
              </div>

              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(metrics.progressPercent, 3)}%` }}
                />
              </div>

              {workspace.milestones.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                  {workspace.milestones.map((m, i) => (
                    <div
                      key={m.id}
                      className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                        m.status === 'Approved'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : m.status === 'Ready for Review'
                          ? 'bg-amber-50 border-amber-200 text-amber-800'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}
                    >
                      <span className="truncate">
                        {i + 1}. {m.phase}
                      </span>
                      <span className="font-mono text-[10px] shrink-0">
                        {formatCurrency(m.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3 Clear Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Project Progress
                </p>
                <p className="text-3xl font-extrabold font-mono text-slate-900 mt-2">
                  {metrics.progressPercent}%
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {metrics.completedMilestones} of {metrics.totalMilestones} steps approved
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Agreed Budget
                </p>
                <p className="text-3xl font-extrabold font-mono text-slate-900 mt-2">
                  {formatCurrency(metrics.totalApprovedBudget)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Includes {formatCurrency(metrics.lockedScrCost)} in approved extras
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Waiting for You
                </p>
                <p className="text-3xl font-extrabold font-mono text-amber-600 mt-2">
                  {metrics.pendingClientApprovals}
                </p>
                <p className="text-xs text-slate-500 mt-1">Items needing your approval</p>
              </div>
            </div>

            {/* Needs Your Approval */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-100 bg-amber-50/60 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">Needs Your Approval</h2>
                  <p className="text-xs text-slate-600">
                    Review completed milestones or extra-work requests and click Approve.
                  </p>
                </div>
                {metrics.pendingClientApprovals > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                    {metrics.pendingClientApprovals} Pending
                  </span>
                )}
              </div>
              <div className="p-6 space-y-3">
                {metrics.pendingClientApprovals === 0 ? (
                  <div className="text-center py-6 text-slate-500 space-y-1">
                    <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500" />
                    <p className="text-sm font-bold text-slate-700">You're all caught up!</p>
                    <p className="text-xs">No pending deliverables or extra-work requests right now.</p>
                  </div>
                ) : (
                  <>
                    {metrics.pendingScrs.map((scr) => (
                      <div
                        key={scr.id}
                        className="p-4 rounded-xl border border-amber-200 bg-amber-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <span className="text-xs font-bold text-amber-800 uppercase font-mono">
                            Extra Work ({scr.id}) • +{formatCurrency(scr.extraCost)} • +{scr.extraDays} Days
                          </span>
                          <h3 className="text-sm font-bold text-slate-900 mt-1">{scr.title}</h3>
                          <p className="text-xs text-slate-600 mt-0.5">{scr.description}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => setConfirmModal({ type: 'decline_scr', item: scr })}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-rose-200 bg-white text-rose-700 text-xs font-semibold hover:bg-rose-50 transition"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Decline
                          </button>
                          <button
                            onClick={() => setConfirmModal({ type: 'approve_scr', item: scr })}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition"
                          >
                            <Lock className="w-3.5 h-3.5" /> Approve &amp; Lock
                          </button>
                        </div>
                      </div>
                    ))}

                    {metrics.pendingMilestones.map((ms) => (
                      <div
                        key={ms.id}
                        className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <span className="text-xs font-bold text-indigo-700 uppercase font-mono">
                            Completed Step ({ms.id}) • {formatCurrency(ms.amount)}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900 mt-1">{ms.phase}</h3>
                          <a
                            href={ms.deliverableUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline mt-1"
                          >
                            Open {ms.deliverableLabel} <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        <button
                          onClick={() => setConfirmModal({ type: 'approve_milestone', item: ms })}
                          className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition"
                        >
                          <CheckCircle2 className="w-4 h-4" /> Approve Deliverable
                        </button>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* Project Steps Checklist */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-100">
                <h2 className="text-base font-extrabold text-slate-900">Project Steps &amp; Deliverables</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {workspace.milestones.length === 0 ? (
                  <p className="px-6 py-8 text-xs text-slate-400 text-center">
                    Owner Muhammad Adil is setting up your project phases. They will appear here shortly.
                  </p>
                ) : (
                  workspace.milestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-slate-500">
                            {ms.id}
                          </span>
                          <p className="text-sm font-bold text-slate-900">{ms.phase}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span>Due {ms.dueDate}</span>
                          <span className="font-mono font-semibold text-slate-800">
                            {formatCurrency(ms.amount)}
                          </span>
                          <span>
                            Payment: <strong className="text-slate-700">{ms.paymentStatus}</strong>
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
                      <StatusBadge status={ms.status} />
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Direct Client <-> Owner Progress Chat */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Ask About Project Progress
                  </h2>
                  <p className="text-xs text-slate-500">
                    Direct message channel with Owner {workspace.agencyLead}.
                  </p>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {!workspace.messages || workspace.messages.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">
                      No messages yet. Ask a question about your project progress below!
                    </p>
                  ) : (
                    workspace.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-3.5 rounded-2xl text-xs max-w-lg ${
                          msg.senderRole === 'Client'
                            ? 'bg-emerald-600 text-white ml-auto rounded-br-sm'
                            : 'bg-slate-100 text-slate-900 border border-slate-200 rounded-bl-sm'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4 mb-1">
                          <span className="font-bold">
                            {msg.sender} ({msg.senderRole})
                          </span>
                          <span
                            className={`text-[10px] font-mono ${
                              msg.senderRole === 'Client' ? 'text-emerald-100' : 'text-slate-400'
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
                    placeholder="Ask Owner Muhammad Adil about your project progress..."
                    className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                  >
                    <Send className="w-3.5 h-3.5" /> Send
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

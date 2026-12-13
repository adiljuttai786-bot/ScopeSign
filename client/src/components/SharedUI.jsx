import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  Lock,
  Sparkles,
  Check,
  X,
  Building2,
  UserCheck,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export const StatusBadge = ({ status }) => {
  const styles = {
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Approved & Locked': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Ready for Review': 'bg-amber-50 text-amber-700 border-amber-200',
    'Pending Approval': 'bg-amber-50 text-amber-700 border-amber-200',
    'Pending Owner Review': 'bg-amber-50 text-amber-700 border-amber-200',
    Pending: 'bg-slate-100 text-slate-600 border-slate-200',
    'In Progress': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Declined: 'bg-rose-50 text-rose-700 border-rose-200',
    Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const icons = {
    Active: <CheckCircle2 className="w-3.5 h-3.5" />,
    Approved: <CheckCircle2 className="w-3.5 h-3.5" />,
    Paid: <Check className="w-3.5 h-3.5" />,
    'Approved & Locked': <Lock className="w-3.5 h-3.5" />,
    'Ready for Review': <Clock className="w-3.5 h-3.5" />,
    'Pending Approval': <Clock className="w-3.5 h-3.5" />,
    'Pending Owner Review': <Clock className="w-3.5 h-3.5" />,
    Pending: <Clock className="w-3.5 h-3.5" />,
    'In Progress': <Sparkles className="w-3.5 h-3.5" />,
    Declined: <XCircle className="w-3.5 h-3.5" />,
    Rejected: <XCircle className="w-3.5 h-3.5" />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${
        styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {icons[status]}
      {status}
    </span>
  );
};

export const ToastContainer = ({ toasts }) => (
  <div className="fixed bottom-5 right-5 z-[70] space-y-2.5 max-w-sm pointer-events-none">
    {toasts.map((toast) => (
      <div
        key={toast.id}
        className={`animate-fade-in pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2.5 bg-white ${
          toast.type === 'error'
            ? 'border-rose-200 text-rose-800'
            : toast.type === 'info'
            ? 'border-indigo-200 text-indigo-800'
            : 'border-emerald-200 text-emerald-800'
        }`}
      >
        {toast.type === 'error' ? (
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
        ) : (
          <CheckCircle2
            className={`w-4 h-4 shrink-0 ${
              toast.type === 'info' ? 'text-indigo-600' : 'text-emerald-600'
            }`}
          />
        )}
        <span>{toast.message}</span>
      </div>
    ))}
  </div>
);

export const LoginModal = ({
  open,
  onClose,
  loginRole,
  setLoginRole,
  passwordInput,
  setPasswordInput,
  loginError,
  setLoginError,
  onSubmit,
}) => {
  const [showPass, setShowPass] = useState(false);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="animate-fade-in w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 leading-tight">
                ScopeSign Portal Login
              </h3>
              <p className="text-[11px] text-slate-500">
                Select your role and enter access password
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Portal Role
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setLoginRole('agency')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition ${
                  loginRole === 'agency'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/20'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Building2 className="w-4 h-4" /> Owner (Admin)
              </button>
              <button
                type="button"
                onClick={() => setLoginRole('client')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition ${
                  loginRole === 'client'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/20'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <UserCheck className="w-4 h-4" /> Client Portal
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Access Password
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                autoFocus
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setLoginError('');
                }}
                placeholder="Enter password (12345)"
                className="w-full pl-4 pr-10 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {loginError && (
              <p className="mt-2 text-xs font-medium text-rose-600">{loginError}</p>
            )}
            <p className="mt-2 text-[11px] text-slate-400">
              Demo access password:{' '}
              <span className="font-mono font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                12345
              </span>
            </p>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition shadow-sm"
          >
            Sign In to {loginRole === 'agency' ? 'Owner Dashboard' : 'Client Portal'}
          </button>
        </form>
      </div>
    </div>
  );
};

export const AddWorkspaceModal = ({
  open,
  onClose,
  form,
  setForm,
  onSubmit,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="animate-fade-in bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <h3 className="text-base font-bold text-slate-900">Create Client Project Workspace</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Project Name</label>
            <input
              type="text"
              required
              placeholder="e.g., Nexus FinTech Web Platform"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Service Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option>Web App Development</option>
              <option>Mobile App (iOS/Android)</option>
              <option>SaaS &amp; Cloud Platform</option>
              <option>E-Commerce Storefront</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Client Name</label>
              <input
                type="text"
                required
                placeholder="Client full name"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Client Account Email</label>
              <input
                type="text"
                placeholder="client@email.com"
                value={form.clientCompany}
                onChange={(e) => setForm({ ...form, clientCompany: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Base Budget (USD)</label>
              <input
                type="number"
                required
                min="500"
                placeholder="8500"
                value={form.baseBudget}
                onChange={(e) => setForm({ ...form, baseBudget: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Launch</label>
              <input
                type="date"
                required
                value={form.targetDate}
                onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Create Workspace
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const EditWorkspaceModal = ({ open, onClose, form, setForm, onSubmit }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="animate-fade-in bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <h3 className="text-base font-bold text-slate-900">Edit Project Details (Owner Only)</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Project Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Base Budget (USD)</label>
              <input
                type="number"
                required
                min="100"
                value={form.baseBudget}
                onChange={(e) => setForm({ ...form, baseBudget: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Launch</label>
              <input
                type="date"
                required
                value={form.targetDate}
                onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const AddMilestoneModal = ({ open, onClose, form, setForm, onSubmit }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="animate-fade-in bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <h3 className="text-base font-bold text-slate-900">Add Project Milestone</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Phase / Milestone Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Phase 1: UI/UX & Database Architecture"
              value={form.phase}
              onChange={(e) => setForm({ ...form, phase: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Amount (USD)</label>
              <input
                type="number"
                required
                min="100"
                placeholder="2500"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
              <input
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Deliverable Label
            </label>
            <input
              type="text"
              placeholder="e.g., Interactive Figma Prototype & Staging Link"
              value={form.deliverableLabel}
              onChange={(e) => setForm({ ...form, deliverableLabel: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Deliverable Preview URL
            </label>
            <input
              type="url"
              placeholder="https://staging.scopesign.io/deliverable"
              value={form.deliverableUrl}
              onChange={(e) => setForm({ ...form, deliverableUrl: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Save Milestone
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const AddScrModal = ({ open, onClose, form, setForm, onSubmit }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="animate-fade-in bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <h3 className="text-base font-bold text-slate-900">Create Scope-Change Request</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Extra Feature / Change Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g., SMS OTP Verification Module"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Scope Justification &amp; Details
            </label>
            <textarea
              rows="3"
              required
              placeholder="Explain what is outside the original agreement..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Extra Cost (+USD)
              </label>
              <input
                type="number"
                required
                min="50"
                placeholder="1200"
                value={form.extraCost}
                onChange={(e) => setForm({ ...form, extraCost: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Timeline Impact (+Days)
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder="3"
                value={form.extraDays}
                onChange={(e) => setForm({ ...form, extraDays: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Send to Client
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const ConfirmActionModal = ({ confirmModal, onClose, onConfirm }) => {
  if (!confirmModal) return null;
  const { type, item } = confirmModal;
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="animate-fade-in bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <h3 className="text-base font-bold text-slate-900">
            {type === 'approve_milestone' && 'Confirm Deliverable Sign-Off'}
            {type === 'approve_scr' && 'Confirm & Lock Extra Scope'}
            {type === 'decline_scr' && 'Decline Extra-Work Request'}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="font-mono text-xs font-bold text-indigo-600">{item.id}</span>
            <p className="text-sm font-bold text-slate-900">{item.phase || item.title}</p>
            {type === 'approve_scr' && (
              <div className="flex items-center gap-2 pt-1 font-mono text-xs font-bold text-emerald-700">
                <span>+{formatCurrency(item.extraCost)}</span>
                <span>•</span>
                <span>+{item.extraDays} Days Added</span>
              </div>
            )}
            {type === 'approve_milestone' && (
              <p className="font-mono text-xs font-bold text-slate-700 pt-1">
                Milestone Value: {formatCurrency(item.amount)}
              </p>
            )}
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {type === 'approve_milestone' &&
              'By clicking Confirm & Sign Off, this milestone is marked Approved, your project progress advances, and a timestamped verification stamp is saved in the Audit Log.'}
            {type === 'approve_scr' &&
              `Clicking Confirm & Lock permanently authorizes this addition, adds ${formatCurrency(
                item.extraCost
              )} to your agreed project budget, and creates an immutable audit record.`}
            {type === 'decline_scr' &&
              'Declining notifies the Owner not to proceed with this extra work. Your decision is saved in the Audit Log.'}
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className={`px-5 py-2 rounded-xl text-white text-xs font-semibold transition ${
                type === 'decline_scr'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {type === 'decline_scr' ? 'Confirm Decline' : 'Confirm & Lock'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

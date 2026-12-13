import React, { useState } from 'react';
import { X, KeyRound, UserCheck, Eye, EyeOff, ShieldCheck, Loader2 } from 'lucide-react';

const inputCls =
  'w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500';

// Hidden Owner entrance (opened via ?owner=adil, #owner-portal, Ctrl+Shift+O, or double-clicking the footer logo)
export const OwnerLoginModal = ({ open, onClose, onSubmit }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  if (!open) return null;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const err = await onSubmit(password);
    setBusy(false);
    if (err) setError(err);
    else setPassword('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="animate-fade-in w-full max-w-sm bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold leading-tight">Owner Access</h3>
              <p className="text-[11px] text-slate-400">Restricted • Muhammad Adil only</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          <div className="relative">
            <input
              type={show ? 'text' : 'password'}
              required
              autoFocus
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              placeholder="Owner password"
              className="w-full pl-4 pr-10 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {error && <p className="text-xs font-medium text-rose-400">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
            Enter Owner Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};

// Client accounts: Sign In or Create Account (each client has their own password)
export const ClientAuthModal = ({ open, initialMode = 'signin', onClose, onSubmit }) => {
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ name: '', email: '', companyName: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  if (!open) return null;

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (mode === 'register' && form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    const err = await onSubmit(mode, form);
    setBusy(false);
    if (err) setError(err);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="animate-fade-in w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 leading-tight">ScopeSign Client Portal</h3>
              <p className="text-[11px] text-slate-500">Track your orders, approve work, chat with the Owner</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-5">
          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
            {[
              ['signin', 'Sign In'],
              ['register', 'Create Account'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMode(key);
                  setError('');
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition ${
                  mode === key ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="p-6 space-y-3.5">
          {mode === 'register' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input required value={form.name} onChange={set('name')} placeholder="Your name" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Company</label>
                <input value={form.companyName} onChange={set('companyName')} placeholder="Optional" className={inputCls} />
              </div>
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
            <input type="email" required value={form.email} onChange={set('email')} placeholder="you@company.com" className={inputCls} />
            {mode === 'register' && (
              <p className="mt-1 text-[11px] text-slate-400">
                Use the same email you submitted your project request with — your orders link automatically.
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                required
                minLength={6}
                value={form.password}
                onChange={set('password')}
                placeholder={mode === 'register' ? 'At least 6 characters' : 'Your password'}
                className={`${inputCls} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password *</label>
              <input
                type={show ? 'text' : 'password'}
                required
                value={form.confirm}
                onChange={set('confirm')}
                placeholder="Repeat password"
                className={inputCls}
              />
            </div>
          )}

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === 'register' ? 'Create My Account' : 'Sign In to My Portal'}
          </button>
          <p className="text-center text-[11px] text-slate-500">
            {mode === 'register' ? 'Already have an account? ' : "Don't have an account? "}
            <button
              type="button"
              onClick={() => setMode(mode === 'register' ? 'signin' : 'register')}
              className="font-semibold text-emerald-700 hover:underline"
            >
              {mode === 'register' ? 'Sign in' : 'Create one free'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

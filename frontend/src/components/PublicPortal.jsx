import React, { useState } from 'react';
import {
  ShieldCheck,
  KeyRound,
  Sparkles,
  Globe,
  Smartphone,
  Layers,
  ShoppingBag,
  CheckCircle2,
  Clock,
  Lock,
  ArrowRight,
  Search,
  ChevronDown,
  Star,
  Menu,
  X,
  Database,
  MessageSquare,
  FileCheck2,
} from 'lucide-react';
import { formatCurrency, StatusBadge } from './SharedUI';

const SERVICES = [
  {
    title: 'Web App Development',
    icon: Globe,
    price: 'From $5,000',
    defaultBudget: 5000,
    timeline: '3–6 Weeks',
    desc: 'Custom React, Node.js & MongoDB web platforms, portals, and business dashboards.',
    highlights: ['Responsive React UI', 'REST API & MongoDB', 'Role-Based Auth'],
  },
  {
    title: 'Mobile App (iOS/Android)',
    icon: Smartphone,
    price: 'From $7,500',
    defaultBudget: 7500,
    timeline: '4–8 Weeks',
    desc: 'Cross-platform mobile apps engineered for smooth performance and live cloud sync.',
    highlights: ['iOS & Android Build', 'Push Notifications', 'Cloud Backend'],
  },
  {
    title: 'SaaS & Cloud Platform',
    icon: Layers,
    price: 'From $10,000',
    defaultBudget: 10000,
    timeline: '6–10 Weeks',
    desc: 'Multi-tenant software products with analytics, billing workflows, and admin controls.',
    highlights: ['Multi-Tenant RBAC', 'Analytics & Reporting', 'Scalable Cloud API'],
  },
  {
    title: 'E-Commerce Storefront',
    icon: ShoppingBag,
    price: 'From $3,500',
    defaultBudget: 3500,
    timeline: '2–4 Weeks',
    desc: 'Fast, high-converting online stores with inventory sync and order management.',
    highlights: ['Product Catalog & Cart', 'Admin Order Panel', 'SEO & Speed Tuned'],
  },
];

const ADDONS = [
  { label: 'User Auth & Roles', price: 800 },
  { label: 'Admin Analytics Dashboard', price: 1200 },
  { label: 'Payment Integration', price: 1000 },
  { label: 'API & Database Setup', price: 900 },
  { label: 'Custom UI/UX Design Kit', price: 750 },
];

const FAQS = [
  {
    q: 'How does ScopeSign eliminate scope creep and surprise charges?',
    a: 'Every deliverable is mapped into clear milestones up front. Whenever an extra feature is requested mid-project, the Owner logs a formal Scope-Change Request showing exact extra cost and added days—and work only starts after you click Approve & Lock.',
  },
  {
    q: 'How do I track my project after submitting a request?',
    a: 'Right after submitting the form above, your request appears in the Live Project Request Status tracker. Once Owner Muhammad Adil approves it, sign in to the Client Portal to watch your live progress bar, approve milestones, and chat directly.',
  },
  {
    q: 'Can anyone edit an approved scope or deliverable?',
    a: 'No. Once you click Approve & Lock on a milestone or Scope-Change Request, the record is locked with a UTC timestamp and verification signature (#SIG) in the Audit Log.',
  },
  {
    q: 'Can I request multiple projects or track existing orders?',
    a: 'Yes! Inside your Client Portal, open the Profile & Orders tab to view every active project, its budget in dollars, completion percentage, and switch between orders with one click.',
  },
];

export default function PublicPortal({
  serviceRequests,
  selectedService,
  setSelectedService,
  intakeForm,
  setIntakeForm,
  selectedAddons,
  toggleAddon,
  onSubmitIntake,
  onOpenLogin,
  dbConnected,
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [trackerSearch, setTrackerSearch] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const activeServiceObj =
    SERVICES.find((s) => s.title === selectedService) || SERVICES[0];

  const filteredRequests = serviceRequests.filter((r) => {
    const q = trackerSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      r.id.toLowerCase().includes(q) ||
      r.clientName.toLowerCase().includes(q) ||
      r.service.toLowerCase().includes(q) ||
      r.status.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* ================= FULL-WIDTH PROFESSIONAL NAVBAR ================= */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-3 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 group-hover:scale-105 transition">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-slate-900 text-lg tracking-tight leading-none block">
                ScopeSign
              </span>
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">
                Software &amp; App Studio
              </span>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-7 text-xs font-semibold text-slate-600">
            <a href="#services" className="hover:text-indigo-600 transition">
              Services
            </a>
            <a href="#request-form" className="hover:text-indigo-600 transition">
              Request Project
            </a>
            <a href="#track-status" className="hover:text-indigo-600 transition">
              Track Status
            </a>
            <a href="#reviews" className="hover:text-indigo-600 transition">
              Reviews
            </a>
            <a href="#faqs" className="hover:text-indigo-600 transition">
              FAQs
            </a>
            <a href="#terms" className="hover:text-indigo-600 transition">
              Terms &amp; Policy
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => onOpenLogin('client')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
            >
              Client Sign In
            </button>
            <button
              onClick={() => onOpenLogin('client-register')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition"
            >
              <KeyRound className="w-3.5 h-3.5" /> Create Account
            </button>
            <button
              onClick={() => setMobileNavOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-2.5 text-sm font-semibold text-slate-700">
            {[
              ['#services', 'Services'],
              ['#request-form', 'Request Project'],
              ['#track-status', 'Track Status'],
              ['#reviews', 'Reviews'],
              ['#faqs', 'FAQs'],
              ['#terms', 'Terms & Policy'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileNavOpen(false)}
                className="block py-1 hover:text-indigo-600"
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* ================= HERO SECTION ================= */}
      <section className="relative overflow-hidden bg-slate-950 text-white border-b border-slate-800">
        <div className="absolute inset-0 hero-grid opacity-70 pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-600/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              MERN Stack Software Studio • Transparent Client Portal
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
              Build Software With{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-300">
                Zero Scope Creep
              </span>{' '}
              &amp; Full Clarity.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Choose your service, estimate your project in seconds, and submit your
              requirements directly to Owner <strong className="text-white">Muhammad Adil</strong>.
              Track live approval status, sign off milestones, and lock extra scope with
              timestamped proof.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#services"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 transition"
              >
                Start a Project <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#track-status"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-semibold transition"
              >
                Track Request Status
              </a>
            </div>
          </div>

          {/* Interactive-style Visual Portal Preview Card */}
          <div className="lg:col-span-5">
            <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-white tracking-wide">
                    Live Client Portal Preview
                  </span>
                </div>
                <span className="font-mono text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  75% Complete
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Milestone Delivery Bar</span>
                  <span className="font-mono text-indigo-300 font-semibold">3 / 4 Signed Off</span>
                </div>
                <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full w-3/4 bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 rounded-full" />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-slate-800/70 border border-slate-700/70 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-white">Phase 1 &amp; 2 Deliverables</p>
                      <p className="text-[11px] font-mono text-slate-400">Locked • #SIG-A9F201</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-400">Approved</span>
                </div>

                <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Lock className="w-4 h-4 text-indigo-300 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-white">Scope-Change Protection</p>
                      <p className="text-[11px] text-indigo-200/80">Client approves before billing</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-indigo-300 font-semibold">RBAC</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-emerald-400" />
                  {dbConnected ? 'MongoDB Atlas Synced' : 'MERN Stack Backend Ready'}
                </span>
                <span className="font-mono text-slate-500">v1.0 Production</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>1. Select Service &amp; Scope</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>2. Instant Owner Review</span>
          </div>
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>3. Timestamped Approvals</span>
          </div>
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>4. Direct Progress Chat</span>
          </div>
        </div>
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-14 space-y-16 flex-1">
        {/* STEP 1: SELECT SERVICE */}
        <section id="services" className="space-y-6 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                Step 01 — Choose Your Build
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                Software &amp; App Development Services
              </h2>
            </div>
            <p className="text-xs text-slate-500 max-w-sm">
              Click any service package to pre-fill the project estimator and query form below.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SERVICES.map((srv) => {
              const Icon = srv.icon;
              const active = selectedService === srv.title;
              return (
                <button
                  key={srv.title}
                  type="button"
                  onClick={() => {
                    setSelectedService(srv.title);
                    const addonTotal = selectedAddons.reduce((sum, lbl) => {
                      const found = ADDONS.find((a) => a.label === lbl);
                      return sum + (found ? found.price : 0);
                    }, 0);
                    setIntakeForm((prev) => ({
                      ...prev,
                      budget: String(srv.defaultBudget + addonTotal),
                    }));
                  }}
                  className={`text-left p-6 rounded-2xl border transition-all flex flex-col justify-between group ${
                    active
                      ? 'bg-slate-900 text-white border-indigo-500 ring-2 ring-indigo-500/30 shadow-xl -translate-y-0.5'
                      : 'bg-white text-slate-900 border-slate-200 hover:border-indigo-300 hover:shadow-md'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                          active
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                            : 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      {active && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold uppercase">
                          Selected
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-bold">{srv.title}</h3>
                      <p
                        className={`text-xs mt-1.5 leading-relaxed ${
                          active ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {srv.desc}
                      </p>
                    </div>

                    <ul className="space-y-1.5 pt-1">
                      {srv.highlights.map((h) => (
                        <li
                          key={h}
                          className={`text-[11px] flex items-center gap-1.5 ${
                            active ? 'text-slate-200' : 'text-slate-600'
                          }`}
                        >
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              active ? 'text-emerald-400' : 'text-indigo-500'
                            }`}
                          />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`mt-5 pt-4 border-t flex items-center justify-between text-xs font-bold ${
                      active ? 'border-slate-800 text-white' : 'border-slate-100 text-slate-900'
                    }`}
                  >
                    <span className="font-mono">{srv.price}</span>
                    <span className={active ? 'text-indigo-300' : 'text-slate-400 font-medium'}>
                      {srv.timeline}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* STEP 2: SMART PROJECT ESTIMATOR & QUERY FORM */}
        <section id="request-form" className="scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <div className="mb-6">
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                  Step 02 — Project Brief &amp; Queries
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                  Tell Us About Your {selectedService}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Submit your requirements or questions below. Owner Muhammad Adil will review
                  and approve or respond directly.
                </p>
              </div>

              <form onSubmit={onSubmitIntake} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your full name"
                      value={intakeForm.clientName}
                      onChange={(e) =>
                        setIntakeForm({ ...intakeForm, clientName: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@company.com"
                      value={intakeForm.clientEmail}
                      onChange={(e) =>
                        setIntakeForm({ ...intakeForm, clientEmail: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Company / Organization (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Apex Technologies"
                      value={intakeForm.clientCompany || ''}
                      onChange={(e) =>
                        setIntakeForm({ ...intakeForm, clientCompany: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Target Budget (USD) *
                    </label>
                    <input
                      type="number"
                      required
                      min="500"
                      value={intakeForm.budget}
                      onChange={(e) => setIntakeForm({ ...intakeForm, budget: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Optional Feature Add-Ons (automatically updates estimate)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ADDONS.map((addon) => {
                      const active = selectedAddons.includes(addon.label);
                      return (
                        <button
                          key={addon.label}
                          type="button"
                          onClick={() => toggleAddon(addon.label, addon.price)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                            active
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {addon.label}{' '}
                          <span className="font-mono opacity-85">(+${addon.price})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Project Details &amp; Queries *
                  </label>
                  <textarea
                    rows="4"
                    required
                    placeholder="Describe your goals, key pages/features, target deadline, or any questions for the Owner..."
                    value={intakeForm.details}
                    onChange={(e) => setIntakeForm({ ...intakeForm, details: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-indigo-600/20 transition"
                >
                  Submit Project Request <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Live Estimate Summary Card */}
            <div className="lg:col-span-4 bg-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-800 space-y-5 lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h3 className="text-sm font-bold text-white">Live Project Estimate</h3>
                <span className="font-mono text-[11px] text-indigo-300 bg-indigo-500/15 px-2.5 py-0.5 rounded-full">
                  {activeServiceObj.timeline}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Selected Service</span>
                  <span className="font-semibold text-white text-right">{selectedService}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Base Package</span>
                  <span className="font-mono text-slate-200">
                    {formatCurrency(activeServiceObj.defaultBudget)}
                  </span>
                </div>

                {selectedAddons.length > 0 && (
                  <div className="pt-2 border-t border-slate-800 space-y-2">
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                      Selected Add-Ons
                    </p>
                    {selectedAddons.map((lbl) => {
                      const item = ADDONS.find((a) => a.label === lbl);
                      return (
                        <div key={lbl} className="flex items-center justify-between text-slate-300">
                          <span>+ {lbl}</span>
                          <span className="font-mono text-emerald-400">
                            {formatCurrency(item?.price || 0)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-baseline justify-between">
                <span className="text-xs font-semibold text-slate-300">Estimated Total</span>
                <span className="text-3xl font-extrabold font-mono text-emerald-400">
                  {formatCurrency(intakeForm.budget)}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-slate-300 leading-relaxed">
                No upfront charge. Once you submit, Owner <strong className="text-white">Muhammad Adil</strong> reviews your brief and updates the status tracker below.
              </div>
            </div>
          </div>
        </section>

        {/* STEP 3: LIVE PROJECT REQUEST STATUS TRACKER */}
        <section
          id="track-status"
          className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm scroll-mt-24"
        >
          <div className="px-6 sm:px-8 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/60">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                Step 03 — Live Tracker
              </span>
              <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
                Live Project Request Status
              </h2>
              <p className="text-xs text-slate-500">
                Watch your request transition from Pending Review to Approved or Rejected.
              </p>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={trackerSearch}
                onChange={(e) => setTrackerSearch(e.target.value)}
                placeholder="Search ID or client name..."
                className="pl-9 pr-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs w-full sm:w-60 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredRequests.length === 0 ? (
              <div className="py-12 px-6 text-center space-y-2">
                <Clock className="w-9 h-9 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-700">No project requests submitted yet</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Submit the form above and your request appears here instantly. Create a free
                  client account with the same email to track its approval anytime.
                </p>
              </div>
            ) : (
              filteredRequests.map((req) => (
                <div
                  key={req.id}
                  className="px-6 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {req.id}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {req.clientName} — {req.service}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-600">
                        {formatCurrency(req.budget)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{req.details}</p>
                    {req.addons && req.addons.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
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
                    {req.ownerNote && (
                      <p className="text-xs text-indigo-700 bg-indigo-50/60 border border-indigo-100 inline-block px-2.5 py-1 rounded-lg mt-1">
                        <strong>Owner Response:</strong> {req.ownerNote}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <StatusBadge status={req.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* CLIENT FEEDBACK & REVIEWS */}
        <section id="reviews" className="space-y-6 scroll-mt-24">
          <div className="text-center max-w-xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Client Testimonials
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Trusted by Founders &amp; Businesses
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                name: 'Sarah Jenkins',
                role: 'Founder, Nexus Financial',
                initials: 'SJ',
                project: 'FinTech Web Platform',
                quote:
                  'ScopeSign made our FinTech platform launch completely stress-free. Every milestone, deliverable link, and scope adjustment was transparent and locked on time.',
              },
              {
                name: 'David Chen',
                role: 'Operations Lead, Apex Logistics',
                initials: 'DC',
                project: 'Mobile & Dispatch Portal',
                quote:
                  'No more messy WhatsApp threads or surprise invoices. We tracked every phase in the Client Portal and approved deliverables in one click.',
              },
              {
                name: 'Elena Rostova',
                role: 'CEO, Verve Commerce',
                initials: 'ER',
                project: 'E-Commerce Storefront',
                quote:
                  'Outstanding engineering quality and crystal-clear communication. Highly recommend Muhammad Adil and the ScopeSign workflow for serious web projects.',
              },
            ].map((rev) => (
              <div
                key={rev.name}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {rev.project}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">"{rev.quote}"</p>
                </div>
                <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                  <div className="w-9 h-9 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                    {rev.initials}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{rev.name}</p>
                    <p className="text-[11px] text-slate-500">{rev.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* INTERACTIVE ACCORDION FAQs */}
        <section
          id="faqs"
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm scroll-mt-24 space-y-5"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Questions Answered
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition"
                  >
                    <span className="text-sm font-bold text-slate-900">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-indigo-600' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs text-slate-600 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* TERMS & POLICY */}
        <section
          id="terms"
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm scroll-mt-24 space-y-5"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Governance &amp; Trust
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">Terms &amp; Policy</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <p className="font-bold text-slate-900">1. Immutable Sign-Offs</p>
              <p className="text-slate-600 leading-relaxed">
                All approved milestones and Scope-Change Requests are locked with a UTC timestamp
                and verification hash to provide an indisputable single source of truth.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <p className="font-bold text-slate-900">2. Transparent Pricing</p>
              <p className="text-slate-600 leading-relaxed">
                Base budgets remain fixed for agreed milestones. Any out-of-scope additions update
                the total budget only after explicit client confirmation.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <p className="font-bold text-slate-900">3. Strict Confidentiality</p>
              <p className="text-slate-600 leading-relaxed">
                All submitted project briefs, business logic, and deliverables are strictly
                confidential and isolated per client workspace.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* ================= PROFESSIONAL BLACK FOOTER ================= */}
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 items-center text-xs">
          <div className="flex items-center gap-3">
            <div
              onDoubleClick={() => onOpenLogin('agency')}
              className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 select-none"
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-white text-base tracking-tight">ScopeSign</p>
              <p className="text-slate-400">Software &amp; App Development Client Portal</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center md:justify-center gap-5 text-slate-400 font-medium">
            <a href="#services" className="hover:text-white transition">
              Services
            </a>
            <a href="#request-form" className="hover:text-white transition">
              Request Project
            </a>
            <a href="#track-status" className="hover:text-white transition">
              Track Status
            </a>
            <a href="#faqs" className="hover:text-white transition">
              FAQs
            </a>
            <a href="#terms" className="hover:text-white transition">
              Terms &amp; Policy
            </a>
          </div>

          <div className="md:text-right space-y-1">
            <p className="text-white font-bold text-sm">Owner: Muhammad Adil</p>
            <p className="text-slate-400">Full-Stack MERN Studio • ScopeSign</p>
            <p className="text-slate-500 text-[11px]">© 2026 ScopeSign. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

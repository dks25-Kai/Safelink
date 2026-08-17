import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Shield, ShieldCheck, ShieldAlert, ShieldX, Search, Activity, Globe, Lock,
  Server, FileText, Download, Share2, Printer, Users, BarChart3, AlertTriangle,
  CheckCircle2, XCircle, Clock, Wifi, Database, Eye, Cookie, ExternalLink,
  ChevronRight, Menu, X, Home, LayoutDashboard, Radar, Fingerprint, MapPin,
  Calendar, TrendingUp, TrendingDown, Zap, Bug, Network, Cpu, HardDrive,
  Bell, LogIn, RefreshCw, Info, Play, ArrowRight, Copy, ChevronDown, Gauge,
  KeyRound, ScanLine, History, SlidersHorizontal, Link2, Check, Crown, Rocket,
  Building2, Mail, Phone, MessageSquare, Send, BookOpen, Code2, Webhook,
  LifeBuoy, Briefcase, Newspaper, ScrollText, Flag, Lightbulb, Layers,
  HelpCircle, Terminal, GitBranch, Bookmark
} from "lucide-react";
import {
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

/* ------------------------------------------------------------------ */
/* Design tokens                                                       */
/* ------------------------------------------------------------------ */
const C = {
  bg: "#0B1020",
  bgElevated: "#0F1629",
  panel: "rgba(15,22,41,0.55)",
  panelBorder: "rgba(0,229,255,0.14)",
  primary: "#00E5FF",
  secondary: "#3B82F6",
  success: "#00C853",
  warning: "#FFC107",
  danger: "#FF1744",
  text: "#E7F1FF",
  textMuted: "#7E8FB0",
};

/* ------------------------------------------------------------------ */
/* Mock data                                                           */
/* ------------------------------------------------------------------ */
const WEEKLY_TREND = [
  { day: "Mon", scans: 412, threats: 38 },
  { day: "Tue", scans: 528, threats: 51 },
  { day: "Wed", scans: 601, threats: 44 },
  { day: "Thu", scans: 489, threats: 62 },
  { day: "Fri", scans: 712, threats: 58 },
  { day: "Sat", scans: 345, threats: 21 },
  { day: "Sun", scans: 298, threats: 17 },
];

const RISK_DISTRIBUTION = [
  { name: "Safe", value: 68, color: C.success },
  { name: "Suspicious", value: 17, color: C.warning },
  { name: "Phishing", value: 9, color: "#FF6B35" },
  { name: "Malware", value: 6, color: C.danger },
];

const RECENT_ACTIVITY = [
  { url: "accounts-secure-verify.net", status: "Phishing", time: "2 min ago", risk: 92 },
  { url: "github.com/anthropic", status: "Safe", time: "14 min ago", risk: 3 },
  { url: "free-gift-cards-now.ru", status: "Malware", time: "28 min ago", risk: 97 },
  { url: "docs.google.com", status: "Safe", time: "41 min ago", risk: 2 },
  { url: "login-appleid-support.com", status: "Phishing", time: "1 hr ago", risk: 88 },
  { url: "wetransfer-file-download.xyz", status: "Suspicious", time: "2 hr ago", risk: 54 },
];

const SEARCH_HISTORY = [
  { url: "https://stripe.com/pricing", date: "Aug 6, 2026", risk: 4, status: "Safe" },
  { url: "http://paypa1-secure-login.com", date: "Aug 6, 2026", risk: 95, status: "Phishing" },
  { url: "https://notion.so/workspace", date: "Aug 5, 2026", risk: 6, status: "Safe" },
  { url: "http://update-flash-player.info", date: "Aug 5, 2026", risk: 89, status: "Malware" },
  { url: "https://vercel.com", date: "Aug 4, 2026", risk: 2, status: "Safe" },
];

const ADMIN_USERS = [
  { name: "Elena Marsh", email: "elena@corexis.io", role: "Admin", scans: 1204, status: "Active" },
  { name: "Devon Okafor", email: "devon@corexis.io", role: "Analyst", scans: 892, status: "Active" },
  { name: "Priya Nair", email: "priya@corexis.io", role: "Analyst", scans: 431, status: "Active" },
  { name: "Marcus Lee", email: "marcus@corexis.io", role: "Viewer", scans: 76, status: "Suspended" },
];

const API_USAGE = [
  { month: "Mar", calls: 42000 }, { month: "Apr", calls: 51000 },
  { month: "May", calls: 58900 }, { month: "Jun", calls: 63200 },
  { month: "Jul", calls: 71400 }, { month: "Aug", calls: 39800 },
];

const THREAT_CATEGORIES = [
  { name: "Phishing", count: 1284 }, { name: "Malware", count: 743 },
  { name: "Scam", count: 612 }, { name: "Redirect abuse", count: 401 },
  { name: "Spam", count: 298 },
];

const SECURITY_LOGS = [
  { event: "Blacklist sync completed", level: "info", time: "09:41:02" },
  { event: "Elevated scan volume detected — region EU-West", level: "warn", time: "09:22:47" },
  { event: "New threat signature deployed (v4.18.2)", level: "info", time: "08:57:13" },
  { event: "Failed admin login attempt blocked", level: "danger", time: "08:12:39" },
  { event: "SSL certificate rotation completed", level: "info", time: "06:03:55" },
];

const SYSTEM_HEALTH = [
  { name: "Scanning Engine", status: "Operational", load: 42 },
  { name: "AI Inference Cluster", status: "Operational", load: 67 },
  { name: "Threat Intel Feed", status: "Operational", load: 28 },
  { name: "Report Generator", status: "Degraded", load: 88 },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
function hashSeed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) >>> 0;
    return (s % 10000) / 10000;
  };
}
function extractDomain(url) {
  try {
    let u = url.trim();
    if (!/^https?:\/\//i.test(u)) u = "https://" + u;
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return url.trim().replace(/^https?:\/\//i, "").split("/")[0] || "example.com";
  }
}
const COUNTRIES = ["United States", "Germany", "Netherlands", "Singapore", "Ireland", "Japan", "Romania", "Russia"];
const SUSPICIOUS_TLDS = [".ru", ".xyz", ".top", ".info", ".click", ".click", ".gq"];

function generateScanResult(rawUrl) {
  const domain = extractDomain(rawUrl);
  const seed = hashSeed(domain);
  const rnd = seededRandom(seed || 1);
  const isSuspiciousTld = SUSPICIOUS_TLDS.some((t) => domain.endsWith(t));
  const isKnownSafe = /google|github|microsoft|apple|anthropic|stripe|vercel|notion|cloudflare|wikipedia/i.test(domain);

  let base = rnd() * 100;
  if (isKnownSafe) base = rnd() * 8;
  if (isSuspiciousTld) base = 55 + rnd() * 40;

  const risk = Math.round(Math.min(99, Math.max(1, base)));
  let status, level;
  if (risk < 25) { status = "Safe"; level = "Low"; }
  else if (risk < 55) { status = "Suspicious"; level = "Medium"; }
  else if (risk < 80) { status = "Phishing Risk"; level = "High"; }
  else { status = "Malicious"; level = "Critical"; }

  const https = risk < 70 ? rnd() > 0.15 : rnd() > 0.6;
  const confidence = Math.round(82 + rnd() * 17);

  return {
    url: rawUrl,
    domain,
    risk,
    status,
    level,
    confidence,
    https,
    ssl: https ? (rnd() > 0.3 ? "Valid, EV Certificate" : "Valid, DV Certificate") : "Not Present",
    malware: risk > 75 ? "Detected" : "Not Detected",
    phishing: risk > 50 && risk <= 90 ? "Detected" : risk > 90 ? "Detected" : "Not Detected",
    domainRep: risk < 25 ? "Excellent" : risk < 55 ? "Neutral" : risk < 80 ? "Poor" : "Very Poor",
    blacklist: risk > 60 ? `Listed on ${Math.ceil(rnd() * 4)} blacklists` : "Not Listed",
    redirects: Math.floor(rnd() * (risk > 55 ? 6 : 2)),
    domainAge: risk > 55 ? `${Math.ceil(rnd() * 11)} months` : `${Math.ceil(3 + rnd() * 14)} years`,
    country: COUNTRIES[Math.floor(rnd() * COUNTRIES.length)],
    ipRep: risk < 25 ? "Trusted" : risk < 55 ? "Neutral" : "Flagged",
    ip: `${Math.floor(20 + rnd() * 200)}.${Math.floor(rnd() * 255)}.${Math.floor(rnd() * 255)}.${Math.floor(rnd() * 255)}`,
    registrar: ["NameCheap Inc.", "GoDaddy.com LLC", "Cloudflare, Inc.", "Google Domains"][Math.floor(rnd() * 4)],
    nameservers: [`ns1.${domain}`, `ns2.${domain}`],
    server: ["nginx/1.25.3", "cloudflare", "Apache/2.4.58", "LiteSpeed"][Math.floor(rnd() * 4)],
    loginForm: rnd() > (risk > 50 ? 0.4 : 0.85),
    downloads: rnd() > (risk > 50 ? 0.55 : 0.9),
    trackers: Math.floor(rnd() * (risk > 50 ? 14 : 6)),
    cookies: Math.floor(2 + rnd() * (risk > 50 ? 22 : 9)),
    aiExplanation: risk > 80
      ? `This domain shares structural and hosting fingerprints with known credential-harvesting campaigns. The scan flagged a mismatched brand keyword pattern, a recently registered certificate, and a redirect chain terminating on a cloned login page.`
      : risk > 50
      ? `Several weak signals were present — a newer domain, minimal server hardening headers, and an unusually short SSL validity window. No confirmed malicious payloads were found, but caution is advised.`
      : `No meaningful threat indicators were found. The domain has an established history, a clean reputation across threat feeds, and standard security headers configured correctly.`,
    reputationTimeline: Array.from({ length: 6 }).map((_, i) => ({
      m: i, score: Math.max(2, Math.min(98, risk + (rnd() - 0.5) * 30 * (1 - i / 8))),
    })),
    scannedAt: new Date().toLocaleString(),
  };
}

/* ------------------------------------------------------------------ */
/* Ambient background                                                  */
/* ------------------------------------------------------------------ */
function AmbientBackground() {
  const particles = useMemo(
    () =>
      Array.from({ length: 26 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 1 + Math.random() * 2.5,
        dur: 14 + Math.random() * 18,
        delay: -Math.random() * 20,
        drift: (Math.random() - 0.5) * 60,
      })),
    []
  );
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden" style={{ background: C.bg }}>
      <div className="absolute inset-0 sl-grid" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 20% 0%, rgba(0,229,255,0.10), transparent 60%), radial-gradient(ellipse 55% 45% at 85% 100%, rgba(59,130,246,0.12), transparent 60%)",
        }}
      />
      {particles.map((p) => (
        <span
          key={p.id}
          className="sl-particle"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.delay}s`,
            "--drift": `${p.drift}px`,
          }}
        />
      ))}
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 0%, rgba(11,16,32,0.4) 70%, #0B1020 100%)" }} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared UI atoms                                                     */
/* ------------------------------------------------------------------ */
function Glass({ children, className = "", glow = false, style = {} }) {
  return (
    <div
      className={`sl-glass ${glow ? "sl-glass-glow" : ""} ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

function Pill({ children, tone = "primary" }) {
  const map = {
    primary: { c: C.primary, bg: "rgba(0,229,255,0.10)" },
    success: { c: C.success, bg: "rgba(0,200,83,0.12)" },
    warning: { c: C.warning, bg: "rgba(255,193,7,0.12)" },
    danger: { c: C.danger, bg: "rgba(255,23,68,0.12)" },
    muted: { c: C.textMuted, bg: "rgba(126,143,176,0.10)" },
  }[tone];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium tracking-wide"
      style={{ color: map.c, background: map.bg, border: `1px solid ${map.c}33` }}
    >
      {children}
    </span>
  );
}

function StatTile({ icon: Icon, label, value, tone = "primary", sub }) {
  const color = { primary: C.primary, success: C.success, warning: C.warning, danger: C.danger, secondary: C.secondary }[tone];
  return (
    <Glass className="p-5 flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest" style={{ color: C.textMuted }}>{label}</span>
        <div className="w-9 h-9 rounded-lg grid place-items-center" style={{ background: `${color}1A`, border: `1px solid ${color}40` }}>
          <Icon size={16} style={{ color }} />
        </div>
      </div>
      <div>
        <div className="font-mono text-3xl font-semibold" style={{ color: C.text }}>{value}</div>
        {sub && <div className="text-xs mt-1" style={{ color: C.textMuted }}>{sub}</div>}
      </div>
    </Glass>
  );
}

function NavLink({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className="relative px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap"
      style={{ color: active ? C.primary : C.textMuted }}
    >
      {label}
      {active && (
        <span
          className="absolute left-3 right-3 -bottom-[1px] h-[2px] rounded-full"
          style={{ background: `linear-gradient(90deg, ${C.primary}, ${C.secondary})`, boxShadow: `0 0 8px ${C.primary}` }}
        />
      )}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Nav Bar                                                             */
/* ------------------------------------------------------------------ */
const PRIMARY_NAV = [
  { id: "home", label: "Home" },
  { id: "home", label: "URL Scanner" },
  { id: "dashboard", label: "Dashboard" },
  { id: "intel", label: "Threat Intelligence" },
  { id: "reports", label: "Reports" },
  { id: "api", label: "API" },
  { id: "docs", label: "Documentation" },
  { id: "pricing", label: "Pricing" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

function NavBar({ page, setPage }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40">
      <div className="sl-glass !rounded-none border-x-0 border-t-0 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
          <button onClick={() => setPage("home")} className="flex items-center gap-2.5 shrink-0">
            <div className="relative w-9 h-9 grid place-items-center">
              <Shield size={26} style={{ color: C.primary, filter: `drop-shadow(0 0 6px ${C.primary}99)` }} strokeWidth={2.2} />
              <ScanLine size={13} className="absolute" style={{ color: C.bg }} />
            </div>
            <span className="font-semibold text-lg tracking-tight" style={{ color: C.text, fontFamily: "Poppins, sans-serif" }}>
              Safe<span style={{ color: C.primary }}>Link</span>
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-0.5">
            {PRIMARY_NAV.map((n, i) => (
              <NavLink key={i} label={n.label} active={page === n.id} onClick={() => setPage(n.id)} />
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <button
              onClick={() => setPage("admin")}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{ color: C.textMuted, border: `1px solid ${C.panelBorder}` }}
              onMouseEnter={(e) => (e.currentTarget.style.color = C.text)}
              onMouseLeave={(e) => (e.currentTarget.style.color = C.textMuted)}
            >
              Admin Panel
            </button>
            <button
              onClick={() => setPage("home")}
              className="sl-btn-primary px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5"
            >
              <Search size={15} /> Analyze URL
            </button>
          </div>

          <button className="lg:hidden text-white" onClick={() => setOpen((o) => !o)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden sl-glass !rounded-none border-t-0 px-4 py-4">
          <div className="flex flex-col gap-1">
            {PRIMARY_NAV.map((n, i) => (
              <button
                key={i}
                onClick={() => { setPage(n.id); setOpen(false); }}
                className="text-left px-3 py-2.5 rounded-lg text-sm"
                style={{ color: C.textMuted }}
              >
                {n.label}
              </button>
            ))}
            <button
              onClick={() => { setPage("admin"); setOpen(false); }}
              className="text-left px-3 py-2.5 rounded-lg text-sm mt-1"
              style={{ color: C.primary, borderTop: `1px solid ${C.panelBorder}` }}
            >
              Admin Panel
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Hero Shield illustration                                            */
/* ------------------------------------------------------------------ */
function ShieldHero({ scanning }) {
  return (
    <div className="relative w-56 h-64 md:w-64 md:h-72 mx-auto">
      <div className="absolute inset-0 grid place-items-center">
        <div className="sl-ring" style={{ width: "100%", height: "100%", animationDuration: "10s" }} />
        <div className="sl-ring" style={{ width: "78%", height: "78%", animationDuration: "16s", animationDirection: "reverse", opacity: 0.5 }} />
      </div>
      <svg viewBox="0 0 200 220" className="relative w-full h-full" style={{ filter: `drop-shadow(0 0 22px ${C.primary}55)` }}>
        <defs>
          <linearGradient id="shieldGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#122036" />
            <stop offset="100%" stopColor="#0B1020" />
          </linearGradient>
          <linearGradient id="shieldStroke" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={C.primary} />
            <stop offset="100%" stopColor={C.secondary} />
          </linearGradient>
          <clipPath id="shieldClip">
            <path d="M100 8 L182 40 V104 C182 156 148 194 100 212 C52 194 18 156 18 104 V40 Z" />
          </clipPath>
        </defs>
        <path d="M100 8 L182 40 V104 C182 156 148 194 100 212 C52 194 18 156 18 104 V40 Z" fill="url(#shieldGrad)" stroke="url(#shieldStroke)" strokeWidth="2" />
        <g clipPath="url(#shieldClip)" opacity="0.5">
          {[...Array(7)].map((_, i) => (
            <line key={i} x1="0" y1={i * 32} x2="200" y2={i * 32} stroke={C.primary} strokeWidth="0.4" />
          ))}
        </g>
        {scanning && (
          <g clipPath="url(#shieldClip)">
            <rect x="0" y="0" width="200" height="14" fill={C.primary} opacity="0.35" className="sl-scanbar" />
          </g>
        )}
        {!scanning ? (
          <path d="M76 108 L94 128 L128 86" fill="none" stroke={C.primary} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${C.primary})` }} />
        ) : (
          <g style={{ transformOrigin: "100px 108px" }} className="sl-spin-slow">
            <circle cx="100" cy="108" r="22" fill="none" stroke={C.primary} strokeWidth="3" strokeDasharray="10 8" />
          </g>
        )}
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* URL Scanner input + scanning sequence                               */
/* ------------------------------------------------------------------ */
const SCAN_STEPS = [
  "Resolving domain & DNS records…",
  "Checking SSL certificate chain…",
  "Cross-referencing threat intelligence feeds…",
  "Running AI phishing classifier…",
  "Scoring domain reputation…",
];

function ScannerInput({ onResult, onScanStart, onScanEnd, compact = false }) {
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState(0);
  const timerRef = useRef(null);

  const startScan = useCallback(() => {
    const value = url.trim() || "https://example.com";
    setScanning(true);
    onScanStart && onScanStart();
    setProgress(0);
    setStep(0);
    let p = 0;
    timerRef.current = setInterval(() => {
      p += 4 + Math.random() * 9;
      if (p >= 100) {
        p = 100;
        clearInterval(timerRef.current);
        setProgress(100);
        setTimeout(() => {
          setScanning(false);
          onScanEnd && onScanEnd();
          onResult(generateScanResult(value));
        }, 350);
      } else {
        setProgress(p);
        setStep(Math.min(SCAN_STEPS.length - 1, Math.floor((p / 100) * SCAN_STEPS.length)));
      }
    }, 220);
  }, [url, onResult]);

  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <Glass glow className={`w-full ${compact ? "p-4" : "p-5 md:p-6"}`}>
      {!scanning ? (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center gap-3 px-4 py-3.5 rounded-xl" style={{ background: "rgba(0,0,0,0.25)", border: `1px solid ${C.panelBorder}` }}>
            <Link2 size={18} style={{ color: C.primary }} />
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && startScan()}
              placeholder="Paste a URL here (https://example.com)"
              className="bg-transparent outline-none flex-1 text-sm md:text-base font-mono"
              style={{ color: C.text }}
            />
          </div>
          <button onClick={startScan} className="sl-btn-primary px-6 py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 shrink-0">
            <Radar size={18} /> Analyze URL
          </button>
        </div>
      ) : (
        <div className="py-2">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium flex items-center gap-2" style={{ color: C.primary }}>
              <ScanLine size={16} className="sl-pulse" /> {SCAN_STEPS[step]}
            </span>
            <span className="font-mono text-sm" style={{ color: C.textMuted }}>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${C.secondary}, ${C.primary})`, boxShadow: `0 0 12px ${C.primary}` }}
            />
          </div>
        </div>
      )}
    </Glass>
  );
}

/* ------------------------------------------------------------------ */
/* Landing page                                                        */
/* ------------------------------------------------------------------ */
function Landing({ onResult, scanning, setScanning }) {
  return (
    <div>
      <section className="max-w-5xl mx-auto px-4 md:px-8 pt-16 md:pt-24 pb-14 text-center">
        <ShieldHero scanning={scanning} />
        <div className="mt-8 mb-3">
          <Pill tone="primary"><Zap size={12} /> Real-time AI threat detection</Pill>
        </div>
        <h1 className="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.05]" style={{ color: C.text, fontFamily: "Poppins, sans-serif" }}>
          Check Any Link<br />
          <span style={{ background: `linear-gradient(90deg, ${C.primary}, ${C.secondary})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Before You Click
          </span>
        </h1>
        <p className="mt-5 text-base md:text-lg max-w-2xl mx-auto" style={{ color: C.textMuted }}>
          AI-powered URL scanning that detects phishing, malware, fake websites, suspicious redirects, and other cyber threats in real time.
        </p>

        <div className="mt-9 max-w-2xl mx-auto">
          <ScannerInput
            onResult={onResult}
            onScanStart={() => setScanning(true)}
            onScanEnd={() => setScanning(false)}
          />
        </div>

        <div className="mt-6 flex items-center justify-center gap-4 flex-wrap">
          <button
            onClick={() => onResult(generateScanResult("https://example.com"))}
            className="px-6 py-3 rounded-xl font-semibold flex items-center gap-2"
            style={{ color: C.text, border: `1px solid ${C.panelBorder}`, background: "rgba(255,255,255,0.02)" }}
          >
            <Play size={15} /> View Demo
          </button>
        </div>

        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: ShieldAlert, label: "Phishing Detection" },
            { icon: Bug, label: "Malware Scanning" },
            { icon: Network, label: "Redirect Tracing" },
            { icon: Fingerprint, label: "Domain Reputation" },
          ].map((f, i) => (
            <Glass key={i} className="p-4 flex flex-col items-center gap-2">
              <f.icon size={20} style={{ color: C.primary }} />
              <span className="text-xs text-center" style={{ color: C.textMuted }}>{f.label}</span>
            </Glass>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 md:px-8 py-10">
        <Glass className="p-6 md:p-10 grid md:grid-cols-3 gap-6">
          {[
            { n: "38M+", l: "URLs analyzed" },
            { n: "99.2%", l: "Detection accuracy" },
            { n: "180ms", l: "Avg. scan latency" },
          ].map((s, i) => (
            <div key={i} className="text-center md:text-left">
              <div className="font-mono text-3xl md:text-4xl font-semibold" style={{ color: C.primary }}>{s.n}</div>
              <div className="text-sm mt-1" style={{ color: C.textMuted }}>{s.l}</div>
            </div>
          ))}
        </Glass>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Risk Meter                                                          */
/* ------------------------------------------------------------------ */
function RiskMeter({ score, level }) {
  const [animated, setAnimated] = useState(0);
  useEffect(() => {
    setAnimated(0);
    const t = setTimeout(() => setAnimated(score), 100);
    return () => clearTimeout(t);
  }, [score]);
  const R = 80;
  const C_ = 2 * Math.PI * R;
  const color = score < 25 ? C.success : score < 55 ? C.warning : score < 80 ? "#FF6B35" : C.danger;
  const offset = C_ * (1 - animated / 100);

  return (
    <div className="relative w-52 h-52 mx-auto shrink-0">
      <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
        <circle cx="100" cy="100" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="14" />
        <circle
          cx="100" cy="100" r={R} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round"
          strokeDasharray={C_} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(.4,0,.2,1), stroke 0.4s", filter: `drop-shadow(0 0 8px ${color}99)` }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center flex-col">
        <div className="text-center">
          <div className="font-mono text-4xl font-bold" style={{ color: C.text }}>{Math.round(animated)}</div>
          <div className="text-[11px] uppercase tracking-widest mt-1" style={{ color: C.textMuted }}>Risk Score</div>
          <div className="mt-1.5"><Pill tone={score < 25 ? "success" : score < 55 ? "warning" : "danger"}>{level} Risk</Pill></div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Analysis Result page                                                */
/* ------------------------------------------------------------------ */
function StatusIcon({ status }) {
  if (status === "Safe") return <ShieldCheck size={30} style={{ color: C.success }} />;
  if (status === "Suspicious") return <ShieldAlert size={30} style={{ color: C.warning }} />;
  return <ShieldX size={30} style={{ color: C.danger }} />;
}

function MiniStat({ icon: Icon, label, value, tone }) {
  const color = { good: C.success, bad: C.danger, neutral: C.textMuted, warn: C.warning }[tone] || C.text;
  return (
    <div className="flex items-center justify-between py-3 px-1" style={{ borderBottom: `1px solid rgba(255,255,255,0.05)` }}>
      <span className="flex items-center gap-2.5 text-sm" style={{ color: C.textMuted }}>
        <Icon size={15} style={{ color: C.primary }} /> {label}
      </span>
      <span className="text-sm font-medium font-mono" style={{ color }}>{value}</span>
    </div>
  );
}

function AnalysisResult({ data, onRescan }) {
  if (!data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <Glass className="p-10">
          <Search size={32} className="mx-auto mb-4" style={{ color: C.textMuted }} />
          <p style={{ color: C.textMuted }}>No scan yet — analyze a URL from the home page to see results here.</p>
        </Glass>
      </div>
    );
  }
  const toneOf = (v, positiveWord) => (v === positiveWord || v === "Not Detected" || v === "Not Listed" ? "good" : "bad");

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 md:py-14">
      <div className="flex items-center gap-2 text-sm mb-6" style={{ color: C.textMuted }}>
        <button onClick={onRescan} className="flex items-center gap-1.5 hover:underline">
          <RefreshCw size={13} /> Scan another URL
        </button>
      </div>

      {/* Overview card */}
      <Glass glow className="p-6 md:p-8 mb-8">
        <div className="flex flex-col md:flex-row gap-8 items-center">
          <RiskMeter score={data.risk} level={data.level} />
          <div className="flex-1 w-full">
            <div className="flex items-center gap-3 flex-wrap">
              <StatusIcon status={data.status === "Safe" ? "Safe" : data.status === "Suspicious" ? "Suspicious" : "Danger"} />
              <div>
                <div className="text-2xl font-semibold" style={{ color: C.text, fontFamily: "Poppins, sans-serif" }}>{data.status}</div>
                <div className="text-sm font-mono" style={{ color: C.textMuted }}>{data.domain}</div>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <Pill tone="primary"><Gauge size={12} /> {data.confidence}% AI confidence</Pill>
              </div>
            </div>
            <p className="text-xs mt-3 font-mono break-all" style={{ color: C.textMuted }}>{data.url}</p>
            <div className="mt-3 text-xs" style={{ color: C.textMuted }}>Scanned {data.scannedAt}</div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
              <MiniStat icon={Bug} label="Malware" value={data.malware} tone={toneOf(data.malware, "Not Detected")} />
              <MiniStat icon={ShieldAlert} label="Phishing" value={data.phishing} tone={toneOf(data.phishing, "Not Detected")} />
              <MiniStat icon={Lock} label="HTTPS" value={data.https ? "Enabled" : "Missing"} tone={data.https ? "good" : "bad"} />
            </div>
          </div>
        </div>
      </Glass>

      {/* Detail grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Glass className="p-6">
          <h3 className="text-sm uppercase tracking-widest mb-2 flex items-center gap-2" style={{ color: C.primary }}>
            <KeyRound size={14} /> Security Signals
          </h3>
          <MiniStat icon={FileText} label="SSL Certificate" value={data.ssl} tone={data.https ? "good" : "bad"} />
          <MiniStat icon={Globe} label="Domain Reputation" value={data.domainRep} tone={data.risk < 55 ? "good" : "bad"} />
          <MiniStat icon={XCircle} label="Blacklist Status" value={data.blacklist} tone={data.blacklist === "Not Listed" ? "good" : "bad"} />
          <MiniStat icon={ExternalLink} label="Redirect Count" value={data.redirects} tone={data.redirects > 2 ? "bad" : "neutral"} />
        </Glass>
        <Glass className="p-6">
          <h3 className="text-sm uppercase tracking-widest mb-2 flex items-center gap-2" style={{ color: C.primary }}>
            <Database size={14} /> Origin &amp; Infrastructure
          </h3>
          <MiniStat icon={Calendar} label="Domain Age" value={data.domainAge} tone="neutral" />
          <MiniStat icon={MapPin} label="Hosting Country" value={data.country} tone="neutral" />
          <MiniStat icon={Wifi} label="IP Reputation" value={data.ipRep} tone={data.ipRep === "Trusted" ? "good" : data.ipRep === "Neutral" ? "neutral" : "bad"} />
          <MiniStat icon={Server} label="Server" value={data.server} tone="neutral" />
        </Glass>
      </div>

      <ThreatIntelSection data={data} />
      <WebsitePreviewSection data={data} />
      <ReportActions />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Threat Intelligence                                                 */
/* ------------------------------------------------------------------ */
function ThreatIntelSection({ data }) {
  const [tab, setTab] = useState("whois");
  const tabs = [
    { id: "whois", label: "WHOIS" },
    { id: "dns", label: "DNS Records" },
    { id: "server", label: "Server Info" },
    { id: "cert", label: "Certificate" },
    { id: "ai", label: "AI Explanation" },
    { id: "timeline", label: "Reputation Timeline" },
  ];
  return (
    <Glass className="p-6 mb-8">
      <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
        <Radar size={14} /> Threat Intelligence
      </h3>
      <div className="flex gap-2 flex-wrap mb-5">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium transition-all"
            style={
              tab === t.id
                ? { color: C.bg, background: C.primary, boxShadow: `0 0 12px ${C.primary}66` }
                : { color: C.textMuted, background: "rgba(255,255,255,0.04)", border: `1px solid ${C.panelBorder}` }
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "whois" && (
        <div className="grid sm:grid-cols-2 gap-x-8">
          <MiniStat icon={Globe} label="Domain" value={data.domain} tone="neutral" />
          <MiniStat icon={Users} label="Registrar" value={data.registrar} tone="neutral" />
          <MiniStat icon={Calendar} label="Registered" value={data.domainAge + " ago"} tone="neutral" />
          <MiniStat icon={MapPin} label="Location" value={data.country} tone="neutral" />
        </div>
      )}
      {tab === "dns" && (
        <div className="grid sm:grid-cols-2 gap-x-8">
          <MiniStat icon={Server} label="A Record" value={data.ip} tone="neutral" />
          <MiniStat icon={Network} label="Nameserver 1" value={data.nameservers[0]} tone="neutral" />
          <MiniStat icon={Network} label="Nameserver 2" value={data.nameservers[1]} tone="neutral" />
          <MiniStat icon={Wifi} label="MX Record" value={`mail.${data.domain}`} tone="neutral" />
        </div>
      )}
      {tab === "server" && (
        <div className="grid sm:grid-cols-2 gap-x-8">
          <MiniStat icon={Cpu} label="Server Software" value={data.server} tone="neutral" />
          <MiniStat icon={HardDrive} label="Hosting Country" value={data.country} tone="neutral" />
          <MiniStat icon={Wifi} label="IP Address" value={data.ip} tone="neutral" />
          <MiniStat icon={Shield} label="IP Reputation" value={data.ipRep} tone={data.ipRep === "Trusted" ? "good" : "bad"} />
        </div>
      )}
      {tab === "cert" && (
        <div className="grid sm:grid-cols-2 gap-x-8">
          <MiniStat icon={Lock} label="SSL Status" value={data.https ? "Valid" : "Missing"} tone={data.https ? "good" : "bad"} />
          <MiniStat icon={FileText} label="Certificate Type" value={data.ssl} tone="neutral" />
          <MiniStat icon={KeyRound} label="Issuer" value={data.https ? "Let's Encrypt / DigiCert" : "—"} tone="neutral" />
          <MiniStat icon={Calendar} label="Valid Until" value={data.https ? "Nov 2026" : "—"} tone="neutral" />
        </div>
      )}
      {tab === "ai" && (
        <div className="flex gap-3 items-start">
          <div className="w-9 h-9 rounded-lg grid place-items-center shrink-0" style={{ background: `${C.primary}1A`, border: `1px solid ${C.primary}40` }}>
            <Zap size={16} style={{ color: C.primary }} />
          </div>
          <p className="text-sm leading-relaxed" style={{ color: C.textMuted }}>{data.aiExplanation}</p>
        </div>
      )}
      {tab === "timeline" && (
        <div style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.reputationTimeline}>
              <defs>
                <linearGradient id="repGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.primary} stopOpacity={0.5} />
                  <stop offset="100%" stopColor={C.primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="m" hide />
              <YAxis hide domain={[0, 100]} />
              <Tooltip contentStyle={{ background: C.bgElevated, border: `1px solid ${C.panelBorder}`, borderRadius: 8 }} labelFormatter={() => ""} />
              <Area type="monotone" dataKey="score" stroke={C.primary} fill="url(#repGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Glass>
  );
}

/* ------------------------------------------------------------------ */
/* Website Preview                                                     */
/* ------------------------------------------------------------------ */
function DetectBadge({ label, active, icon: Icon }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${C.panelBorder}` }}>
      <span className="flex items-center gap-2 text-sm" style={{ color: C.text }}>
        <Icon size={15} style={{ color: C.primary }} /> {label}
      </span>
      {active ? (
        <span className="flex items-center gap-1 text-xs font-medium" style={{ color: C.warning }}><AlertTriangle size={12} /> Detected</span>
      ) : (
        <span className="flex items-center gap-1 text-xs font-medium" style={{ color: C.success }}><CheckCircle2 size={12} /> Not Detected</span>
      )}
    </div>
  );
}

function WebsitePreviewSection({ data }) {
  const initials = data.domain.slice(0, 2).toUpperCase();
  return (
    <Glass className="p-6 mb-8">
      <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
        <Eye size={14} /> Website Preview
      </h3>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${C.panelBorder}` }}>
            <div className="h-8 flex items-center gap-1.5 px-3" style={{ background: "rgba(255,255,255,0.04)" }}>
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: C.danger }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: C.warning }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: C.success }} />
            </div>
            <div
              className="h-48 flex items-center justify-center relative overflow-hidden"
              style={{ background: `linear-gradient(135deg, #0F1629, #17233F)` }}
            >
              <div className="absolute inset-0 sl-grid opacity-30" />
              <div className="relative flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-2xl grid place-items-center font-mono font-bold text-lg" style={{ background: `${C.primary}22`, color: C.primary, border: `1px solid ${C.primary}55` }}>
                  {initials}
                </div>
                <span className="text-xs font-mono" style={{ color: C.textMuted }}>Live preview unavailable in sandbox</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3 px-1">
            <div className="w-5 h-5 rounded grid place-items-center font-mono text-[9px] font-bold" style={{ background: `${C.primary}22`, color: C.primary }}>{initials[0]}</div>
            <span className="text-sm truncate" style={{ color: C.text }}>{data.domain} — Website Title</span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <DetectBadge label="Login Form Detected" icon={LogIn} active={data.loginForm} />
          <DetectBadge label="File Downloads" icon={Download} active={data.downloads} />
          <div className="flex items-center justify-between px-4 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${C.panelBorder}` }}>
            <span className="flex items-center gap-2 text-sm" style={{ color: C.text }}><Radar size={15} style={{ color: C.primary }} /> Third-party Trackers</span>
            <span className="font-mono text-sm" style={{ color: data.trackers > 8 ? C.danger : C.textMuted }}>{data.trackers} found</span>
          </div>
          <div className="flex items-center justify-between px-4 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${C.panelBorder}` }}>
            <span className="flex items-center gap-2 text-sm" style={{ color: C.text }}><Cookie size={15} style={{ color: C.primary }} /> Cookie Analysis</span>
            <span className="font-mono text-sm" style={{ color: data.cookies > 15 ? C.warning : C.textMuted }}>{data.cookies} cookies set</span>
          </div>
        </div>
      </div>
    </Glass>
  );
}

/* ------------------------------------------------------------------ */
/* Reports                                                              */
/* ------------------------------------------------------------------ */
function ReportActions() {
  const [toast, setToast] = useState(null);
  const fire = (label) => {
    setToast(label);
    setTimeout(() => setToast(null), 2200);
  };
  const actions = [
    { icon: FileText, label: "Download PDF Report" },
    { icon: Download, label: "Export CSV" },
    { icon: Share2, label: "Share Report" },
    { icon: Printer, label: "Print Report" },
  ];
  return (
    <Glass className="p-6 relative">
      <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
        <FileText size={14} /> Reports
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {actions.map((a, i) => (
          <button
            key={i}
            onClick={() => fire(a.label)}
            className="flex flex-col items-center gap-2 px-4 py-4 rounded-xl transition-all"
            style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${C.panelBorder}` }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = C.primary)}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = C.panelBorder)}
          >
            <a.icon size={18} style={{ color: C.primary }} />
            <span className="text-xs text-center" style={{ color: C.textMuted }}>{a.label}</span>
          </button>
        ))}
      </div>
      {toast && (
        <div className="absolute bottom-4 right-4 px-4 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2 sl-fadein" style={{ background: C.bgElevated, border: `1px solid ${C.primary}55`, color: C.text }}>
          <CheckCircle2 size={14} style={{ color: C.success }} /> {toast} ready
        </div>
      )}
    </Glass>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */
function Dashboard() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-14">
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-semibold" style={{ color: C.text, fontFamily: "Poppins, sans-serif" }}>Security Dashboard</h2>
        <p className="text-sm mt-1" style={{ color: C.textMuted }}>Organization-wide scanning activity, updated in real time.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatTile icon={Activity} label="Total Scanned" value="38,942" tone="primary" sub="+6.2% this week" />
        <StatTile icon={ShieldCheck} label="Safe URLs" value="26,481" tone="success" />
        <StatTile icon={ShieldAlert} label="Phishing" value="3,502" tone="warning" />
        <StatTile icon={Bug} label="Malware" value="2,148" tone="danger" />
        <StatTile icon={AlertTriangle} label="Suspicious" value="6,811" tone="secondary" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <Glass className="p-6 lg:col-span-2">
          <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
            <TrendingUp size={14} /> Weekly Trend
          </h3>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={WEEKLY_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="day" stroke={C.textMuted} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={C.textMuted} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: C.bgElevated, border: `1px solid ${C.panelBorder}`, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12, color: C.textMuted }} />
                <Line type="monotone" dataKey="scans" stroke={C.primary} strokeWidth={2.5} dot={false} name="Scans" />
                <Line type="monotone" dataKey="threats" stroke={C.danger} strokeWidth={2.5} dot={false} name="Threats" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Glass>

        <Glass className="p-6">
          <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
            <SlidersHorizontal size={14} /> Risk Distribution
          </h3>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={RISK_DISTRIBUTION} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {RISK_DISTRIBUTION.map((e, i) => <Cell key={i} fill={e.color} stroke="none" />)}
                </Pie>
                <Tooltip contentStyle={{ background: C.bgElevated, border: `1px solid ${C.panelBorder}`, borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 mt-2 justify-center">
            {RISK_DISTRIBUTION.map((r, i) => (
              <span key={i} className="flex items-center gap-1.5 text-xs" style={{ color: C.textMuted }}>
                <span className="w-2 h-2 rounded-full" style={{ background: r.color }} /> {r.name}
              </span>
            ))}
          </div>
        </Glass>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Glass className="p-6">
          <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
            <History size={14} /> Recent Activity
          </h3>
          <div className="flex flex-col">
            {RECENT_ACTIVITY.map((a, i) => (
              <div key={i} className="flex items-center gap-3 py-3" style={{ borderBottom: i < RECENT_ACTIVITY.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: a.status === "Safe" ? C.success : a.status === "Suspicious" ? C.warning : C.danger, boxShadow: `0 0 6px ${a.status === "Safe" ? C.success : a.status === "Suspicious" ? C.warning : C.danger}` }} />
                <span className="text-sm font-mono flex-1 truncate" style={{ color: C.text }}>{a.url}</span>
                <Pill tone={a.status === "Safe" ? "success" : a.status === "Suspicious" ? "warning" : "danger"}>{a.status}</Pill>
                <span className="text-xs shrink-0" style={{ color: C.textMuted }}>{a.time}</span>
              </div>
            ))}
          </div>
        </Glass>

        <Glass className="p-6">
          <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
            <Search size={14} /> Search History
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ color: C.textMuted }}>
                  <th className="text-left font-medium pb-2">URL</th>
                  <th className="text-left font-medium pb-2">Date</th>
                  <th className="text-left font-medium pb-2">Risk</th>
                  <th className="text-left font-medium pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {SEARCH_HISTORY.map((h, i) => (
                  <tr key={i} style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                    <td className="py-2.5 font-mono text-xs truncate max-w-[140px]" style={{ color: C.text }}>{h.url}</td>
                    <td className="py-2.5 text-xs" style={{ color: C.textMuted }}>{h.date}</td>
                    <td className="py-2.5 font-mono text-xs" style={{ color: C.text }}>{h.risk}</td>
                    <td className="py-2.5"><Pill tone={h.status === "Safe" ? "success" : h.status === "Phishing" ? "danger" : "warning"}>{h.status}</Pill></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Glass>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Admin Panel                                                         */
/* ------------------------------------------------------------------ */
function AdminPanel() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-14">
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-semibold" style={{ color: C.text, fontFamily: "Poppins, sans-serif" }}>Admin Panel</h2>
        <p className="text-sm mt-1" style={{ color: C.textMuted }}>Platform oversight, user management, and system health.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatTile icon={Users} label="Active Users" value="482" tone="primary" />
        <StatTile icon={BarChart3} label="Scans / Day" value="12.4K" tone="secondary" />
        <StatTile icon={Zap} label="API Calls / mo" value="71.4K" tone="success" />
        <StatTile icon={Bell} label="Open Alerts" value="7" tone="warning" />
      </div>

      <Glass className="p-6 mb-6">
        <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
          <Users size={14} /> User Management
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ color: C.textMuted }}>
                <th className="text-left font-medium pb-2">Name</th>
                <th className="text-left font-medium pb-2">Email</th>
                <th className="text-left font-medium pb-2">Role</th>
                <th className="text-left font-medium pb-2">Scans</th>
                <th className="text-left font-medium pb-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {ADMIN_USERS.map((u, i) => (
                <tr key={i} style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                  <td className="py-3" style={{ color: C.text }}>{u.name}</td>
                  <td className="py-3 text-xs font-mono" style={{ color: C.textMuted }}>{u.email}</td>
                  <td className="py-3"><Pill tone="muted">{u.role}</Pill></td>
                  <td className="py-3 font-mono text-xs" style={{ color: C.text }}>{u.scans}</td>
                  <td className="py-3"><Pill tone={u.status === "Active" ? "success" : "danger"}>{u.status}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Glass>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Glass className="p-6">
          <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
            <BarChart3 size={14} /> Threat Categories
          </h3>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={THREAT_CATEGORIES} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" stroke={C.textMuted} fontSize={12} tickLine={false} axisLine={false} width={100} />
                <Tooltip contentStyle={{ background: C.bgElevated, border: `1px solid ${C.panelBorder}`, borderRadius: 8 }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                <Bar dataKey="count" fill={C.primary} radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Glass>

        <Glass className="p-6">
          <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
            <Zap size={14} /> API Usage
          </h3>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={API_USAGE}>
                <defs>
                  <linearGradient id="apiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={C.secondary} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={C.secondary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" stroke={C.textMuted} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={C.textMuted} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: C.bgElevated, border: `1px solid ${C.panelBorder}`, borderRadius: 8 }} />
                <Area type="monotone" dataKey="calls" stroke={C.secondary} fill="url(#apiGrad)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Glass>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Glass className="p-6">
          <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
            <Cpu size={14} /> System Health
          </h3>
          <div className="flex flex-col gap-4">
            {SYSTEM_HEALTH.map((s, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm flex items-center gap-2" style={{ color: C.text }}>
                    <span className="w-2 h-2 rounded-full" style={{ background: s.status === "Operational" ? C.success : C.warning }} />
                    {s.name}
                  </span>
                  <span className="text-xs" style={{ color: s.status === "Operational" ? C.success : C.warning }}>{s.status}</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                  <div className="h-full rounded-full" style={{ width: `${s.load}%`, background: s.load > 80 ? C.danger : s.load > 60 ? C.warning : C.primary }} />
                </div>
              </div>
            ))}
          </div>
        </Glass>

        <Glass className="p-6">
          <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
            <FileText size={14} /> Security Logs
          </h3>
          <div className="flex flex-col gap-1">
            {SECURITY_LOGS.map((l, i) => (
              <div key={i} className="flex items-center gap-3 py-2.5" style={{ borderTop: i > 0 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ background: l.level === "danger" ? C.danger : l.level === "warn" ? C.warning : C.success }}
                />
                <span className="text-xs flex-1" style={{ color: C.textMuted }}>{l.event}</span>
                <span className="text-xs font-mono shrink-0" style={{ color: C.textMuted }}>{l.time}</span>
              </div>
            ))}
          </div>
        </Glass>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pricing                                                             */
/* ------------------------------------------------------------------ */
const PRICING_PLANS = [
  {
    name: "Free", price: "₹0", period: "/month", icon: Shield, tone: "muted",
    features: ["50 URL scans/day", "Basic phishing detection", "Malware check", "Scan history (7 days)", "Community support"],
    cta: "Get Started",
  },
  {
    name: "Pro", price: "₹499", period: "/month", icon: Rocket, tone: "primary", popular: true,
    features: ["Unlimited URL scans", "AI-powered threat analysis", "WHOIS & DNS intelligence", "PDF & CSV reports", "Email alerts", "API access (10,000 requests/month)", "Priority support"],
    cta: "Start Free Trial",
  },
  {
    name: "Business", price: "₹1,999", period: "/month", icon: Building2, tone: "secondary",
    features: ["Everything in Pro", "Team management", "Admin dashboard", "Unlimited reports", "Threat analytics", "SIEM integration", "API access (100,000 requests/month)", "24/7 priority support"],
    cta: "Start Free Trial",
  },
  {
    name: "Enterprise", price: "Custom", period: "pricing", icon: Crown, tone: "warning",
    features: ["Unlimited API requests", "Dedicated infrastructure", "Custom integrations", "SSO & SAML", "SLA guarantee", "Dedicated account manager", "Compliance support", "Custom security policies"],
    cta: "Contact Sales",
  },
];

function PricingCard({ plan, setPage }) {
  const color = { muted: C.textMuted, primary: C.primary, secondary: C.secondary, warning: C.warning }[plan.tone];
  return (
    <Glass glow={plan.popular} className={`p-6 flex flex-col relative ${plan.popular ? "lg:-translate-y-2" : ""}`} style={plan.popular ? { border: `1px solid ${C.primary}55` } : {}}>
      {plan.popular && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide" style={{ background: `linear-gradient(90deg, ${C.secondary}, ${C.primary})`, color: "#041018" }}>
          MOST POPULAR
        </span>
      )}
      <div className="w-10 h-10 rounded-lg grid place-items-center mb-4" style={{ background: `${color}1A`, border: `1px solid ${color}40` }}>
        <plan.icon size={18} style={{ color }} />
      </div>
      <h3 className="text-lg font-semibold" style={{ color: C.text, fontFamily: "Poppins, sans-serif" }}>{plan.name}</h3>
      <div className="mt-2 mb-5 flex items-baseline gap-1">
        <span className="font-mono text-3xl font-bold" style={{ color: C.text }}>{plan.price}</span>
        <span className="text-sm" style={{ color: C.textMuted }}>{plan.period}</span>
      </div>
      <ul className="flex flex-col gap-2.5 mb-6 flex-1">
        {plan.features.map((f, i) => (
          <li key={i} className="flex items-start gap-2 text-sm" style={{ color: C.textMuted }}>
            <Check size={15} className="shrink-0 mt-0.5" style={{ color: C.success }} />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <button
        onClick={() => setPage(plan.name === "Enterprise" ? "contact" : "home")}
        className={plan.popular ? "sl-btn-primary py-2.5 rounded-lg text-sm font-semibold" : "py-2.5 rounded-lg text-sm font-semibold"}
        style={!plan.popular ? { color: C.text, border: `1px solid ${C.panelBorder}`, background: "rgba(255,255,255,0.02)" } : {}}
      >
        {plan.cta}
      </button>
    </Glass>
  );
}

function PricingPage({ setPage }) {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 md:py-20">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <Pill tone="primary"><Gauge size={12} /> Simple, transparent pricing</Pill>
        <h2 className="text-3xl md:text-4xl font-semibold mt-4" style={{ color: C.text, fontFamily: "Poppins, sans-serif" }}>Plans for every scale</h2>
        <p className="text-sm mt-3" style={{ color: C.textMuted }}>From casual link-checking to enterprise-wide threat governance — pick what fits.</p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
        {PRICING_PLANS.map((p, i) => <PricingCard key={i} plan={p} setPage={setPage} />)}
      </div>
      <p className="text-center text-xs mt-10" style={{ color: C.textMuted }}>All paid plans include a 14-day free trial. No credit card required for Free.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* API                                                                  */
/* ------------------------------------------------------------------ */
const API_ENDPOINTS = [
  { method: "POST", path: "/scan/url", desc: "Submit a URL for analysis" },
  { method: "GET", path: "/scan/{id}", desc: "Retrieve a scan result by ID" },
  { method: "GET", path: "/history", desc: "List past scans for the account" },
  { method: "GET", path: "/threat-intelligence", desc: "Fetch aggregated threat intel for a domain" },
  { method: "GET", path: "/reputation", desc: "Get domain & IP reputation scores" },
  { method: "GET", path: "/whois", desc: "Retrieve WHOIS registration data" },
  { method: "GET", path: "/dns", desc: "Retrieve DNS records for a domain" },
  { method: "GET", path: "/reports/{id}", desc: "Download a generated report" },
  { method: "POST", path: "/webhooks", desc: "Register a webhook endpoint" },
  { method: "GET", path: "/usage", desc: "Get current API usage & quota" },
];
const METHOD_COLOR = { GET: C.primary, POST: C.success, PUT: C.warning, DELETE: C.danger };

function ApiPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-14 md:py-20">
      <div className="max-w-2xl mb-10">
        <Pill tone="primary"><Terminal size={12} /> REST API</Pill>
        <h2 className="text-3xl md:text-4xl font-semibold mt-4" style={{ color: C.text, fontFamily: "Poppins, sans-serif" }}>Build on SafeLink</h2>
        <p className="text-sm mt-3" style={{ color: C.textMuted }}>
          A fully documented REST API with Swagger / OpenAPI specs, so you can integrate URL scanning and threat intelligence directly into your own products and pipelines.
        </p>
      </div>

      <Glass className="p-6 mb-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h3 className="text-sm uppercase tracking-widest flex items-center gap-2" style={{ color: C.primary }}>
            <Code2 size={14} /> Core Endpoints
          </h3>
          <span className="flex items-center gap-1.5 text-xs" style={{ color: C.textMuted }}>
            <BookOpen size={13} /> Full spec available via Swagger / OpenAPI
          </span>
        </div>
        <div className="flex flex-col">
          {API_ENDPOINTS.map((e, i) => (
            <div key={i} className="flex items-center gap-4 py-3" style={{ borderTop: i > 0 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
              <span className="font-mono text-[11px] font-bold px-2 py-1 rounded shrink-0 w-16 text-center" style={{ color: METHOD_COLOR[e.method], background: `${METHOD_COLOR[e.method]}1A`, border: `1px solid ${METHOD_COLOR[e.method]}40` }}>
                {e.method}
              </span>
              <span className="font-mono text-sm shrink-0" style={{ color: C.text }}>{e.path}</span>
              <span className="text-xs ml-auto text-right hidden sm:block" style={{ color: C.textMuted }}>{e.desc}</span>
            </div>
          ))}
        </div>
      </Glass>

      <div className="grid md:grid-cols-2 gap-6">
        <Glass className="p-6">
          <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
            <KeyRound size={14} /> Authentication
          </h3>
          <div className="flex flex-col gap-2.5">
            {["API Key", "OAuth 2.0", "JWT"].map((a, i) => (
              <div key={i} className="flex items-center gap-2.5 px-4 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${C.panelBorder}` }}>
                <Lock size={15} style={{ color: C.primary }} />
                <span className="text-sm" style={{ color: C.text }}>{a}</span>
              </div>
            ))}
          </div>
        </Glass>

        <Glass className="p-6">
          <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
            <Gauge size={14} /> Rate Limiting
          </h3>
          <div className="flex flex-col">
            {[
              { plan: "Free", limit: "50/day" },
              { plan: "Pro", limit: "10,000/month" },
              { plan: "Business", limit: "100,000/month" },
              { plan: "Enterprise", limit: "Unlimited" },
            ].map((r, i) => (
              <div key={i} className="flex items-center justify-between py-2.5" style={{ borderTop: i > 0 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                <span className="text-sm" style={{ color: C.text }}>{r.plan}</span>
                <span className="font-mono text-xs" style={{ color: C.primary }}>{r.limit}</span>
              </div>
            ))}
          </div>
        </Glass>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Documentation                                                       */
/* ------------------------------------------------------------------ */
const GETTING_STARTED = [
  "Create an account",
  "Generate an API key",
  "Make your first scan",
  "Read the response",
  "Handle errors",
  "SDK examples",
];
const SDKS = ["Python", "JavaScript", "Java", "Go", "PHP", "C#", "cURL Examples"];
const DEV_RESOURCES = [
  { label: "API Reference", icon: BookOpen },
  { label: "Authentication Guide", icon: KeyRound },
  { label: "Webhooks", icon: Webhook },
  { label: "Rate Limits", icon: Gauge },
  { label: "Changelog", icon: GitBranch },
  { label: "Status Page", icon: Activity },
  { label: "FAQ", icon: HelpCircle },
];

function DocumentationPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-14 md:py-20">
      <div className="max-w-2xl mb-10">
        <Pill tone="primary"><BookOpen size={12} /> Documentation</Pill>
        <h2 className="text-3xl md:text-4xl font-semibold mt-4" style={{ color: C.text, fontFamily: "Poppins, sans-serif" }}>Everything you need to integrate</h2>
        <p className="text-sm mt-3" style={{ color: C.textMuted }}>Step-by-step guides, SDKs, and reference material for building on SafeLink.</p>
      </div>

      <Glass className="p-6 mb-6">
        <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
          <Layers size={14} /> Getting Started
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {GETTING_STARTED.map((s, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3.5 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${C.panelBorder}` }}>
              <span className="font-mono text-xs w-6 h-6 rounded-full grid place-items-center shrink-0" style={{ background: `${C.primary}1A`, color: C.primary, border: `1px solid ${C.primary}40` }}>{i + 1}</span>
              <span className="text-sm" style={{ color: C.text }}>{s}</span>
            </div>
          ))}
        </div>
      </Glass>

      <div className="grid md:grid-cols-2 gap-6">
        <Glass className="p-6">
          <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
            <Code2 size={14} /> SDKs
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {SDKS.map((s, i) => (
              <span key={i} className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm" style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${C.panelBorder}`, color: C.text }}>
                <Terminal size={13} style={{ color: C.primary }} /> {s}
              </span>
            ))}
          </div>
        </Glass>

        <Glass className="p-6">
          <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
            <Bookmark size={14} /> Developer Resources
          </h3>
          <div className="flex flex-col">
            {DEV_RESOURCES.map((r, i) => (
              <button key={i} className="flex items-center justify-between py-2.5 text-left group" style={{ borderTop: i > 0 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                <span className="flex items-center gap-2.5 text-sm" style={{ color: C.text }}>
                  <r.icon size={15} style={{ color: C.primary }} /> {r.label}
                </span>
                <ChevronRight size={14} style={{ color: C.textMuted }} />
              </button>
            ))}
          </div>
        </Glass>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */
const WHY_SAFELINK = [
  { icon: Zap, label: "AI-powered detection" },
  { icon: Radar, label: "Real-time threat intelligence" },
  { icon: Gauge, label: "Fast URL analysis" },
  { icon: Building2, label: "Enterprise-grade security" },
  { icon: Lock, label: "Privacy-first architecture" },
  { icon: Users, label: "Trusted by businesses worldwide" },
];
const VALUES = [
  { icon: Shield, label: "Security First", desc: "Every decision starts with what keeps people safe." },
  { icon: Eye, label: "Transparency", desc: "Clear reasoning behind every risk score we produce." },
  { icon: Lock, label: "Privacy", desc: "We scan URLs, not the people behind them." },
  { icon: Lightbulb, label: "Innovation", desc: "Threats evolve daily — so does our detection engine." },
  { icon: CheckCircle2, label: "Reliability", desc: "Infrastructure built to be trusted at enterprise scale." },
];

function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-14 md:py-20">
      <div className="text-center max-w-2xl mx-auto mb-14">
        <Pill tone="primary"><Shield size={12} /> About SafeLink</Pill>
        <h2 className="text-3xl md:text-4xl font-semibold mt-4" style={{ color: C.text, fontFamily: "Poppins, sans-serif" }}>Our Mission</h2>
        <p className="text-sm md:text-base mt-4" style={{ color: C.textMuted }}>
          SafeLink empowers individuals and organizations to browse the internet safely by detecting phishing, malware, fake websites, and malicious links before they become threats.
        </p>
      </div>

      <Glass className="p-6 md:p-8 mb-8">
        <h3 className="text-sm uppercase tracking-widest mb-5 flex items-center gap-2" style={{ color: C.primary }}>
          <Zap size={14} /> Why SafeLink?
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {WHY_SAFELINK.map((w, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3.5 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${C.panelBorder}` }}>
              <w.icon size={17} style={{ color: C.primary }} />
              <span className="text-sm" style={{ color: C.text }}>{w.label}</span>
            </div>
          ))}
        </div>
      </Glass>

      <Glass className="p-6 md:p-8">
        <h3 className="text-sm uppercase tracking-widest mb-5 flex items-center gap-2" style={{ color: C.primary }}>
          <Fingerprint size={14} /> Our Values
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {VALUES.map((v, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg grid place-items-center shrink-0" style={{ background: `${C.primary}1A`, border: `1px solid ${C.primary}40` }}>
                <v.icon size={16} style={{ color: C.primary }} />
              </div>
              <div>
                <div className="text-sm font-medium" style={{ color: C.text }}>{v.label}</div>
                <div className="text-xs mt-0.5" style={{ color: C.textMuted }}>{v.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </Glass>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */
const CONTACT_INFO = [
  { icon: Mail, label: "Email", value: "support@safelink.ai" },
  { icon: Mail, label: "Sales", value: "sales@safelink.ai" },
  { icon: Phone, label: "Phone", value: "+91-XXXXXXXXXX" },
  { icon: MapPin, label: "Address", value: "Bengaluru, Karnataka, India" },
];
const ADDITIONAL_LINKS = [
  { icon: LifeBuoy, label: "Help Center" },
  { icon: MessageSquare, label: "Live Chat" },
  { icon: Flag, label: "Report False Positive" },
  { icon: Flag, label: "Report Abuse" },
  { icon: Lightbulb, label: "Feature Request" },
  { icon: Briefcase, label: "Careers" },
  { icon: Newspaper, label: "Blog" },
  { icon: ScrollText, label: "Privacy Policy" },
  { icon: ScrollText, label: "Terms of Service" },
  { icon: ScrollText, label: "Cookie Policy" },
];

function ContactPage() {
  const [form, setForm] = useState({ name: "", company: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 3000);
    setForm({ name: "", company: "", email: "", subject: "", message: "" });
  };
  const inputStyle = { background: "rgba(0,0,0,0.25)", border: `1px solid ${C.panelBorder}`, color: C.text };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-14 md:py-20">
      <div className="max-w-2xl mb-10">
        <Pill tone="primary"><MessageSquare size={12} /> Contact</Pill>
        <h2 className="text-3xl md:text-4xl font-semibold mt-4" style={{ color: C.text, fontFamily: "Poppins, sans-serif" }}>Talk to the SafeLink team</h2>
        <p className="text-sm mt-3" style={{ color: C.textMuted }}>Questions about pricing, integrations, or a flagged result? We're here to help.</p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Glass className="p-6">
            <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
              <Info size={14} /> Contact Information
            </h3>
            <div className="flex flex-col gap-3">
              {CONTACT_INFO.map((c, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${C.panelBorder}` }}>
                  <c.icon size={16} style={{ color: C.primary }} />
                  <div>
                    <div className="text-[11px]" style={{ color: C.textMuted }}>{c.label}</div>
                    <div className="text-sm font-mono" style={{ color: C.text }}>{c.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </Glass>

          <Glass className="p-6">
            <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
              <Layers size={14} /> Additional Links
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {ADDITIONAL_LINKS.map((l, i) => (
                <button key={i} className="flex items-center gap-2 text-xs px-2.5 py-2 rounded-lg text-left" style={{ color: C.textMuted }}>
                  <l.icon size={13} style={{ color: C.primary }} /> {l.label}
                </button>
              ))}
            </div>
          </Glass>
        </div>

        <Glass className="p-6 lg:col-span-3 relative">
          <h3 className="text-sm uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: C.primary }}>
            <Send size={14} /> Send a Message
          </h3>
          <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs" style={{ color: C.textMuted }}>Full Name</label>
              <input required value={form.name} onChange={update("name")} className="px-3.5 py-2.5 rounded-lg text-sm outline-none" style={inputStyle} placeholder="Jordan Blake" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs" style={{ color: C.textMuted }}>Company</label>
              <input value={form.company} onChange={update("company")} className="px-3.5 py-2.5 rounded-lg text-sm outline-none" style={inputStyle} placeholder="Acme Corp" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs" style={{ color: C.textMuted }}>Email</label>
              <input required type="email" value={form.email} onChange={update("email")} className="px-3.5 py-2.5 rounded-lg text-sm outline-none" style={inputStyle} placeholder="you@company.com" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs" style={{ color: C.textMuted }}>Subject</label>
              <input value={form.subject} onChange={update("subject")} className="px-3.5 py-2.5 rounded-lg text-sm outline-none" style={inputStyle} placeholder="Enterprise plan inquiry" />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-xs" style={{ color: C.textMuted }}>Message</label>
              <textarea required value={form.message} onChange={update("message")} rows={5} className="px-3.5 py-2.5 rounded-lg text-sm outline-none resize-none" style={inputStyle} placeholder="How can we help?" />
            </div>
            <button type="submit" className="sl-btn-primary sm:col-span-2 py-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-2">
              <Send size={15} /> Send Message
            </button>
          </form>
          {sent && (
            <div className="absolute bottom-4 right-4 left-4 sm:left-auto px-4 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2 sl-fadein" style={{ background: C.bgElevated, border: `1px solid ${C.primary}55`, color: C.text }}>
              <CheckCircle2 size={14} style={{ color: C.success }} /> Message sent — we'll be in touch shortly.
            </div>
          )}
        </Glass>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                               */
/* ------------------------------------------------------------------ */
const FOOTER_COLUMNS = [
  { title: "Product", links: [
    { label: "Home", page: "home" },
    { label: "URL Scanner", page: "home" },
    { label: "Dashboard", page: "dashboard" },
    { label: "Threat Intelligence", page: "intel" },
    { label: "Pricing", page: "pricing" },
  ]},
  { title: "Developers", links: [
    { label: "API", page: "api" },
    { label: "Documentation", page: "docs" },
    { label: "Blog", page: "contact" },
    { label: "Status", page: "contact" },
  ]},
  { title: "Company", links: [
    { label: "Careers", page: "contact" },
    { label: "About", page: "about" },
    { label: "Contact", page: "contact" },
  ]},
  { title: "Legal", links: [
    { label: "Privacy Policy", page: "contact" },
    { label: "Terms of Service", page: "contact" },
    { label: "Security", page: "contact" },
  ]},
];

function Footer({ setPage }) {
  return (
    <footer className="mt-16 px-4 md:px-8 pt-14 pb-8" style={{ borderTop: `1px solid ${C.panelBorder}` }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-10 pb-10">
          <div className="lg:col-span-2">
            <button onClick={() => setPage("home")} className="flex items-center gap-2 mb-3">
              <Shield size={20} style={{ color: C.primary }} />
              <span className="font-semibold text-lg" style={{ color: C.text, fontFamily: "Poppins, sans-serif" }}>SafeLink</span>
            </button>
            <p className="text-xs leading-relaxed max-w-xs" style={{ color: C.textMuted }}>
              AI-powered URL scanning that detects phishing, malware, and malicious links before they become threats.
            </p>
          </div>
          {FOOTER_COLUMNS.map((col, i) => (
            <div key={i}>
              <h4 className="text-xs uppercase tracking-widest mb-3.5" style={{ color: C.primary }}>{col.title}</h4>
              <ul className="flex flex-col gap-2.5">
                {col.links.map((l, j) => (
                  <li key={j}>
                    <button onClick={() => setPage(l.page)} className="text-sm transition-colors" style={{ color: C.textMuted }} onMouseEnter={(e)=>e.currentTarget.style.color=C.text} onMouseLeave={(e)=>e.currentTarget.style.color=C.textMuted}>
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6" style={{ borderTop: `1px solid rgba(255,255,255,0.05)` }}>
          <p className="text-xs" style={{ color: C.textMuted }}>© 2026 SafeLink. All Rights Reserved.</p>
          <div className="flex items-center gap-1.5 text-xs" style={{ color: C.textMuted }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: C.success, boxShadow: `0 0 6px ${C.success}` }} />
            All systems operational
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Root                                                                 */
/* ------------------------------------------------------------------ */
export default function SafeLinkApp() {
  const [page, setPage] = useState("home");
  const [scanning, setScanning] = useState(false);
  const [scanData, setScanData] = useState(null);

  const handleResult = (data) => {
    setScanData(data);
    setPage("analysis");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen" style={{ fontFamily: "Inter, sans-serif", color: C.text }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

        .sl-grid {
          background-image:
            linear-gradient(rgba(0,229,255,0.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,229,255,0.07) 1px, transparent 1px);
          background-size: 46px 46px;
          animation: sl-grid-move 22s linear infinite;
        }
        @keyframes sl-grid-move {
          0% { background-position: 0 0; }
          100% { background-position: 46px 46px; }
        }

        .sl-particle {
          position: absolute;
          bottom: -10px;
          border-radius: 999px;
          background: radial-gradient(circle, rgba(0,229,255,0.9), rgba(0,229,255,0));
          box-shadow: 0 0 6px rgba(0,229,255,0.8);
          animation-name: sl-float;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        @keyframes sl-float {
          0% { transform: translate(0, 0); opacity: 0; }
          10% { opacity: 0.9; }
          90% { opacity: 0.5; }
          100% { transform: translate(var(--drift), -110vh); opacity: 0; }
        }

        .sl-glass {
          background: ${C.panel};
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid ${C.panelBorder};
          border-radius: 20px;
        }
        .sl-glass-glow {
          box-shadow: 0 0 0 1px rgba(0,229,255,0.06), 0 20px 60px -20px rgba(0,229,255,0.15), 0 0 40px -20px rgba(59,130,246,0.2);
        }

        .sl-btn-primary {
          background: linear-gradient(90deg, ${C.secondary}, ${C.primary});
          color: #041018;
          box-shadow: 0 0 20px rgba(0,229,255,0.35), inset 0 1px 0 rgba(255,255,255,0.2);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .sl-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 0 28px rgba(0,229,255,0.5); }
        .sl-btn-primary:active { transform: translateY(0); }

        .sl-ring {
          position: absolute;
          border-radius: 999px;
          border: 1px solid rgba(0,229,255,0.25);
          animation-name: sl-spin;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        .sl-ring::before {
          content: '';
          position: absolute;
          top: -2px; left: 50%;
          width: 6px; height: 6px;
          margin-left: -3px;
          border-radius: 999px;
          background: ${C.primary};
          box-shadow: 0 0 10px ${C.primary}, 0 0 20px ${C.primary};
        }
        @keyframes sl-spin { to { transform: rotate(360deg); } }
        .sl-spin-slow { animation: sl-spin 3s linear infinite; }

        .sl-scanbar { animation: sl-scan 1.6s ease-in-out infinite; }
        @keyframes sl-scan {
          0% { transform: translateY(0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(210px); opacity: 0; }
        }

        .sl-pulse { animation: sl-pulseanim 1.4s ease-in-out infinite; }
        @keyframes sl-pulseanim { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }

        .sl-fadein { animation: sl-fadein .25s ease-out; }
        @keyframes sl-fadein { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

        ::selection { background: rgba(0,229,255,0.3); }
        * { scrollbar-width: thin; scrollbar-color: rgba(0,229,255,0.3) transparent; }
      `}</style>

      <AmbientBackground />
      <NavBar page={page} setPage={setPage} />

      {page === "home" && <Landing onResult={handleResult} scanning={scanning} setScanning={setScanning} />}
      {page === "analysis" && <AnalysisResult data={scanData} onRescan={() => setPage("home")} />}
      {page === "dashboard" && <Dashboard />}
      {page === "intel" && (scanData ? <div className="max-w-6xl mx-auto px-4 md:px-8 py-14"><ThreatIntelSection data={scanData} /></div> : <PricingHintRedirect setPage={setPage} />)}
      {page === "reports" && (scanData ? <div className="max-w-6xl mx-auto px-4 md:px-8 py-14"><ReportActions /></div> : <PricingHintRedirect setPage={setPage} />)}
      {page === "admin" && <AdminPanel />}
      {page === "pricing" && <PricingPage setPage={setPage} />}
      {page === "api" && <ApiPage />}
      {page === "docs" && <DocumentationPage />}
      {page === "about" && <AboutPage />}
      {page === "contact" && <ContactPage />}

      <Footer setPage={setPage} />
    </div>
  );
}

function PricingHintRedirect({ setPage }) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-28 text-center">
      <Glass className="p-12">
        <Search size={28} className="mx-auto mb-4" style={{ color: C.primary }} />
        <h2 className="text-xl font-semibold mb-2" style={{ color: C.text, fontFamily: "Poppins, sans-serif" }}>Nothing scanned yet</h2>
        <p className="text-sm mb-6" style={{ color: C.textMuted }}>
          Analyze a URL first to see its threat intelligence and reports here.
        </p>
        <button onClick={() => setPage("home")} className="sl-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2">
          <Search size={15} /> Go to URL Scanner
        </button>
      </Glass>
    </div>
  );
}

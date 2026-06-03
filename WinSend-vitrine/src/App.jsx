import React, { useReducer, useState, useMemo } from "react";
import {
  ArrowRightLeft, Wallet, History, Gift, LayoutDashboard, Users, Bell,
  LogOut, Send, Check, Clock, ShieldCheck, TrendingUp,
  Phone, Mail, User, X, CircleDollarSign, Banknote, Link as LinkIcon,
  Copy, ChevronRight, MapPin,
} from "lucide-react";
import { SITE_NAME, PAYPAL_LINK, DEFAULT_RATE } from "./config.js";

/* ================================================================== */
/*  Données de départ (démo — en mémoire, rien n'est sauvegardé)       */
/* ================================================================== */

const OPERATORS = [
  { id: "om", label: "Orange Money" },
  { id: "momo", label: "MTN Mobile Money" },
  { id: "eu", label: "Express Union" },
  { id: "cash", label: "Retrait espèces (guichet)" },
];

const STATUS = {
  pending_payment: { label: "En attente de paiement", color: "#c8861c", bg: "rgba(232,163,23,.16)" },
  paid:            { label: "Payé · à traiter",        color: "#1b5e3a", bg: "rgba(47,143,91,.16)" },
  completed:       { label: "Effectué avec succès",    color: "#136c3f", bg: "rgba(27,94,58,.18)" },
  cancelled:       { label: "Annulé",                  color: "#b32a20", bg: "rgba(215,56,43,.14)" },
};

const refCode = (name) =>
  (name.split(" ")[0] || "REF").toUpperCase().slice(0, 5) +
  Math.floor(1000 + Math.random() * 9000);

const initialState = {
  rate: DEFAULT_RATE,
  paypalLink: PAYPAL_LINK,
  users: [
    { id: "u-admin", role: "admin", name: "Toi (Propriétaire)", email: "toi@exemple.com", phone: "+49 000", ref: "OWNER" },
    { id: "u-agent", role: "agent", name: "Agent Cameroun", email: "agent@exemple.cm", phone: "+237 000", ref: "AGENT" },
    { id: "u-1", role: "user", name: "Awa Ngono", email: "awa@exemple.com", phone: "+49 151 23456789", ref: "AWA4821" },
  ],
  transfers: [
    {
      id: "t-1", ref: "TRX-1042", senderId: "u-1", senderName: "Awa Ngono", senderEmail: "awa@exemple.com",
      recipientName: "Jean Mballa", recipientPhone: "+237 6 99 88 77 66", operator: "om",
      amountEur: 50, amountFcfa: 32250, rateUsed: 645, status: "paid",
      createdAt: Date.now() - 7200000, paidAt: Date.now() - 5400000, completedAt: null,
    },
  ],
  notifications: [],
  session: null,
};

let nidc = 0;
const nid = () => `n-${++nidc}-${Date.now()}`;
const emailTo = (state, to, subject, body) =>
  [{ id: nid(), to, subject, body, at: Date.now() }, ...state.notifications].slice(0, 40);

function reducer(state, a) {
  switch (a.type) {
    case "REGISTER": {
      const u = { id: `u-${Date.now()}`, role: "user", ref: refCode(a.name), ...a };
      delete u.type;
      return { ...state, users: [...state.users, u], session: u };
    }
    case "LOGIN":  return { ...state, session: a.user };
    case "LOGOUT": return { ...state, session: null };

    case "CREATE_TRANSFER": {
      const t = {
        id: `t-${Date.now()}`,
        ref: "TRX-" + Math.floor(1000 + Math.random() * 9000),
        senderId: state.session.id, senderName: state.session.name, senderEmail: state.session.email,
        ...a.payload, rateUsed: state.rate, status: "pending_payment",
        createdAt: Date.now(), paidAt: null, completedAt: null,
      };
      return {
        ...state,
        transfers: [t, ...state.transfers],
        notifications: emailTo(state, t.senderEmail,
          `Transfert ${t.ref} initié`,
          `Bonjour ${t.senderName}, votre transfert de ${t.amountEur} € (${t.amountFcfa.toLocaleString("fr-FR")} FCFA) vers ${t.recipientName} a bien été enregistré. Procédez au paiement via PayPal pour le valider.`),
      };
    }

    case "CONFIRM_PAYMENT": {
      const transfers = state.transfers.map((t) => t.id === a.id ? { ...t, status: "paid", paidAt: Date.now() } : t);
      const t = transfers.find((x) => x.id === a.id);
      return { ...state, transfers,
        notifications: emailTo(state, t.senderEmail, `Paiement reçu — ${t.ref}`,
          `Bonjour ${t.senderName}, nous avons bien reçu votre paiement. Votre transfert est en cours de traitement au Cameroun.`) };
    }

    case "COMPLETE_TRANSFER": {
      const transfers = state.transfers.map((t) => t.id === a.id ? { ...t, status: "completed", completedAt: Date.now() } : t);
      const t = transfers.find((x) => x.id === a.id);
      return { ...state, transfers,
        notifications: emailTo(state, t.senderEmail, `Transfert effectué ✓ — ${t.ref}`,
          `Bonjour ${t.senderName}, l'argent (${t.amountFcfa.toLocaleString("fr-FR")} FCFA) a été remis à ${t.recipientName} via ${OPERATORS.find(o=>o.id===t.operator)?.label}. Merci de votre confiance !`) };
    }

    case "CANCEL_TRANSFER":
      return { ...state, transfers: state.transfers.map((t) => t.id === a.id ? { ...t, status: "cancelled" } : t) };
    case "SET_RATE":    return { ...state, rate: a.rate };
    case "SET_PAYPAL":  return { ...state, paypalLink: a.link };
    default: return state;
  }
}

/* ================================================================== */
/*  Illustrations & motifs (SVG maison)                                */
/* ================================================================== */

const FlagDots = () => (
  <span className="flagdots">
    <i style={{ background: "var(--forest)" }} />
    <i style={{ background: "var(--red)" }} />
    <i style={{ background: "var(--gold)" }} />
  </span>
);

const CmrStar = ({ size = 18, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M12 1.6l2.85 7.0 7.55.5-5.8 4.85 1.9 7.35L12 17.9 5.5 21.7l1.9-7.35-5.8-4.85 7.55-.5z" />
  </svg>
);

const Coin = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <circle cx="24" cy="24" r="22" fill="url(#coinG)" stroke="#a9722a" strokeWidth="2" />
    <circle cx="24" cy="24" r="17" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
    <text x="24" y="31" textAnchor="middle" fontFamily="Fraunces, serif" fontSize="20" fontWeight="700" fill="#7a4f10">€</text>
    <defs>
      <radialGradient id="coinG" cx="38%" cy="32%" r="75%">
        <stop offset="0" stopColor="#ffe08a" />
        <stop offset="55%" stopColor="#f2b134" />
        <stop offset="100%" stopColor="#cf8d1e" />
      </radialGradient>
    </defs>
  </svg>
);

/* La grande scène du hero : Allemagne ↔ Cameroun, la pièce voyage */
const HeroScene = () => (
  <svg viewBox="0 0 540 380" className="hero-scene" role="img" aria-label="Transfert Allemagne vers Cameroun">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#11422a" />
        <stop offset="48%" stopColor="#2f8f5b" />
        <stop offset="100%" stopColor="#e8a317" />
      </linearGradient>
      <radialGradient id="sun" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#fff2c2" />
        <stop offset="100%" stopColor="#f2b134" />
      </radialGradient>
      <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#143e29" />
        <stop offset="100%" stopColor="#0c2a1c" />
      </linearGradient>
    </defs>

    <rect width="540" height="380" rx="26" fill="url(#sky)" />
    {/* étoile camerounaise + soleil */}
    <circle cx="430" cy="92" r="40" fill="url(#sun)" opacity=".92" />
    <g className="twinkle" fill="#fff4cf"><CmrStarPath x="92" y="70" s="1" /></g>
    <g className="twinkle slow" fill="#ffffff" opacity=".8"><CmrStarPath x="300" y="48" s=".55" /></g>

    {/* sol courbe */}
    <path d="M0 300 Q270 250 540 300 L540 380 L0 380 Z" fill="url(#ground)" />

    {/* ——— Allemagne (gauche) : porte de Brandebourg stylisée ——— */}
    <g fill="rgba(20,15,10,.62)">
      <rect x="48" y="150" width="150" height="14" rx="2" />
      <polygon points="48,150 198,150 188,128 58,128" />
      {[58, 90, 122, 154, 178].map((x, i) => (
        <rect key={i} x={x} y="164" width="14" height="140" rx="2" />
      ))}
      <rect x="44" y="300" width="160" height="10" rx="2" />
    </g>
    <text x="123" y="332" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="14" fontWeight="700" fill="#fff" opacity=".85">🇩🇪 Allemagne</text>

    {/* ——— Cameroun (droite) : mont Cameroun + palmier ——— */}
    <g>
      <polygon points="370,304 446,176 522,304" fill="#7d3b2e" />
      <polygon points="446,176 470,216 446,206 422,216" fill="#fff" opacity=".9" />
      {/* palmier */}
      <rect x="356" y="246" width="9" height="60" rx="4" fill="#5a3a1f" />
      <g fill="#1b5e3a">
        <path d="M360 248 q-34 -10 -48 6 q26 -2 48 4 z" />
        <path d="M360 248 q34 -10 48 6 q-26 -2 -48 4 z" />
        <path d="M360 246 q-20 -30 -2 -44 q10 22 6 44 z" />
        <path d="M360 246 q22 -28 6 -46 q-12 24 -8 46 z" />
      </g>
    </g>
    <text x="446" y="332" textAnchor="middle" fontFamily="Archivo, sans-serif" fontSize="14" fontWeight="700" fill="#fff" opacity=".9">🇨🇲 Cameroun</text>

    {/* ——— trajectoire + pièce ——— */}
    <path id="route" d="M120 150 C 210 40, 360 40, 446 150" fill="none"
      stroke="#ffe08a" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9" className="route" />
    <g className="flyer">
      <circle r="20" fill="url(#sun)" stroke="#cf8d1e" strokeWidth="2" />
      <text textAnchor="middle" y="6" fontFamily="Fraunces, serif" fontSize="17" fontWeight="700" fill="#7a4f10">€</text>
    </g>
  </svg>
);

/* petite étoile réutilisée dans la scène */
function CmrStarPath({ x, y, s = 1 }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 -10 L2.9 -3.1 L10.5 -2.6 L4.5 2.2 L6.5 9.5 L0 5.2 L-6.5 9.5 L-4.5 2.2 L-10.5 -2.6 L-2.9 -3.1 Z" />;
}

/* bande de motifs tissés (style pagne) */
const PatternStrip = () => (
  <svg className="pattern-strip" viewBox="0 0 240 12" preserveAspectRatio="none" aria-hidden>
    <defs>
      <pattern id="kente" width="24" height="12" patternUnits="userSpaceOnUse">
        <rect width="24" height="12" fill="var(--gold)" />
        <polygon points="0,12 6,0 12,12" fill="var(--forest)" />
        <polygon points="12,12 18,0 24,12" fill="var(--red)" />
        <rect x="0" y="10" width="24" height="2" fill="var(--ink)" opacity=".5" />
      </pattern>
    </defs>
    <rect width="240" height="12" fill="url(#kente)" />
  </svg>
);

/* ================================================================== */
/*  Petits composants UI                                               */
/* ================================================================== */

const Badge = ({ status }) => {
  const s = STATUS[status];
  return <span className="badge" style={{ color: s.color, background: s.bg }}>{s.label}</span>;
};

const Field = ({ label, icon: Icon, children, ...props }) => (
  <label className="field">
    <span className="field-label">{label}</span>
    <span className="field-input">
      {Icon && <Icon size={16} className="field-icon" />}
      {children || <input {...props} />}
    </span>
  </label>
);

const Tab = ({ active, onClick, icon: Icon, children }) => (
  <button className={"tab" + (active ? " tab-active" : "")} onClick={onClick}>
    <Icon size={18} /> <span>{children}</span>
  </button>
);

/* ================================================================== */
/*  Écran d'accueil / connexion                                        */
/* ================================================================== */

function AuthScreen({ state, dispatch }) {
  const [mode, setMode] = useState("register");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const demoLogin = (role) => dispatch({ type: "LOGIN", user: state.users.find((u) => u.role === role) });

  return (
    <div className="auth">
      <div className="auth-hero">
        <span className="coinfloat c1"><Coin size={34} /></span>
        <span className="coinfloat c2"><Coin size={22} /></span>
        <span className="coinfloat c3"><Coin size={28} /></span>

        <div className="brand reveal" style={{ animationDelay: ".05s" }}>
          <span className="brand-mark">EZ<CmrStar size={9} className="brand-star" /></span> {SITE_NAME} <FlagDots />
        </div>

        <h1 className="hero-title reveal" style={{ animationDelay: ".15s" }}>
          De l'Allemagne<br /><em>au Cameroun,</em><br />en un geste.
        </h1>
        <p className="hero-sub reveal" style={{ animationDelay: ".25s" }}>
          Envoie de l'argent à tes proches simplement — et suis chaque étape jusqu'à la remise en mains propres.
        </p>

        <div className="hero-scene-wrap reveal" style={{ animationDelay: ".32s" }}>
          <HeroScene />
        </div>

        <div className="rate-card reveal" style={{ animationDelay: ".4s" }}>
          <div className="rate-top"><CmrStar size={13} /> Taux du jour</div>
          <div className="rate-big">1 € = <strong>{state.rate.toLocaleString("fr-FR")}</strong> FCFA</div>
          <div className="rate-note">Ajusté par l'équipe selon la saison.</div>
        </div>
      </div>

      <div className="auth-panel">
        <PatternStrip />
        <div className="panel-inner">
          <div className="switch">
            <button className={mode === "register" ? "on" : ""} onClick={() => setMode("register")}>Créer un compte</button>
            <button className={mode === "login" ? "on" : ""} onClick={() => setMode("login")}>Se connecter</button>
          </div>

          {mode === "register" ? (
            <>
              <Field label="Nom complet" icon={User} placeholder="Ex. Awa Ngono" value={form.name} onChange={set("name")} />
              <Field label="Téléphone (Allemagne)" icon={Phone} placeholder="+49 ..." value={form.phone} onChange={set("phone")} />
              <Field label="Adresse e-mail" icon={Mail} placeholder="pour les notifications de transfert" value={form.email} onChange={set("email")} />
              <button className="btn-primary" disabled={!form.name || !form.email}
                onClick={() => dispatch({ type: "REGISTER", ...form })}>
                Créer mon compte <ChevronRight size={18} />
              </button>
            </>
          ) : (
            <>
              <p className="muted small">Choisis un compte de démonstration pour explorer chaque rôle :</p>
              <button className="btn-role r-user" onClick={() => demoLogin("user")}><Wallet size={18} /> Espace expéditeur (client)</button>
              <button className="btn-role r-admin" onClick={() => demoLogin("admin")}><ShieldCheck size={18} /> Espace Admin (toi / partenaire)</button>
              <button className="btn-role r-agent" onClick={() => demoLogin("agent")}><MapPin size={18} /> Espace Agent (Cameroun)</button>
            </>
          )}
          <div className="proto-note">Prototype de démonstration · données en mémoire uniquement</div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Espace EXPÉDITEUR                                                   */
/* ================================================================== */

function SenderApp({ state, dispatch }) {
  const [tab, setTab] = useState("transfer");
  const me = state.session;
  const mine = state.transfers.filter((t) => t.senderId === me.id);
  return (
    <div className="shell">
      <SideNav role="user" tab={tab} setTab={setTab} />
      <main className="main">
        {tab === "transfer" && <TransferForm state={state} dispatch={dispatch} />}
        {tab === "history" && <HistoryList transfers={mine} title="Mon historique" />}
        {tab === "referral" && <Referral me={me} count={0} />}
      </main>
    </div>
  );
}

function TransferForm({ state, dispatch }) {
  const [eur, setEur] = useState("");
  const [fcfa, setFcfa] = useState("");
  const [r, setR] = useState({ recipientName: "", recipientPhone: "", operator: "om" });
  const [done, setDone] = useState(null);

  const onEur = (e) => { const v = e.target.value; setEur(v); setFcfa(v ? Math.round(parseFloat(v) * state.rate).toString() : ""); };
  const onFcfa = (e) => { const v = e.target.value; setFcfa(v); setEur(v ? (parseFloat(v) / state.rate).toFixed(2) : ""); };
  const ready = eur && r.recipientName && r.recipientPhone;

  const submit = () => {
    dispatch({ type: "CREATE_TRANSFER", payload: { ...r, amountEur: parseFloat(eur), amountFcfa: Math.round(parseFloat(fcfa)) } });
    setDone({ link: state.paypalLink, eur });
    setEur(""); setFcfa(""); setR({ recipientName: "", recipientPhone: "", operator: "om" });
  };

  if (done) return (
    <div className="card center-card pop">
      <div className="big-check"><Send size={28} /></div>
      <h2>Transfert enregistré !</h2>
      <p className="muted">Dernière étape : règle <strong>{done.eur} €</strong> via PayPal. Dès réception, ton transfert passe en traitement.</p>
      <a className="btn-primary" href={done.link} target="_blank" rel="noreferrer">Payer sur PayPal <ChevronRight size={18} /></a>
      <button className="btn-ghost" onClick={() => setDone(null)}>Faire un autre transfert</button>
    </div>
  );

  return (
    <div className="grid-2">
      <div className="card">
        <span className="card-accent" />
        <h2 className="card-title"><ArrowRightLeft size={20} /> Nouveau transfert</h2>
        <div className="rate-inline"><CmrStar size={12} /> Taux actuel · 1 € = {state.rate.toLocaleString("fr-FR")} FCFA</div>

        <div className="conv">
          <Field label="Montant en euros (€)" icon={CircleDollarSign} type="number" placeholder="0" value={eur} onChange={onEur} />
          <div className="conv-arrow"><ArrowRightLeft size={18} /></div>
          <Field label="Montant en FCFA" icon={Banknote} type="number" placeholder="0" value={fcfa} onChange={onFcfa} />
        </div>

        <div className="divider" />
        <Field label="Nom du bénéficiaire" icon={User} placeholder="Qui reçoit l'argent ?" value={r.recipientName} onChange={(e) => setR({ ...r, recipientName: e.target.value })} />
        <Field label="Téléphone du bénéficiaire" icon={Phone} placeholder="+237 ..." value={r.recipientPhone} onChange={(e) => setR({ ...r, recipientPhone: e.target.value })} />
        <Field label="Opérateur de réception">
          <select value={r.operator} onChange={(e) => setR({ ...r, operator: e.target.value })}>
            {OPERATORS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </Field>

        <button className="btn-primary" disabled={!ready} onClick={submit}>
          Continuer vers le paiement <ChevronRight size={18} />
        </button>
      </div>

      <div className="card summary">
        <span className="coinfloat s1"><Coin size={26} /></span>
        <h3 className="card-title">Récapitulatif</h3>
        <Row k="Tu envoies" v={eur ? `${eur} €` : "—"} />
        <Row k="Taux appliqué" v={`1 € = ${state.rate} FCFA`} />
        <Row k="Le bénéficiaire reçoit" v={fcfa ? `${parseInt(fcfa || 0).toLocaleString("fr-FR")} FCFA` : "—"} big />
        <Row k="Bénéficiaire" v={r.recipientName || "—"} />
        <Row k="Opérateur" v={OPERATORS.find((o) => o.id === r.operator)?.label} />
        <div className="summary-note"><ShieldCheck size={14} /> Tu reçois un e-mail à chaque changement de statut.</div>
      </div>
    </div>
  );
}

const Row = ({ k, v, big }) => (
  <div className={"row" + (big ? " row-big" : "")}><span>{k}</span><strong>{v}</strong></div>
);

function HistoryList({ transfers, title, actions }) {
  return (
    <div className="card">
      <h2 className="card-title"><History size={20} /> {title}</h2>
      {transfers.length === 0 && <p className="muted">Aucun transfert pour le moment.</p>}
      <div className="tlist">
        {transfers.map((t) => (
          <div className="trow" key={t.id}>
            <span className="trow-bar" />
            <div className="trow-main">
              <div className="trow-ref">{t.ref}</div>
              <div className="trow-sub">{t.recipientName} · {OPERATORS.find((o) => o.id === t.operator)?.label}</div>
            </div>
            <div className="trow-amt"><strong>{t.amountFcfa.toLocaleString("fr-FR")} FCFA</strong><span className="muted small">{t.amountEur} €</span></div>
            <Badge status={t.status} />
            {actions && actions(t)}
          </div>
        ))}
      </div>
    </div>
  );
}

function Referral({ me, count }) {
  const [copied, setCopied] = useState(false);
  const link = `https://eurozebu.exemple/?ref=${me.ref}`;
  return (
    <div className="card center-card">
      <div className="big-check" style={{ background: "linear-gradient(135deg,var(--gold),var(--red))" }}><Gift size={26} /></div>
      <h2>Ton lien de parrainage</h2>
      <p className="muted">Partage-le avec tes proches. Chaque inscription via ton lien t'est rattachée.</p>
      <div className="copybox">
        <code>{link}</code>
        <button onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
      <div className="ref-stats">
        <div><strong>{count}</strong><span>filleuls</span></div>
        <div><strong>{me.ref}</strong><span>ton code</span></div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Espace ADMIN                                                       */
/* ================================================================== */

function AdminApp({ state, dispatch }) {
  const [tab, setTab] = useState("dashboard");
  return (
    <div className="shell">
      <SideNav role="admin" tab={tab} setTab={setTab} />
      <main className="main">
        {tab === "dashboard" && <AdminDashboard state={state} dispatch={dispatch} />}
        {tab === "transfers" && (
          <HistoryList transfers={state.transfers} title="Tous les transferts"
            actions={(t) => t.status === "pending_payment" ? (
              <button className="mini-btn" onClick={() => dispatch({ type: "CONFIRM_PAYMENT", id: t.id })}><Check size={14} /> Confirmer paiement</button>
            ) : null} />
        )}
        {tab === "users" && <UsersList users={state.users} />}
      </main>
    </div>
  );
}

function AdminDashboard({ state, dispatch }) {
  const [rate, setRate] = useState(state.rate);
  const [link, setLink] = useState(state.paypalLink);
  const stats = useMemo(() => ({
    total: state.transfers.length,
    pending: state.transfers.filter((t) => t.status === "pending_payment").length,
    toProcess: state.transfers.filter((t) => t.status === "paid").length,
    volume: state.transfers.filter((t) => t.status !== "cancelled").reduce((s, t) => s + t.amountEur, 0),
  }), [state.transfers]);

  return (
    <>
      <div className="stat-grid">
        <Stat icon={ArrowRightLeft} label="Transferts" value={stats.total} tone="forest" />
        <Stat icon={Clock} label="En attente de paiement" value={stats.pending} tone="gold" />
        <Stat icon={Send} label="À traiter (payés)" value={stats.toProcess} tone="red" />
        <Stat icon={CircleDollarSign} label="Volume" value={stats.volume + " €"} tone="emerald" />
      </div>

      <div className="grid-2">
        <div className="card">
          <span className="card-accent" />
          <h3 className="card-title"><TrendingUp size={18} /> Taux de change</h3>
          <p className="muted small">Modifie le taux selon la saison. Il s'affiche immédiatement côté clients.</p>
          <div className="inline-edit">
            <span>1 € =</span>
            <input type="number" value={rate} onChange={(e) => setRate(e.target.value)} />
            <span>FCFA</span>
            <button className="mini-btn" onClick={() => dispatch({ type: "SET_RATE", rate: parseFloat(rate) })}>Enregistrer</button>
          </div>
        </div>
        <div className="card">
          <span className="card-accent gold" />
          <h3 className="card-title"><LinkIcon size={18} /> Lien PayPal.Me de collecte</h3>
          <p className="muted small">Alterne ton lien et celui de ton partenaire selon la période.</p>
          <div className="inline-edit col">
            <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://paypal.me/..." />
            <button className="mini-btn" onClick={() => dispatch({ type: "SET_PAYPAL", link })}>Enregistrer le lien</button>
          </div>
        </div>
      </div>

      <div className="card hint-card">
        <ShieldCheck size={18} />
        <div><strong>Étape « paiement reçu ».</strong> Ici tu confirmes manuellement la réception (onglet Transferts). C'est exactement là qu'un <em>webhook PayPal</em> viendra, plus tard, marquer le paiement automatiquement — sans transférer d'e-mails sensibles.</div>
      </div>
    </>
  );
}

const Stat = ({ icon: Icon, label, value, tone }) => (
  <div className={"stat tone-" + tone}>
    <span className="stat-ico"><Icon size={18} /></span>
    <div className="stat-val">{value}</div>
    <div className="stat-lab">{label}</div>
  </div>
);

function UsersList({ users }) {
  return (
    <div className="card">
      <h2 className="card-title"><Users size={20} /> Utilisateurs</h2>
      <div className="tlist">
        {users.filter((u) => u.role === "user").map((u) => (
          <div className="trow" key={u.id}>
            <span className="trow-bar" />
            <div className="trow-main"><div className="trow-ref">{u.name}</div><div className="trow-sub">{u.email} · {u.phone}</div></div>
            <span className="muted small">parrainage : {u.ref}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Espace AGENT (Cameroun) — accès restreint                          */
/* ================================================================== */

function AgentApp({ state, dispatch }) {
  const toProcess = state.transfers.filter((t) => t.status === "paid");
  const doneList = state.transfers.filter((t) => t.status === "completed");
  return (
    <div className="shell">
      <aside className="sidenav">
        <div className="brand small"><span className="brand-mark">EZ<CmrStar size={8} className="brand-star" /></span> {SITE_NAME}</div>
        <div className="agent-tag"><MapPin size={14} /> Agent · Cameroun</div>
        <nav><Tab active icon={Send} onClick={() => {}}>Transferts à traiter</Tab></nav>
      </aside>
      <main className="main">
        <div className="card">
          <span className="card-accent" />
          <h2 className="card-title"><Send size={20} /> À payer maintenant</h2>
          <p className="muted small">Tu ne vois que les transferts déjà payés. Effectue la remise, puis change le statut.</p>
          {toProcess.length === 0 && <p className="muted">Rien à traiter pour l'instant.</p>}
          <div className="tlist">
            {toProcess.map((t) => (
              <div className="trow agent-row" key={t.id}>
                <span className="trow-bar" />
                <div className="trow-main">
                  <div className="trow-ref">{t.ref}</div>
                  <div className="trow-sub"><strong>{t.recipientName}</strong> · {t.recipientPhone}</div>
                  <div className="trow-sub">{OPERATORS.find((o) => o.id === t.operator)?.label}</div>
                </div>
                <div className="trow-amt"><strong>{t.amountFcfa.toLocaleString("fr-FR")} FCFA</strong></div>
                <button className="btn-primary small" onClick={() => dispatch({ type: "COMPLETE_TRANSFER", id: t.id })}><Check size={16} /> Marquer comme effectué</button>
              </div>
            ))}
          </div>
        </div>
        {doneList.length > 0 && <HistoryList transfers={doneList} title="Récemment traités" />}
      </main>
    </div>
  );
}

/* ================================================================== */
/*  Navigation latérale                                                */
/* ================================================================== */

function SideNav({ role, tab, setTab }) {
  const items = role === "admin"
    ? [["dashboard", "Tableau de bord", LayoutDashboard], ["transfers", "Transferts", ArrowRightLeft], ["users", "Utilisateurs", Users]]
    : [["transfer", "Transfert", ArrowRightLeft], ["history", "Historique", History], ["referral", "Parrainage", Gift]];
  return (
    <aside className="sidenav">
      <div className="brand small"><span className="brand-mark">EZ<CmrStar size={8} className="brand-star" /></span> {SITE_NAME}</div>
      {role === "admin" && <div className="agent-tag admin"><ShieldCheck size={14} /> Administration</div>}
      <nav>{items.map(([k, l, Ic]) => <Tab key={k} active={tab === k} icon={Ic} onClick={() => setTab(k)}>{l}</Tab>)}</nav>
    </aside>
  );
}

/* ================================================================== */
/*  Tiroir d'e-mails simulés                                           */
/* ================================================================== */

function NotifDrawer({ open, onClose, notifications }) {
  if (!open) return null;
  return (
    <div className="drawer-wrap" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head"><span><Mail size={18} /> E-mails envoyés</span><button onClick={onClose}><X size={18} /></button></div>
        <p className="muted small drawer-note">Simulation — dans la vraie application, ces messages partent par e-mail au client.</p>
        {notifications.length === 0 && <p className="muted">Aucun e-mail pour l'instant.</p>}
        {notifications.map((n) => (
          <div className="mail" key={n.id}>
            <div className="mail-to">À : {n.to}</div>
            <div className="mail-subj">{n.subject}</div>
            <div className="mail-body">{n.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Racine                                                             */
/* ================================================================== */

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [drawer, setDrawer] = useState(false);
  const me = state.session;

  return (
    <div className="root">
      <style>{CSS}</style>

      {me && (
        <header className="topbar">
          <div className="topbar-stripe" />
          <div className="brand small"><span className="brand-mark">EZ<CmrStar size={8} className="brand-star" /></span> {SITE_NAME}</div>
          <div className="topbar-right">
            <button className="icon-btn" onClick={() => setDrawer(true)}>
              <Bell size={18} />{state.notifications.length > 0 && <span className="dot">{state.notifications.length}</span>}
            </button>
            <div className="who"><span>{me.name}</span><small>{me.role === "admin" ? "Admin" : me.role === "agent" ? "Agent" : "Client"}</small></div>
            <button className="icon-btn" onClick={() => dispatch({ type: "LOGOUT" })}><LogOut size={18} /></button>
          </div>
        </header>
      )}

      {!me && <AuthScreen state={state} dispatch={dispatch} />}
      {me?.role === "user" && <SenderApp state={state} dispatch={dispatch} />}
      {me?.role === "admin" && <AdminApp state={state} dispatch={dispatch} />}
      {me?.role === "agent" && <AgentApp state={state} dispatch={dispatch} />}

      <NotifDrawer open={drawer} onClose={() => setDrawer(false)} notifications={state.notifications} />
    </div>
  );
}

/* ================================================================== */
/*  Styles                                                             */
/* ================================================================== */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Archivo:wght@400;500;600;700;800&display=swap');
:root{
  --ink:#1a140f; --forest:#1b5e3a; --emerald:#2f8f5b; --gold:#e8a317; --gold-l:#f2b134; --gold-d:#c8861c;
  --red:#d7382b; --red-d:#b32a20; --cream:#fbf6ea; --paper:#fffdf8; --line:#ece2cc; --muted:#837868;
}
*{box-sizing:border-box;margin:0;padding:0}
.root{font-family:'Archivo',sans-serif;color:var(--ink);background:var(--cream);min-height:100vh}
em{font-style:italic}
button{font-family:inherit;cursor:pointer;border:none;background:none}
input,select{font-family:inherit;font-size:15px;width:100%;border:none;background:none;outline:none;color:var(--ink)}

@keyframes reveal{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
@keyframes floaty{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-14px) rotate(8deg)}}
@keyframes dash{to{stroke-dashoffset:-22}}
@keyframes fly{0%{offset-distance:0%}100%{offset-distance:100%}}
@keyframes twinkle{0%,100%{opacity:.35;transform:scale(.9)}50%{opacity:1;transform:scale(1.1)}}
.reveal{animation:reveal .6s cubic-bezier(.2,.7,.2,1) both}
.pop{animation:pop .35s ease both}

/* brand + drapeau */
.brand{font-family:'Fraunces',serif;font-size:25px;font-weight:600;display:flex;align-items:center;gap:11px;color:var(--forest)}
.brand.small{font-size:19px;color:var(--cream)}
.brand-mark{position:relative;background:linear-gradient(135deg,var(--gold-l),var(--gold-d));color:var(--ink);width:36px;height:36px;border-radius:10px;display:grid;place-items:center;font-size:14px;font-weight:800;letter-spacing:-1px;box-shadow:0 4px 12px rgba(232,163,23,.35)}
.brand-star{position:absolute;top:3px;right:3px;color:var(--red)}
.flagdots{display:inline-flex;gap:4px;margin-left:2px}
.flagdots i{width:8px;height:8px;border-radius:50%;display:block}

/* TOPBAR */
.topbar{position:sticky;top:0;z-index:20;display:flex;justify-content:space-between;align-items:center;padding:14px 26px;background:linear-gradient(120deg,var(--ink),var(--forest));color:var(--cream)}
.topbar-stripe{position:absolute;left:0;right:0;bottom:0;height:4px;background:linear-gradient(90deg,var(--forest) 0 33%,var(--red) 33% 66%,var(--gold) 66% 100%)}
.topbar-right{display:flex;align-items:center;gap:14px}
.icon-btn{position:relative;color:var(--cream);width:38px;height:38px;display:grid;place-items:center;border-radius:10px;transition:.15s}
.icon-btn:hover{background:rgba(255,255,255,.12)}
.dot{position:absolute;top:3px;right:3px;background:var(--red);color:#fff;font-size:10px;font-weight:700;min-width:16px;height:16px;border-radius:8px;display:grid;place-items:center;padding:0 3px}
.who{display:flex;flex-direction:column;line-height:1.1;text-align:right}
.who span{font-weight:600;font-size:14px}.who small{opacity:.7;font-size:11px}

/* AUTH */
.auth{display:grid;grid-template-columns:1.12fr .88fr;min-height:100vh}
.auth-hero{position:relative;overflow:hidden;padding:42px 52px;color:var(--cream);display:flex;flex-direction:column;justify-content:center;gap:6px;
  background:radial-gradient(900px 500px at 85% -10%,rgba(232,163,23,.5),transparent 55%),radial-gradient(700px 600px at -10% 110%,rgba(215,56,43,.45),transparent 55%),linear-gradient(160deg,#0f3a25,var(--ink))}
.coinfloat{position:absolute;filter:drop-shadow(0 6px 10px rgba(0,0,0,.3));z-index:1}
.coinfloat.c1{top:8%;right:12%;animation:floaty 5s ease-in-out infinite}
.coinfloat.c2{top:40%;right:6%;animation:floaty 6.5s ease-in-out infinite .8s}
.coinfloat.c3{bottom:10%;left:8%;animation:floaty 5.8s ease-in-out infinite .4s}
.auth-hero .brand{color:var(--cream)}
.hero-title{font-family:'Fraunces',serif;font-size:46px;font-weight:600;line-height:1.02;margin:14px 0 6px}
.hero-title em{color:var(--gold-l)}
.hero-sub{font-size:15.5px;opacity:.85;max-width:430px;line-height:1.5}
.hero-scene-wrap{margin:20px 0;max-width:460px}
.hero-scene{width:100%;height:auto;display:block;border-radius:26px;box-shadow:0 18px 40px rgba(0,0,0,.32)}
.route{animation:dash 1s linear infinite}
.flyer{offset-path:path('M120 150 C 210 40, 360 40, 446 150');animation:fly 3.4s cubic-bezier(.45,0,.55,1) infinite}
.twinkle{animation:twinkle 2.4s ease-in-out infinite}
.twinkle.slow{animation-duration:3.6s}
.rate-card{position:relative;z-index:2;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:16px;padding:18px 22px;max-width:330px;backdrop-filter:blur(4px)}
.rate-top{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--gold-l);font-weight:700;text-transform:uppercase;letter-spacing:.6px}
.rate-big{font-size:29px;font-family:'Fraunces',serif;margin:7px 0 3px}
.rate-big strong{color:var(--gold-l)}
.rate-note{font-size:12px;opacity:.62}

.auth-panel{background:var(--paper);display:flex;flex-direction:column}
.pattern-strip{width:100%;height:12px;display:block}
.panel-inner{flex:1;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:42px 46px}
.switch{display:flex;background:var(--cream);border-radius:12px;padding:5px;margin-bottom:6px}
.switch button{flex:1;padding:11px;border-radius:9px;font-weight:700;font-size:14px;color:var(--muted);transition:.15s}
.switch button.on{background:var(--paper);color:var(--forest);box-shadow:0 2px 8px rgba(0,0,0,.07)}

.field{display:flex;flex-direction:column;gap:6px;margin-top:14px}
.field-label{font-size:13px;font-weight:700;color:var(--ink)}
.field-input{display:flex;align-items:center;gap:9px;background:var(--cream);border:1.5px solid var(--line);border-radius:11px;padding:12px 14px;transition:.15s}
.field-input:focus-within{border-color:var(--emerald);box-shadow:0 0 0 3px rgba(47,143,91,.14)}
.field-icon{color:var(--muted);flex:none}
.field select{cursor:pointer}

.btn-primary{display:inline-flex;align-items:center;justify-content:center;gap:7px;background:linear-gradient(120deg,var(--forest),var(--emerald));color:#fff;font-weight:700;font-size:15px;padding:14px 18px;border-radius:12px;margin-top:8px;box-shadow:0 8px 18px rgba(27,94,58,.28);transition:.18s}
.btn-primary:hover{transform:translateY(-2px);box-shadow:0 12px 24px rgba(27,94,58,.36)}
.btn-primary:disabled{opacity:.42;cursor:not-allowed;transform:none;box-shadow:none}
.btn-primary.small{padding:10px 14px;font-size:14px;margin:0;box-shadow:none}
.btn-ghost{color:var(--muted);font-weight:600;padding:9px;font-size:14px}
.btn-ghost:hover{color:var(--ink)}
.btn-role{display:flex;align-items:center;gap:11px;background:var(--cream);border:1.5px solid var(--line);border-left-width:5px;border-radius:12px;padding:15px 16px;font-weight:700;font-size:15px;color:var(--ink);transition:.16s}
.btn-role:hover{transform:translateX(4px)}
.r-user{border-left-color:var(--forest)} .r-user:hover{background:rgba(47,143,91,.08)}
.r-admin{border-left-color:var(--gold)} .r-admin:hover{background:rgba(232,163,23,.1)}
.r-agent{border-left-color:var(--red)} .r-agent:hover{background:rgba(215,56,43,.08)}
.proto-note{text-align:center;font-size:11px;color:var(--muted);margin-top:6px}
.muted{color:var(--muted)}.small{font-size:13px}

/* SHELL */
.shell{display:grid;grid-template-columns:236px 1fr;min-height:calc(100vh - 67px)}
.sidenav{background:linear-gradient(180deg,var(--forest),#123c26);padding:24px 16px;display:flex;flex-direction:column;gap:6px;position:relative}
.sidenav:after{content:"";position:absolute;right:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,var(--gold),var(--red))}
.sidenav .brand{margin-bottom:18px;padding:0 8px}
.agent-tag{display:flex;align-items:center;gap:6px;background:rgba(215,56,43,.22);color:#ffd9d2;font-size:12px;font-weight:700;padding:7px 11px;border-radius:8px;margin:0 4px 14px}
.agent-tag.admin{background:rgba(232,163,23,.22);color:#ffe6ad}
.tab{display:flex;align-items:center;gap:11px;width:100%;padding:12px 14px;border-radius:10px;color:rgba(251,246,234,.74);font-weight:700;font-size:14.5px;text-align:left;transition:.15s}
.tab:hover{background:rgba(255,255,255,.09);color:var(--cream)}
.tab-active{background:linear-gradient(120deg,var(--gold-l),var(--gold-d));color:var(--ink);box-shadow:0 4px 12px rgba(0,0,0,.18)}
.tab-active:hover{color:var(--ink)}

.main{padding:30px 36px;display:flex;flex-direction:column;gap:22px;overflow:auto}
.grid-2{display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:start}

.card{position:relative;overflow:hidden;background:var(--paper);border:1px solid var(--line);border-radius:18px;padding:26px;box-shadow:0 6px 18px rgba(26,20,15,.05)}
.card-accent{position:absolute;left:0;top:0;width:5px;height:100%;background:linear-gradient(180deg,var(--forest),var(--emerald))}
.card-accent.gold{background:linear-gradient(180deg,var(--gold),var(--red))}
.card-title{font-family:'Fraunces',serif;font-size:21px;font-weight:600;display:flex;align-items:center;gap:9px;margin-bottom:6px}
.rate-inline{display:inline-flex;align-items:center;gap:6px;background:rgba(47,143,91,.12);color:var(--forest);font-weight:700;font-size:13px;padding:6px 12px;border-radius:8px;margin:8px 0 16px}
.divider{height:1px;background:var(--line);margin:18px 0}

.conv{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:12px}
.conv .field{margin-top:0}
.conv-arrow{width:38px;height:44px;display:grid;place-items:center;color:var(--gold-d);background:linear-gradient(135deg,rgba(232,163,23,.18),rgba(215,56,43,.14));border-radius:10px}

.summary{background:radial-gradient(600px 300px at 110% -20%,rgba(232,163,23,.4),transparent 60%),linear-gradient(165deg,var(--forest),var(--ink));color:var(--cream);border:none}
.summary .card-title{color:var(--cream)}
.summary .coinfloat.s1{top:18px;right:18px;animation:floaty 6s ease-in-out infinite}
.row{display:flex;justify-content:space-between;align-items:center;padding:11px 0;border-bottom:1px solid rgba(255,255,255,.12);font-size:14px}
.row span{opacity:.78}.row strong{font-weight:600}
.row-big{border-bottom:none;padding-top:16px}
.row-big strong{font-family:'Fraunces',serif;font-size:25px;color:var(--gold-l)}
.summary-note{display:flex;align-items:center;gap:7px;font-size:12px;opacity:.72;margin-top:14px}

.center-card{align-items:center;text-align:center;gap:14px;max-width:480px;margin:0 auto;display:flex;flex-direction:column}
.center-card h2{font-family:'Fraunces',serif;font-size:26px}
.big-check{width:66px;height:66px;border-radius:50%;background:linear-gradient(135deg,var(--forest),var(--emerald));color:#fff;display:grid;place-items:center;box-shadow:0 10px 22px rgba(27,94,58,.32)}
.copybox{display:flex;align-items:center;gap:10px;background:var(--cream);border:1.5px dashed var(--line);border-radius:11px;padding:10px 14px;width:100%}
.copybox code{flex:1;font-size:13px;color:var(--forest);overflow:hidden;text-overflow:ellipsis}
.copybox button{width:34px;height:34px;display:grid;place-items:center;background:var(--forest);color:var(--cream);border-radius:8px;flex:none}
.ref-stats{display:flex;gap:14px;width:100%;margin-top:6px}
.ref-stats div{flex:1;background:var(--cream);border-radius:12px;padding:14px;text-align:center}
.ref-stats strong{display:block;font-family:'Fraunces',serif;font-size:22px;color:var(--forest)}
.ref-stats span{font-size:12px;color:var(--muted)}

.tlist{display:flex;flex-direction:column;gap:10px;margin-top:14px}
.trow{position:relative;display:flex;align-items:center;gap:16px;padding:14px 16px 14px 18px;background:var(--cream);border-radius:13px;overflow:hidden}
.trow-bar{position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,var(--gold),var(--red))}
.trow-main{flex:1;min-width:0}
.trow-ref{font-weight:800;font-size:14px}
.trow-sub{font-size:13px;color:var(--muted)}
.trow-amt{display:flex;flex-direction:column;text-align:right}
.trow-amt strong{font-size:15px}
.agent-row{background:#fff;border:1px solid var(--line)}
.badge{font-size:12px;font-weight:700;padding:6px 11px;border-radius:20px;white-space:nowrap}
.mini-btn{display:inline-flex;align-items:center;gap:6px;background:var(--forest);color:var(--cream);font-size:13px;font-weight:700;padding:8px 12px;border-radius:9px;transition:.15s}
.mini-btn:hover{background:var(--emerald)}

.stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.stat{position:relative;overflow:hidden;background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:20px;box-shadow:0 6px 16px rgba(26,20,15,.05)}
.stat-ico{width:38px;height:38px;border-radius:10px;display:grid;place-items:center;color:#fff;margin-bottom:10px}
.tone-forest .stat-ico{background:linear-gradient(135deg,var(--forest),var(--emerald))}
.tone-gold .stat-ico{background:linear-gradient(135deg,var(--gold-l),var(--gold-d))}
.tone-red .stat-ico{background:linear-gradient(135deg,var(--red),var(--red-d))}
.tone-emerald .stat-ico{background:linear-gradient(135deg,var(--emerald),#1b7a4c)}
.stat-val{font-family:'Fraunces',serif;font-size:27px;font-weight:600;line-height:1}
.stat-lab{font-size:12.5px;color:var(--muted);margin-top:5px}

.inline-edit{display:flex;align-items:center;gap:10px;margin-top:14px;font-weight:700}
.inline-edit.col{flex-direction:column;align-items:stretch}
.inline-edit input{background:var(--cream);border:1.5px solid var(--line);border-radius:10px;padding:11px 13px;max-width:120px}
.inline-edit.col input{max-width:none}
.hint-card{display:flex;gap:14px;align-items:flex-start;background:linear-gradient(120deg,rgba(232,163,23,.1),rgba(215,56,43,.06));border-color:rgba(232,163,23,.32);font-size:14px;line-height:1.5}
.hint-card>svg{color:var(--gold-d);flex:none;margin-top:2px}

.drawer-wrap{position:fixed;inset:0;background:rgba(20,15,10,.45);z-index:50;display:flex;justify-content:flex-end}
.drawer{width:400px;max-width:90vw;height:100%;background:var(--paper);padding:24px;overflow:auto;display:flex;flex-direction:column;gap:12px;animation:reveal .3s ease both}
.drawer-head{display:flex;justify-content:space-between;align-items:center}
.drawer-head span{display:flex;align-items:center;gap:8px;font-family:'Fraunces',serif;font-size:20px;font-weight:600}
.mail{background:var(--cream);border-radius:12px;padding:14px;border-left:4px solid var(--gold)}
.mail-to{font-size:11px;color:var(--muted)}
.mail-subj{font-weight:800;font-size:14px;margin:3px 0 5px}
.mail-body{font-size:13px;color:var(--ink);line-height:1.45}

@media(max-width:900px){
  .auth,.shell,.grid-2,.stat-grid{grid-template-columns:1fr}
  .auth-hero{padding:32px 26px}
  .hero-title{font-size:36px}
  .sidenav{flex-direction:row;flex-wrap:wrap;overflow:auto}
  .sidenav:after{display:none}
  .conv{grid-template-columns:1fr;gap:8px}.conv-arrow{display:none;transform:rotate(90deg)}
}
`;

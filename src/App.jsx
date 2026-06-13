import { useState, useEffect } from "react";
import {
  Home,
  Camera,
  Users,
  User,
  Search,
  Bell,
  Settings,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Check,
  ArrowLeft,
  Send,
  CreditCard,
  Wallet,
  X,
  Star,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Sparkles,
  AlertTriangle,
  Flag,
  Clock,
  ShieldCheck,
} from "lucide-react";

/* ================================================================== *
 *  pact. — stake money with a friend on a shared commitment.
 *  Post daily proof. Your PARTNER verifies it. Miss it, you pay them.
 *
 *  Trust model (local / friendship-collateral):
 *   - proof is verified by the other party, not the crowd
 *   - dispute is a separate, heavier escalation for bad-faith cases
 *   - an AI loophole referee hardens terms before a pact goes live
 *
 *  Design: Strava idiom — near-black, condensed numbers, flat rows,
 *  circular avatars, palette held to violet + green + red.
 * ================================================================== */

const C = {
  bg: "#0a0a0b",
  surface: "#161618",
  surfaceAlt: "#121214",
  inset: "#1f1f22",
  insetHi: "#26262b",
  line: "rgba(255,255,255,0.08)",
  hair: "rgba(255,255,255,0.055)",
  hi: "#f5f5f7",
  mid: "#9b9ba6",
  lo: "#6e6e78",
  faint: "#4d4d57",
  accent: "#8b5cf6",
  accentBright: "#a78bfa",
  up: "#34d399",
  down: "#f0616b",
};
const DISPLAY = '"Barlow Semi Condensed", "Arial Narrow", Inter, sans-serif';
const BODY = "Inter, -apple-system, system-ui, sans-serif";
const TN = { fontVariantNumeric: "tabular-nums" };

const IMG = {
  legs: "https://images.unsplash.com/photo-1641337221253-fdc7237f6b61?w=760&h=460&fit=crop&auto=format",
  run: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=760&h=460&fit=crop&auto=format",
  calm: "https://images.unsplash.com/photo-1604480133435-25b86862d276?w=760&h=460&fit=crop&auto=format",
  lift: "https://images.unsplash.com/photo-1722925541142-5db2668ca492?w=760&h=460&fit=crop&auto=format",
  gym: "https://images.unsplash.com/photo-1548690312-e3b507d8c110?w=760&h=460&fit=crop&auto=format",
};

const PEOPLE = {
  Marcus: { initials: "MT", color: "#a78bfa" },
  Ava: { initials: "AR", color: "#f0616b" },
  Priya: { initials: "PK", color: "#e0b341" },
  Sam: { initials: "SD", color: "#38bdf8" },
  Lena: { initials: "LM", color: "#f472b6" },
  Noah: { initials: "NB", color: "#34d399" },
  Jordan: { initials: "JF", color: "#c084fc" },
  You: { initials: "ME", color: "#8b5cf6" },
};
const CONTACTS = ["Marcus T.", "Ava R.", "Sam D.", "Lena M.", "Priya K."];

/* ------------------------------ atoms ----------------------------- */

function person(name) {
  return PEOPLE[name?.split(" ")[0]] || { initials: "?", color: C.accent };
}

// circular avatar (Strava)
function Avatar({ name, size = 38, dot, ring }) {
  const p = person(name);
  return (
    <div style={{ position: "relative", flexShrink: 0 }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: `${p.color}24`,
          border: ring ? `2px solid ${ring}` : `1px solid ${p.color}50`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: BODY,
          fontSize: size * 0.34,
          fontWeight: 600,
          color: p.color,
          letterSpacing: "-0.02em",
        }}
      >
        {p.initials}
      </div>
      {dot && (
        <span style={{ position: "absolute", bottom: 0, right: 0, width: size * 0.28, height: size * 0.28, borderRadius: "50%", background: dot, border: `2px solid ${C.bg}` }} />
      )}
    </div>
  );
}

function Stat({ label, value, color = C.hi, delta, size = 21, align = "left" }) {
  return (
    <div style={{ textAlign: align }}>
      <div style={{ fontFamily: BODY, fontSize: 9.5, fontWeight: 500, letterSpacing: "0.09em", textTransform: "uppercase", color: C.lo, marginBottom: 3 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6, justifyContent: align === "center" ? "center" : "flex-start" }}>
        <span style={{ fontFamily: DISPLAY, fontSize: size, fontWeight: 700, color, lineHeight: 1, letterSpacing: "0.01em", ...TN }}>{value}</span>
        {delta && <span style={{ fontFamily: BODY, fontSize: 10.5, fontWeight: 600, color: delta.dir === "up" ? C.up : C.down, ...TN }}>{delta.dir === "up" ? "▲" : "▼"} {delta.text}</span>}
      </div>
    </div>
  );
}

function TopBar({ left, title, right, brand }) {
  return (
    <div style={{ height: 50, padding: "0 14px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, borderBottom: `1px solid ${C.hair}` }}>
      <div style={{ width: 64, display: "flex", gap: 16, alignItems: "center" }}>{left}</div>
      {brand ? (
        <div style={{ display: "flex", alignItems: "baseline" }}>
          <span style={{ fontFamily: DISPLAY, fontSize: 22, fontWeight: 800, color: C.hi, letterSpacing: "0.01em" }}>pact</span>
          <span style={{ fontFamily: DISPLAY, fontSize: 22, fontWeight: 800, color: C.accentBright }}>.</span>
        </div>
      ) : (
        <span style={{ fontFamily: BODY, fontSize: 16, fontWeight: 600, color: C.hi }}>{title}</span>
      )}
      <div style={{ width: 64, display: "flex", gap: 16, alignItems: "center", justifyContent: "flex-end" }}>{right}</div>
    </div>
  );
}
function iconBtn() {
  return { background: "none", border: "none", padding: 0, cursor: "pointer", display: "flex", alignItems: "center" };
}

/* ----------------------------- timing ----------------------------- */

function useCountdown(target) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return Math.max(0, target - now);
}
function fmt(ms) {
  if (ms <= 0) return "overdue";
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m ${String(ss).padStart(2, "0")}s`;
}
function Countdown({ target, style }) {
  const ms = useCountdown(target);
  return <span style={{ ...TN, ...style }}>{fmt(ms)}</span>;
}

/* --------------------------- engagement --------------------------- */

function useEngagement(startUpreps, startComments, onUprep) {
  const [starred, setStarred] = useState(false);
  const [count, setCount] = useState(startUpreps);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [extra, setExtra] = useState([]);
  const comments = [...startComments, ...extra];
  const toggleStar = () => { const n = !starred; setStarred(n); setCount((c) => c + (n ? 1 : -1)); if (n && onUprep) onUprep(); };
  const post = () => { if (!draft.trim()) return; setExtra((p) => [...p, { id: Date.now(), author: "You", text: draft.trim() }]); setDraft(""); };
  return { starred, count, open, setOpen, draft, setDraft, comments, toggleStar, post };
}

function SocialRow({ eng, faces }) {
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px 2px" }}>
        <div style={{ display: "flex" }}>
          {faces.map((n, i) => (
            <div key={i} style={{ marginLeft: i ? -8 : 0, border: `2px solid ${C.surface}`, borderRadius: "50%" }}>
              <Avatar name={n} size={20} />
            </div>
          ))}
        </div>
        <span style={{ fontFamily: BODY, fontSize: 11.5, color: C.mid }}>{eng.count} upreps · {eng.comments.length} comments</span>
      </div>
      <div style={{ display: "flex", borderTop: `1px solid ${C.hair}`, marginTop: 8 }}>
        <button onClick={eng.toggleStar} style={actionBtn(eng.starred ? C.accentBright : C.mid)}>
          <Star size={17} strokeWidth={2} fill={eng.starred ? C.accentBright : "none"} color={eng.starred ? C.accentBright : C.mid} style={{ transform: eng.starred ? "scale(1.12)" : "scale(1)", transition: "transform .15s" }} />
          Uprep
        </button>
        <div style={{ width: 1, background: C.hair }} />
        <button onClick={() => eng.setOpen(!eng.open)} style={actionBtn(eng.open ? C.hi : C.mid)}>
          <MessageCircle size={17} strokeWidth={2} color={eng.open ? C.hi : C.mid} /> Comment
        </button>
      </div>
      {eng.open && (
        <div style={{ borderTop: `1px solid ${C.hair}`, background: C.surfaceAlt }}>
          {eng.comments.map((c) => (
            <div key={c.id} style={{ padding: "9px 16px", display: "flex", gap: 7, alignItems: "baseline" }}>
              <span style={{ fontFamily: BODY, fontSize: 12.5, fontWeight: 600, color: C.hi }}>{c.author}</span>
              <span style={{ fontFamily: BODY, fontSize: 12.5, color: C.mid, lineHeight: 1.45 }}>{c.text}</span>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, padding: "8px 12px 12px" }}>
            <input value={eng.draft} onChange={(e) => eng.setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && eng.post()} placeholder="Add a comment…" style={field()} />
            <button onClick={eng.post} style={smallBtn(!!eng.draft.trim())}>Post</button>
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------ feed ------------------------------ */

const SEED_FEED = [
  { type: "evidence", id: "e1", author: "Marcus", contract: "30-day gym streak", at: "Today, 7:28am", title: "Legs day. Was going to skip after work — didn't.", image: IMG.legs, streak: 18, stake: 120, perMiss: 5, net: 40, upreps: 14, faces: ["Ava", "Lena", "Noah"], comments: [{ id: 1, author: "Ava", text: "let's gooo 🔥" }, { id: 2, author: "Lena", text: "18 straight is mad" }] },
  { type: "transfer", id: "t1", from: "Jordan", to: "Marcus", amount: 5, reason: "Missed gym · 30-day streak pact", time: "14m", upreps: 7, faces: ["Sam", "Ava"], comments: [{ id: 1, author: "Sam", text: "pay the man 😭" }] },
  { type: "evidence", id: "e2", author: "Ava", contract: "5K under 25:00", at: "Today, 6:02am", title: "24:41. Finally cracked it. Your move, Sam.", image: IMG.run, streak: 9, stake: 60, perMiss: 4, net: 12, upreps: 31, faces: ["You", "Noah", "Marcus"], comments: [{ id: 1, author: "You", text: "absolute unit" }, { id: 2, author: "Noah", text: "speed demon" }] },
  { type: "evidence", id: "e3", author: "Priya", contract: "Spanish B1 · 90 days", at: "Yesterday, 9:15pm", title: "1hr lesson + Duolingo. Day 62. B1 exam is real now.", image: IMG.lift, streak: 62, stake: 90, perMiss: 5, net: 25, upreps: 44, faces: ["Noah", "Marcus", "Ava"], comments: [{ id: 1, author: "Noah", text: "62 days?? insane" }, { id: 2, author: "Marcus", text: "you'll pass easy" }] },
];

function EvidenceCard({ post, onUprep, delay }) {
  const eng = useEngagement(post.upreps, post.comments, onUprep);
  const p = person(post.author);
  const [imgOk, setImgOk] = useState(true);
  return (
    <div className="rise" style={{ background: C.surface, borderTop: `1px solid ${C.hair}`, animationDelay: `${delay}ms` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "13px 16px 0" }}>
        <Avatar name={post.author} size={40} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: BODY, fontSize: 14, fontWeight: 600, color: C.hi }}>{post.author === "You" ? "You" : post.author}</div>
          <div style={{ fontFamily: BODY, fontSize: 11.5, color: C.lo, marginTop: 1 }}>{post.at} · {post.contract}</div>
        </div>
        <button style={iconBtn()}><MoreHorizontal size={18} color={C.lo} /></button>
      </div>
      <div style={{ padding: "11px 16px 12px", fontFamily: DISPLAY, fontSize: 21, fontWeight: 700, color: C.hi, lineHeight: 1.12, letterSpacing: "0.01em" }}>{post.title}</div>
      <div style={{ display: "flex", gap: 26, padding: "0 16px 13px" }}>
        <Stat label="Stake" value={`£${post.stake}`} />
        <Stat label="Per miss" value={`£${post.perMiss}`} />
        <Stat label="Net" value={`${post.net >= 0 ? "+" : "−"}£${Math.abs(post.net)}`} color={post.net > 0 ? C.up : post.net < 0 ? C.down : C.hi} />
      </div>
      <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10", overflow: "hidden" }}>
        {imgOk ? <img src={post.image} alt="" onError={() => setImgOk(false)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          : <div style={{ width: "100%", height: "100%", background: `linear-gradient(135deg, ${p.color}33, ${C.inset})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, color: p.color, fontSize: 13, fontWeight: 600 }}>daily proof</div>}
        <div style={{ position: "absolute", top: 10, left: 10, background: "rgba(8,8,10,0.7)", backdropFilter: "blur(6px)", borderRadius: 6, padding: "4px 9px", fontFamily: BODY, fontSize: 10.5, fontWeight: 600, letterSpacing: "0.05em", color: C.hi, textTransform: "uppercase" }}>Evidence</div>
        <div style={{ position: "absolute", top: 10, right: 10, background: "rgba(8,8,10,0.7)", backdropFilter: "blur(6px)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 7, padding: "4px 9px 4px 7px", display: "flex", alignItems: "center", gap: 4, fontFamily: DISPLAY, fontSize: 14, fontWeight: 700, color: "#fff", ...TN }}>
          <span style={{ fontSize: 13, lineHeight: 1 }}>🔥</span>{post.streak}
        </div>
      </div>
      <SocialRow eng={eng} faces={post.faces} />
    </div>
  );
}

function TransferCard({ t, onUprep, delay }) {
  const eng = useEngagement(t.upreps, t.comments, onUprep);
  return (
    <div className="rise" style={{ background: C.surfaceAlt, borderTop: `1px solid ${C.hair}`, animationDelay: `${delay}ms` }}>
      <div style={{ padding: "14px 16px 4px", fontFamily: BODY, fontSize: 10.5, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: C.down }}>Payment</div>
      <div style={{ padding: "6px 16px 14px" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 7, width: 84 }}>
            <Avatar name={t.from} size={36} /><span style={{ fontFamily: BODY, fontSize: 13, fontWeight: 600, color: C.hi }}>{t.from}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 26 }}>
            <span style={{ fontFamily: DISPLAY, fontSize: 24, fontWeight: 700, color: C.down, marginBottom: 4, ...TN }}>£{t.amount}</span>
            <svg width="66" height="10" viewBox="0 0 66 10" fill="none"><line x1="0" y1="5" x2="56" y2="5" stroke={C.down} strokeWidth="1.5" strokeOpacity="0.55" /><path d="M56 1 L64 5 L56 9 Z" fill={C.down} fillOpacity="0.8" /></svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 7, width: 84 }}>
            <Avatar name={t.to} size={36} /><span style={{ fontFamily: BODY, fontSize: 13, fontWeight: 600, color: C.hi }}>{t.to}</span>
          </div>
        </div>
        <div style={{ textAlign: "center", fontFamily: BODY, fontSize: 11.5, color: C.lo, marginTop: 12 }}>{t.reason} · {t.time}</div>
      </div>
      <SocialRow eng={eng} faces={t.faces} />
    </div>
  );
}

function WeeklyCard() {
  return (
    <div style={{ background: C.surface, padding: "14px 16px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 13 }}>
        <span style={{ fontFamily: BODY, fontSize: 13, fontWeight: 600, color: C.hi }}>Your week</span>
        <span style={{ fontFamily: BODY, fontSize: 12, fontWeight: 600, color: C.accentBright, cursor: "pointer" }}>See more</span>
      </div>
      <div style={{ display: "flex" }}>
        <div style={{ flex: 1 }}><Stat label="Check-ins" value="12" delta={{ dir: "up", text: "3" }} /></div>
        <div style={{ flex: 1 }}><Stat label="Kept" value="96%" delta={{ dir: "up", text: "4%" }} /></div>
        <div style={{ flex: 1 }}><Stat label="Net" value="+£40" color={C.up} delta={{ dir: "up", text: "£15" }} /></div>
      </div>
    </div>
  );
}

function DueBanner({ pact, onPost }) {
  if (!pact) return null;
  const first = pact.name.split(" ")[0];
  return (
    <div style={{ margin: "12px 16px 4px", background: C.surface, border: `1px solid ${C.down}33`, borderRadius: 14, padding: "13px 14px", display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ width: 38, height: 38, borderRadius: "50%", background: `${C.down}1c`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Clock size={19} color={C.down} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: BODY, fontSize: 13, fontWeight: 600, color: C.hi }}>
          {pact.title} due in <Countdown target={pact.dueAt} style={{ color: C.down, fontWeight: 700 }} />
        </div>
        <div style={{ fontFamily: BODY, fontSize: 11.5, color: C.lo, marginTop: 1 }}>or you pay {first} £{pact.perMiss}</div>
      </div>
      <button onClick={onPost} style={{ background: C.accent, border: "none", borderRadius: 9, padding: "9px 13px", fontFamily: BODY, fontSize: 12.5, fontWeight: 600, color: "#fff", cursor: "pointer", flexShrink: 0 }}>Post proof</button>
    </div>
  );
}

function HomeScreen({ feed, dueP, onPost }) {
  const [mode, setMode] = useState("network");
  const [, setBonus] = useState(0);
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <TopBar brand left={<button style={iconBtn()}><Search size={20} color={C.hi} strokeWidth={1.9} /></button>} right={<button style={iconBtn()}><Bell size={20} color={C.hi} strokeWidth={1.9} /></button>} />
      <div style={{ display: "flex", flexShrink: 0, borderBottom: `1px solid ${C.hair}` }}>
        {[["network", "My Network"], ["public", "Public"]].map(([k, label]) => (
          <button key={k} onClick={() => setMode(k)} style={{ flex: 1, background: "none", border: "none", cursor: "pointer", padding: "11px 0 10px", fontFamily: BODY, fontSize: 13, fontWeight: mode === k ? 600 : 500, color: mode === k ? C.hi : C.lo, borderBottom: `2px solid ${mode === k ? C.accent : "transparent"}` }}>{label}</button>
        ))}
      </div>
      <div className="scroll" style={{ flex: 1, overflowY: "auto", paddingBottom: 24 }}>
        <DueBanner pact={dueP} onPost={() => onPost(dueP?.id)} />
        <WeeklyCard />
        {feed.map((item, i) => item.type === "evidence"
          ? <EvidenceCard key={item.id} post={item} onUprep={() => setBonus((b) => b + 1)} delay={i * 45} />
          : <TransferCard key={item.id} t={item} onUprep={() => setBonus((b) => b + 1)} delay={i * 45} />)}
      </div>
    </div>
  );
}

/* ----------------------- AI loophole referee ---------------------- */

async function reviewTerms({ type, duration, cadence, terms, friend }) {
  // Live AI runs through a serverless proxy that holds your ANTHROPIC_API_KEY
  // (see api/review.js + the README). With no proxy configured, the app uses the
  // deterministic heuristics below — so this repo runs with zero config and zero
  // secrets, and never needs a key committed to source.
  const endpoint = import.meta.env.VITE_REVIEW_ENDPOINT;
  if (!endpoint) return deterministicReview({ terms });
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, duration, cadence, terms, friend }),
    });
    const data = await res.json();
    if (data && Array.isArray(data.risks)) {
      return { solid: !!data.solid && data.risks.length === 0, risks: data.risks.slice(0, 4) };
    }
    throw new Error("shape");
  } catch (e) {
    return deterministicReview({ terms });
  }
}

function deterministicReview({ terms }) {
  const t = (terms || "").toLowerCase();
  const risks = [];
  if (!t || t.length < 12) risks.push({ title: "Terms too vague", scenario: "Almost nothing is specified, so what counts as 'done' is whatever each of you decides later.", fix: "Define the action, a measurable minimum, and the daily deadline." });
  if (/(gym|exercise|workout|run|study|read|work|practice|walk)/.test(t) && !/(min|hour|hr|rep|km|mile|page|chapter|set|step)/.test(t)) risks.push({ title: "No measurable target", scenario: "There's no minimum, so a two-minute appearance counts the same as a full session.", fix: "Add a minimum, e.g. 'at least 45 minutes' or '5km'." });
  if (!/(clock|timestamp|time|today|date|live|video)/.test(t)) risks.push({ title: "Proof can be reused", scenario: "A photo with no time marker could just be an old one resent on a missed day.", fix: "Require a visible clock or timestamp in the shot, or a short live video." });
  if (!/(sick|ill|rest|travel|holiday|injur|exception|emergency)/.test(t)) risks.push({ title: "No exceptions agreed", scenario: "Illness, travel or a rest day will spark an argument because nothing was agreed up front.", fix: "Agree exceptions now, e.g. 'two rest days allowed; illness pauses the pact'." });
  return { solid: risks.length === 0, risks: risks.slice(0, 4) };
}

/* ----------------------------- create ----------------------------- */

const TYPES = [
  { id: "fitness", label: "Fitness", emoji: "💪" }, { id: "learning", label: "Learning", emoji: "📚" },
  { id: "habit", label: "Habit", emoji: "🔁" }, { id: "diet", label: "Diet", emoji: "🥗" },
  { id: "money", label: "Money", emoji: "💷" }, { id: "custom", label: "Custom", emoji: "✏️" },
];
const DURATIONS = ["1 week", "2 weeks", "21 days", "1 month", "3 months"];
const CADENCE = ["Daily", "Every weekday", "3× a week", "Weekly"];

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontFamily: BODY, fontSize: 10.5, fontWeight: 600, color: C.lo, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>{label}</div>
      {children}
    </div>
  );
}
function Selector({ value, placeholder, open, onToggle, children }) {
  return (
    <>
      <button onClick={onToggle} style={selectBtn(!!value)}><span>{value || placeholder}</span><ChevronDown size={16} color={C.lo} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }} /></button>
      {open && <div style={selectMenu()}>{children}</div>}
    </>
  );
}

function CreateScreen({ onClose, onCreate, goContracts }) {
  const [friend, setFriend] = useState("");
  const [type, setType] = useState("");
  const [duration, setDuration] = useState("");
  const [cadence, setCadence] = useState("");
  const [terms, setTerms] = useState("");
  const [stake, setStake] = useState("");
  const [open, setOpen] = useState(null);
  const [phase, setPhase] = useState("form"); // form | checking | review | sent
  const [review, setReview] = useState({ solid: true, risks: [] });
  const [added, setAdded] = useState({});
  const toggle = (k) => setOpen(open === k ? null : k);
  const ready = friend && type && duration && stake;
  const skipped = review.risks.filter((_, i) => !added[i]).length;

  const runCheck = async () => {
    if (!ready) return;
    setPhase("checking");
    const r = await reviewTerms({ type, duration, cadence: cadence || "Daily", terms, friend });
    if (!r.risks.length) { finalize(true); }
    else { setReview(r); setPhase("review"); }
  };
  const finalize = (solid) => {
    onCreate({ friend, type, duration, cadence: cadence || "Daily", terms, stake });
    setPhase("sent");
    setReview((rv) => ({ ...rv, solidFlag: solid }));
  };
  const applyFix = (i, fix) => { if (added[i]) return; setTerms((t) => `${t}${t.trim() ? "\n" : ""}• ${fix}`); setAdded((a) => ({ ...a, [i]: true })); };

  const Header = (extra) => (
    <TopBar title="New pact" left={<button style={iconBtn()} onClick={phase === "review" ? () => setPhase("form") : onClose}>{phase === "review" ? <ChevronLeft size={24} color={C.hi} /> : <X size={22} color={C.hi} />}</button>} />
  );

  if (phase === "sent") {
    const solid = review.solidFlag;
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", background: C.bg }}>
        <TopBar title="New pact" left={<button style={iconBtn()} onClick={onClose}><X size={22} color={C.hi} /></button>} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 40px 60px", gap: 16, textAlign: "center" }}>
          <div className="pop" style={{ width: 72, height: 72, borderRadius: "50%", background: `${C.accent}22`, border: `1.5px solid ${C.accent}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Check size={34} color={C.accentBright} strokeWidth={2.5} /></div>
          <div style={{ fontFamily: DISPLAY, fontSize: 26, fontWeight: 700, color: C.hi }}>Pact sent</div>
          <div style={{ fontFamily: BODY, fontSize: 13.5, color: C.mid, lineHeight: 1.55 }}>Sent to {friend.split(" ")[0]} for £{stake} a miss. It goes live the moment they sign — until then it's pending in your contracts.</div>
          <div style={{ display: "flex", alignItems: "center", gap: 7, fontFamily: BODY, fontSize: 12, color: C.lo }}>
            {solid ? <><ShieldCheck size={15} color={C.up} /> Terms reviewed — looked solid</> : <><AlertTriangle size={14} color={C.mid} /> {skipped} skipped suggestion{skipped === 1 ? "" : "s"} noted in terms history</>}
          </div>
          <button onClick={goContracts} style={{ ...primaryBtn(true), width: "auto", padding: "13px 26px", marginTop: 4 }}>View in Contracts</button>
        </div>
      </div>
    );
  }

  if (phase === "checking") {
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", background: C.bg }}>
        {Header()}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 40px 60px", gap: 16, textAlign: "center" }}>
          <div className="pulse" style={{ width: 60, height: 60, borderRadius: "50%", background: `${C.accent}1c`, display: "flex", alignItems: "center", justifyContent: "center" }}><Sparkles size={26} color={C.accentBright} /></div>
          <div style={{ fontFamily: DISPLAY, fontSize: 22, fontWeight: 700, color: C.hi }}>Checking your terms</div>
          <div style={{ fontFamily: BODY, fontSize: 13, color: C.mid, lineHeight: 1.5 }}>Looking for loopholes a future argument could hide in…</div>
        </div>
      </div>
    );
  }

  if (phase === "review") {
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", background: C.bg }}>
        {Header()}
        <div className="scroll" style={{ flex: 1, overflowY: "auto", padding: "16px 16px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 6 }}>
            <Sparkles size={20} color={C.accentBright} />
            <span style={{ fontFamily: DISPLAY, fontSize: 24, fontWeight: 700, color: C.hi }}>Found {review.risks.length} loophole{review.risks.length === 1 ? "" : "s"}</span>
          </div>
          <div style={{ fontFamily: BODY, fontSize: 13, color: C.mid, marginBottom: 18, lineHeight: 1.5 }}>Tighten these or send as-is — we'll note what you skip in the pact's terms history.</div>
          {review.risks.map((r, i) => (
            <div key={i} style={{ background: C.surface, borderRadius: 14, padding: 15, marginBottom: 11, border: `1px solid ${added[i] ? C.up + "44" : C.line}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7 }}>
                <AlertTriangle size={15} color={added[i] ? C.up : C.down} />
                <span style={{ fontFamily: BODY, fontSize: 14, fontWeight: 600, color: C.hi }}>{r.title}</span>
              </div>
              <div style={{ fontFamily: BODY, fontSize: 13, color: C.mid, lineHeight: 1.5, marginBottom: 12 }}>{r.scenario}</div>
              <button onClick={() => applyFix(i, r.fix)} disabled={added[i]} style={{ width: "100%", textAlign: "left", background: added[i] ? `${C.up}14` : C.inset, border: `1px solid ${added[i] ? C.up + "44" : C.line}`, borderRadius: 10, padding: "11px 13px", cursor: added[i] ? "default" : "pointer", display: "flex", alignItems: "center", gap: 9 }}>
                {added[i] ? <Check size={16} color={C.up} /> : <Plus size={16} color={C.accentBright} />}
                <span style={{ fontFamily: BODY, fontSize: 12.5, color: added[i] ? C.up : C.hi, lineHeight: 1.4 }}>{added[i] ? "Added to terms" : r.fix}</span>
              </button>
            </div>
          ))}
          <div style={{ fontFamily: BODY, fontSize: 10.5, fontWeight: 600, color: C.lo, letterSpacing: "0.08em", textTransform: "uppercase", margin: "6px 2px 8px" }}>Your terms now</div>
          <div style={{ background: C.surfaceAlt, border: `1px solid ${C.line}`, borderRadius: 12, padding: "12px 14px", fontFamily: BODY, fontSize: 13, color: C.mid, whiteSpace: "pre-wrap", lineHeight: 1.55, marginBottom: 18 }}>{terms || "(no terms written)"}</div>
          <button onClick={() => finalize(false)} style={primaryBtn(true)}>Send pact to {friend.split(" ")[0]} →</button>
          <button onClick={() => setPhase("form")} style={{ width: "100%", background: "none", border: "none", color: C.mid, fontFamily: BODY, fontSize: 13.5, fontWeight: 600, padding: "14px 0 2px", cursor: "pointer" }}>Back to edit</button>
        </div>
      </div>
    );
  }

  // form
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: C.bg }}>
      {Header()}
      <div className="scroll" style={{ flex: 1, overflowY: "auto", padding: "18px 16px 28px" }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 28, fontWeight: 700, color: C.hi, lineHeight: 1.05, marginBottom: 4 }}>Put something on the line.</div>
        <div style={{ fontFamily: BODY, fontSize: 13, color: C.mid, marginBottom: 22, lineHeight: 1.5 }}>You both commit. Miss your proof, you pay them. Simple.</div>

        <Field label="With"><Selector value={friend} placeholder="Choose a friend" open={open === "friend"} onToggle={() => toggle("friend")}>
          {CONTACTS.map((c) => <button key={c} onClick={() => { setFriend(c); setOpen(null); }} style={menuRow()}><Avatar name={c} size={28} /> {c}</button>)}
        </Selector></Field>

        <Field label="Type"><Selector value={type} placeholder="What kind of challenge" open={open === "type"} onToggle={() => toggle("type")}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
            {TYPES.map((t) => <button key={t.id} onClick={() => { setType(t.label); setOpen(null); }} style={{ ...menuRow(), borderRight: `1px solid ${C.hair}`, fontSize: 13.5 }}><span style={{ fontSize: 15 }}>{t.emoji}</span> {t.label}</button>)}
          </div>
        </Selector></Field>

        <Field label="Duration"><Selector value={duration} placeholder="How long does it run" open={open === "duration"} onToggle={() => toggle("duration")}>
          {DURATIONS.map((d) => <button key={d} onClick={() => { setDuration(d); setOpen(null); }} style={{ ...menuRow(), justifyContent: "flex-start" }}>{d}</button>)}
        </Selector></Field>

        <Field label="Proof — how often you post evidence"><Selector value={cadence} placeholder="Daily" open={open === "cadence"} onToggle={() => toggle("cadence")}>
          {CADENCE.map((d) => <button key={d} onClick={() => { setCadence(d); setOpen(null); }} style={{ ...menuRow(), justifyContent: "flex-start" }}>{d}</button>)}
        </Selector></Field>

        <Field label="Terms">
          <textarea value={terms} onChange={(e) => setTerms(e.target.value)} rows={3} placeholder="Spell out what counts as done. e.g. 45 min at the gym, photo by 9pm." style={{ ...field(), borderRadius: 10, padding: "12px 14px", resize: "none", lineHeight: 1.5, fontSize: 13.5 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 7 }}>
            <Sparkles size={13} color={C.lo} /><span style={{ fontFamily: BODY, fontSize: 11, color: C.lo }}>We'll check these for loopholes before sending.</span>
          </div>
        </Field>

        <Field label="Stake — what you each pay per miss">
          <div style={{ ...selectBtn(true), cursor: "default", gap: 10 }}>
            <span style={{ fontFamily: DISPLAY, fontSize: 24, color: C.lo, fontWeight: 700 }}>£</span>
            <input type="number" value={stake} onChange={(e) => setStake(e.target.value)} placeholder="5" style={{ flex: 1, background: "none", border: "none", outline: "none", color: C.hi, fontFamily: DISPLAY, fontSize: 26, fontWeight: 700, ...TN }} />
            <span style={{ fontFamily: BODY, fontSize: 12, color: C.faint }}>/ miss</span>
          </div>
        </Field>

        <button onClick={runCheck} disabled={!ready} style={primaryBtn(ready)}>Review &amp; send →</button>
      </div>
    </div>
  );
}

/* ---------------------------- contracts --------------------------- */

const STATUS = { active: { color: C.up, label: "Active" }, pending: { color: C.mid, label: "Pending" }, completed: { color: C.accentBright, label: "Done" } };
const H3 = 3 * 3600e3, H7 = 7 * 3600e3;

const SEED = [
  {
    id: "1", name: "Marcus T.", lastMessage: "Verify my day 18 👀", time: "2m", unread: 1, title: "30-day gym streak",
    terms: "45+ min at the gym, 6 days a week. Photo with the wall clock visible, posted by 9pm.",
    stake: 120, perMiss: 5, cadence: "Daily", duration: "30 days", start: "14 May", end: "13 Jun",
    status: "active", you: 120, them: 80, streak: 18, doneToday: false, dueAt: Date.now() + 2 * 3600e3 + 50 * 60e3,
    history: [
      { id: "h1", event: "Pact created · both signed", date: "14 May" },
      { id: "h2", event: "Week 1 check-in passed", date: "21 May", amount: 30, dir: "in" },
      { id: "h3", event: "Marcus missed a day", date: "28 May", amount: 5, dir: "in" },
      { id: "h4", event: "Week 3 check-in passed", date: "4 Jun", amount: 30, dir: "in" },
    ],
    messages: [
      { type: "text", id: "m1", from: "them", text: "Day 15 done. You're going down 😂", time: "10:12" },
      { type: "text", id: "m2", from: "me", text: "already on 16 mate, don't even", time: "11:30" },
      { type: "evidence", id: "ev_me", from: "me", image: IMG.gym, caption: "Day 17 — chest & back. Clock's in the mirror.", time: "Yest 8:10pm", status: "verified" },
      { type: "text", id: "m3", from: "them", text: "verified ✅ your form is still questionable", time: "Yest 8:14pm" },
      { type: "evidence", id: "ev_them", from: "them", image: IMG.legs, caption: "Day 18, legs. Clock on the wall 👇", time: "09:46", status: "pending" },
    ],
  },
  {
    id: "2", name: "Ava R.", lastMessage: "Did you finish the chapter?", time: "1h", unread: 0, title: "A book a week",
    terms: "One chapter a week. Photo of the finished chapter's last page + a one-line summary, by Sunday 8pm.",
    stake: 50, perMiss: 10, cadence: "Weekly", duration: "8 weeks", start: "20 Apr", end: "15 Jun",
    status: "active", you: 50, them: 20, streak: 6, doneToday: false, dueAt: Date.now() + H7,
    history: [
      { id: "h1", event: "Pact created · both signed", date: "20 Apr" },
      { id: "h2", event: "Weeks 1–4 complete", date: "18 May", amount: 25, dir: "in" },
      { id: "h3", event: "You missed week 5", date: "25 May", amount: 10, dir: "out" },
    ],
    messages: [
      { type: "text", id: "m1", from: "me", text: "just finished Never Split the Difference", time: "20:00" },
      { type: "text", id: "m2", from: "them", text: "good one! did you finish the chapter?", time: "09:15" },
    ],
  },
  {
    id: "3", name: "Sam D.", lastMessage: "Meditation streak: 14 days!", time: "3h", unread: 1, title: "Daily meditation · 21 days",
    terms: "20 min guided session daily. Screenshot of the completed session timer, by 10pm.",
    stake: 75, perMiss: 3, cadence: "Daily", duration: "21 days", start: "24 May", end: "14 Jun",
    status: "pending", you: 0, them: 0, streak: 0, doneToday: true,
    history: [{ id: "h1", event: "Pact proposed · awaiting Sam", date: "24 May" }],
    messages: [
      { type: "text", id: "m1", from: "them", text: "I'm in. Let's make it official.", time: "14:22" },
      { type: "text", id: "m2", from: "me", text: "sent the terms, take a look", time: "14:30" },
    ],
  },
  {
    id: "4", name: "Lena M.", lastMessage: "We both crushed it 🎉", time: "Yesterday", unread: 0, title: "No fast food · 2 weeks",
    terms: "No fast food for 2 weeks. Photo of every lunch + dinner, daily.",
    stake: 200, perMiss: 20, cadence: "Daily", duration: "2 weeks", start: "1 May", end: "15 May",
    status: "completed", you: 200, them: 100, streak: 14, doneToday: true,
    history: [
      { id: "h1", event: "Pact created · both signed", date: "1 May" },
      { id: "h2", event: "Week 1 both passed", date: "8 May" },
      { id: "h3", event: "Completed · you came out ahead", date: "15 May", amount: 100, dir: "in" },
    ],
    messages: [
      { type: "text", id: "m1", from: "them", text: "last day! you holding up?", time: "18:00" },
      { type: "text", id: "m2", from: "me", text: "done. easier than I thought tbh", time: "19:30" },
      { type: "text", id: "m3", from: "them", text: "We both crushed it 🎉", time: "20:00" },
    ],
  },
];

function ContractRow({ c, onOpen }) {
  const st = STATUS[c.status];
  const needsYou = c.messages.some((m) => m.type === "evidence" && m.from === "them" && m.status === "pending");
  return (
    <button onClick={onOpen} className="rise" style={{ width: "100%", background: "none", border: "none", borderBottom: `1px solid ${C.hair}`, padding: "13px 16px", display: "flex", alignItems: "center", gap: 12, cursor: "pointer", textAlign: "left" }}>
      <Avatar name={c.name} size={46} dot={st.color} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 1 }}>
          <span style={{ fontFamily: BODY, fontSize: 14.5, fontWeight: 600, color: C.hi }}>{c.name}</span>
          <span style={{ fontFamily: BODY, fontSize: 11, color: C.faint }}>{c.time}</span>
        </div>
        <div style={{ fontFamily: BODY, fontSize: 11.5, color: st.color, fontWeight: 500, marginBottom: 2 }}>{c.title} · £{c.stake}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {needsYou && <span style={{ fontFamily: BODY, fontSize: 10.5, fontWeight: 600, color: C.accentBright, background: `${C.accent}1e`, border: `1px solid ${C.accent}44`, borderRadius: 5, padding: "1px 6px", flexShrink: 0 }}>Verify</span>}
          <span style={{ fontFamily: BODY, fontSize: 12.5, color: c.unread ? C.mid : C.lo, fontWeight: c.unread ? 500 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.lastMessage}</span>
        </div>
      </div>
      {c.unread > 0 && <div style={{ minWidth: 20, height: 20, padding: "0 6px", borderRadius: "50%", background: C.accent, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontSize: 11, fontWeight: 700, color: "#0a0a10", ...TN }}>{c.unread}</div>}
    </button>
  );
}

function ContractsScreen({ contracts, onOpen, openCreate }) {
  const [filter, setFilter] = useState("all");
  const shown = contracts.filter((c) => filter === "all" || c.status === filter);
  const chips = [["all", "All"], ["active", "Active"], ["pending", "Pending"], ["completed", "Done"]];
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <TopBar title="Contracts" right={<button style={iconBtn()} onClick={openCreate}><Plus size={22} color={C.hi} strokeWidth={2} /></button>} />
      <div style={{ display: "flex", gap: 8, padding: "12px 16px", flexShrink: 0, overflowX: "auto" }} className="scroll">
        {chips.map(([k, label]) => (
          <button key={k} onClick={() => setFilter(k)} style={{ flexShrink: 0, padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontFamily: BODY, fontSize: 12.5, fontWeight: 600, background: filter === k ? `${C.accent}1e` : C.inset, color: filter === k ? C.accentBright : C.mid, border: `1px solid ${filter === k ? C.accent + "55" : "transparent"}` }}>{label}</button>
        ))}
      </div>
      <div className="scroll" style={{ flex: 1, overflowY: "auto", paddingBottom: 16 }}>
        {shown.map((c) => <ContractRow key={c.id} c={c} onOpen={() => onOpen(c)} />)}
      </div>
    </div>
  );
}

/* ------------------- contract detail + verify --------------------- */

function EvidenceMessage({ m, partner, onApprove, onDispute }) {
  const mine = m.from === "me";
  const [imgOk, setImgOk] = useState(true);
  let bar;
  if (m.status === "pending" && !mine) {
    bar = (
      <div style={{ display: "flex", borderTop: `1px solid ${C.line}` }}>
        <button onClick={onApprove} style={{ flex: 1, background: "none", border: "none", borderRight: `1px solid ${C.line}`, padding: "11px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, cursor: "pointer", color: C.up, fontFamily: BODY, fontSize: 13, fontWeight: 600 }}><Check size={16} color={C.up} /> Approve</button>
        <button onClick={onDispute} style={{ flex: 1, background: "none", border: "none", padding: "11px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, cursor: "pointer", color: C.down, fontFamily: BODY, fontSize: 13, fontWeight: 600 }}><Flag size={15} color={C.down} /> Dispute</button>
      </div>
    );
  } else {
    const map = {
      verified: { c: C.up, t: mine ? `${partner} verified ✓` : "You verified ✓", I: ShieldCheck },
      pending: { c: C.mid, t: `Awaiting ${partner}'s verification`, I: Clock },
      disputed: { c: C.down, t: mine ? `${partner} disputed — under review` : "You disputed — under review", I: AlertTriangle },
    }[m.status];
    bar = (
      <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 13px", borderTop: `1px solid ${C.line}`, color: map.c, fontFamily: BODY, fontSize: 11.5, fontWeight: 600 }}>
        <map.I size={14} color={map.c} /> {map.t}
      </div>
    );
  }
  return (
    <div style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start" }}>
      <div style={{ width: "82%", background: C.surface, border: `1px solid ${C.line}`, borderRadius: 14, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px 0" }}>
          <span style={{ fontFamily: BODY, fontSize: 10.5, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: C.lo }}>Proof</span>
          <span style={{ fontFamily: BODY, fontSize: 10.5, color: C.faint, ...TN }}>{m.time}</span>
        </div>
        <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10", marginTop: 8, overflow: "hidden", background: C.inset }}>
          {imgOk ? <img src={m.image} alt="" onError={() => setImgOk(false)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /> : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, color: C.lo, fontSize: 12 }}>proof photo</div>}
        </div>
        {m.caption && <div style={{ padding: "9px 12px", fontFamily: BODY, fontSize: 13, color: C.mid, lineHeight: 1.4 }}>{m.caption}</div>}
        {bar}
      </div>
    </div>
  );
}

function DisputeModal({ contract, onClose, onConfirm }) {
  const [reason, setReason] = useState("");
  const first = contract.name.split(" ")[0];
  return (
    <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(3px)", display: "flex", alignItems: "flex-end", zIndex: 30 }}>
      <div className="sheet" style={{ width: "100%", background: C.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22, borderTop: `1px solid ${C.line}`, padding: "8px 18px 26px" }}>
        <div style={{ width: 38, height: 4, borderRadius: 999, background: C.insetHi, margin: "0 auto 16px" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: "50%", background: `${C.down}1c`, display: "flex", alignItems: "center", justifyContent: "center" }}><Flag size={18} color={C.down} /></div>
          <span style={{ fontFamily: DISPLAY, fontSize: 22, fontWeight: 700, color: C.hi }}>Dispute this proof</span>
        </div>
        <div style={{ fontFamily: BODY, fontSize: 13, color: C.mid, lineHeight: 1.55, marginBottom: 14 }}>
          Only dispute proof you believe is genuinely false. {first} is notified, the stake is held, and it's reviewed against your terms. Disputes are rare for a reason — they put a real friendship on the line.
        </div>
        <div style={{ background: C.surfaceAlt, border: `1px solid ${C.line}`, borderRadius: 10, padding: "10px 12px", marginBottom: 14 }}>
          <div style={{ fontFamily: BODY, fontSize: 10, fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", color: C.lo, marginBottom: 4 }}>The terms</div>
          <div style={{ fontFamily: BODY, fontSize: 12.5, color: C.mid, lineHeight: 1.5 }}>{contract.terms}</div>
        </div>
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} placeholder="What's wrong with this proof?" style={{ ...field(), borderRadius: 10, padding: "11px 13px", resize: "none", marginBottom: 14, lineHeight: 1.5 }} />
        <button onClick={() => onConfirm(reason)} style={{ width: "100%", padding: "14px", borderRadius: 12, border: "none", background: C.down, color: "#fff", fontFamily: BODY, fontSize: 14.5, fontWeight: 700, cursor: "pointer", marginBottom: 8 }}>Raise dispute</button>
        <button onClick={onClose} style={{ width: "100%", background: "none", border: "none", color: C.mid, fontFamily: BODY, fontSize: 13.5, fontWeight: 600, padding: "8px 0 0", cursor: "pointer" }}>Cancel</button>
      </div>
    </div>
  );
}

function ChatScreen({ contract, onBack, onUpdate }) {
  const st = STATUS[contract.status];
  const net = contract.you - contract.them;
  const first = contract.name.split(" ")[0];
  const [view, setView] = useState("chat");
  const [draft, setDraft] = useState("");
  const [disputeId, setDisputeId] = useState(null);

  const send = () => {
    if (!draft.trim()) return;
    const text = draft.trim();
    onUpdate((c) => ({ ...c, messages: [...c.messages, { type: "text", id: Date.now(), from: "me", text, time: "now" }], lastMessage: text }));
    setDraft("");
  };
  const approve = (id) => onUpdate((c) => ({ ...c, lastMessage: `You verified ${first}'s proof ✓`, messages: c.messages.map((m) => m.id === id ? { ...m, status: "verified" } : m).concat([{ type: "system", id: Date.now(), text: `You verified ${first}'s proof ✓` }]) }));
  const confirmDispute = (reason) => {
    const id = disputeId; setDisputeId(null);
    onUpdate((c) => ({ ...c, lastMessage: `You disputed ${first}'s proof`, messages: c.messages.map((m) => m.id === id ? { ...m, status: "disputed" } : m).concat([{ type: "system", id: Date.now(), text: `You disputed this proof — under review${reason ? `: "${reason}"` : ""}` }]) }));
  };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", position: "relative" }}>
      <div style={{ height: 54, padding: "0 12px", display: "flex", alignItems: "center", gap: 11, flexShrink: 0, borderBottom: `1px solid ${C.hair}` }}>
        <button onClick={onBack} style={iconBtn()}><ArrowLeft size={22} color={C.hi} /></button>
        <Avatar name={contract.name} size={34} dot={st.color} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: BODY, fontSize: 15, fontWeight: 600, color: C.hi }}>{contract.name}</div>
          <div style={{ fontFamily: BODY, fontSize: 11, color: C.lo, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{contract.title}</div>
        </div>
        <span style={{ fontFamily: BODY, padding: "4px 10px", borderRadius: 7, background: `${st.color}1c`, border: `1px solid ${st.color}50`, fontSize: 10, fontWeight: 600, color: st.color, letterSpacing: "0.04em", textTransform: "uppercase" }}>{st.label}</span>
      </div>

      <div style={{ display: "flex", gap: 6, padding: "12px 14px 8px", flexShrink: 0 }}>
        {[["chat", "Chat"], ["details", "Contract"]].map(([k, label]) => (
          <button key={k} onClick={() => setView(k)} style={{ flex: 1, padding: "8px 0", borderRadius: 9, cursor: "pointer", fontFamily: BODY, fontSize: 12.5, fontWeight: 600, border: `1px solid ${view === k ? C.accent + "55" : C.line}`, background: view === k ? `${C.accent}1a` : "transparent", color: view === k ? C.accentBright : C.mid, transition: "all .15s" }}>{label}</button>
        ))}
      </div>

      {view === "details" ? (
        <div className="scroll" style={{ flex: 1, overflowY: "auto", padding: "6px 16px 24px" }}>
          <div style={{ background: C.surface, borderRadius: 14, padding: 16, marginBottom: 12 }}>
            <div style={{ fontFamily: BODY, fontSize: 10, fontWeight: 600, color: C.lo, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 13 }}>Balance between you</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Stat label="You" value={`+£${contract.you}`} color={C.up} size={26} align="center" />
              <span style={{ fontFamily: BODY, fontSize: 11, color: C.faint, fontWeight: 600 }}>vs</span>
              <Stat label={first} value={`−£${contract.them}`} color={C.down} size={26} align="center" />
            </div>
            <div style={{ marginTop: 14, paddingTop: 13, borderTop: `1px solid ${C.hair}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: BODY, fontSize: 11.5, color: C.lo }}>Net</span>
              <span style={{ fontFamily: DISPLAY, fontSize: 18, fontWeight: 700, color: net >= 0 ? C.up : C.down, ...TN }}>{net >= 0 ? "+" : "−"}£{Math.abs(net)} in your favour</span>
            </div>
          </div>
          <div style={{ background: C.surface, borderRadius: 14, padding: 16, marginBottom: 12 }}>
            <div style={{ fontFamily: BODY, fontSize: 10, fontWeight: 600, color: C.lo, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>Terms</div>
            <div style={{ fontFamily: BODY, fontSize: 13.5, color: C.hi, lineHeight: 1.55 }}>{contract.terms}</div>
          </div>
          <div style={{ background: C.surface, borderRadius: 14, padding: 16, marginBottom: 12 }}>
            <div style={{ fontFamily: BODY, fontSize: 10, fontWeight: 600, color: C.lo, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>Details</div>
            {[["Stake", `£${contract.stake}`], ["Per miss", `£${contract.perMiss}`], ["Proof", contract.cadence], ["Duration", contract.duration], ["Start", contract.start], ["End", contract.end]].map(([k, v], i, arr) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: i < arr.length - 1 ? `1px solid ${C.hair}` : "none" }}>
                <span style={{ fontFamily: BODY, fontSize: 13, color: C.lo }}>{k}</span><span style={{ fontFamily: BODY, fontSize: 13, color: C.hi, fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ background: C.surface, borderRadius: 14, padding: 16 }}>
            <div style={{ fontFamily: BODY, fontSize: 10, fontWeight: 600, color: C.lo, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>History</div>
            {contract.history.map((h, i, arr) => (
              <div key={h.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 0", borderBottom: i < arr.length - 1 ? `1px solid ${C.hair}` : "none" }}>
                <div style={{ width: 7, height: 7, borderRadius: "50%", flexShrink: 0, background: h.dir === "in" ? C.up : h.dir === "out" ? C.down : C.accentBright }} />
                <div style={{ flex: 1 }}><div style={{ fontFamily: BODY, fontSize: 13, color: C.hi }}>{h.event}</div><div style={{ fontFamily: BODY, fontSize: 10.5, color: C.faint, marginTop: 1 }}>{h.date}</div></div>
                {h.amount != null && <span style={{ fontFamily: DISPLAY, fontSize: 15, fontWeight: 700, color: h.dir === "in" ? C.up : C.down, ...TN }}>{h.dir === "in" ? "+" : "−"}£{h.amount}</span>}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="scroll" style={{ flex: 1, overflowY: "auto", padding: "8px 14px 6px", display: "flex", flexDirection: "column", gap: 9 }}>
            {contract.messages.map((m) => {
              if (m.type === "system") return <div key={m.id} style={{ textAlign: "center", margin: "2px 0" }}><span style={{ fontFamily: BODY, fontSize: 11, color: C.lo, background: C.inset, borderRadius: 999, padding: "5px 12px", display: "inline-block" }}>{m.text}</span></div>;
              if (m.type === "evidence") return <EvidenceMessage key={m.id} m={m} partner={first} onApprove={() => approve(m.id)} onDispute={() => setDisputeId(m.id)} />;
              return (
                <div key={m.id} style={{ display: "flex", justifyContent: m.from === "me" ? "flex-end" : "flex-start" }}>
                  <div style={{ maxWidth: "76%", padding: "9px 13px", borderRadius: m.from === "me" ? "15px 15px 5px 15px" : "15px 15px 15px 5px", background: m.from === "me" ? C.accent : C.inset, border: m.from === "me" ? "none" : `1px solid ${C.line}` }}>
                    <div style={{ fontFamily: BODY, fontSize: 13.5, color: m.from === "me" ? "#fff" : C.hi, lineHeight: 1.4 }}>{m.text}</div>
                    <div style={{ fontFamily: BODY, fontSize: 9.5, color: m.from === "me" ? "rgba(255,255,255,0.65)" : C.faint, marginTop: 3, textAlign: "right", ...TN }}>{m.time}</div>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 8, padding: "10px 14px 16px", borderTop: `1px solid ${C.hair}`, flexShrink: 0 }}>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder={`Message ${first}…`} style={{ ...field(), borderRadius: 999, padding: "11px 16px" }} />
            <button onClick={send} style={sendBtn(!!draft.trim())}><Send size={17} color={draft.trim() ? "#fff" : C.faint} /></button>
          </div>
        </>
      )}

      {disputeId && <DisputeModal contract={contract} onClose={() => setDisputeId(null)} onConfirm={confirmDispute} />}
    </div>
  );
}

/* ------------------------ capture (post proof) -------------------- */

function CaptureScreen({ contracts, preselectId, onClose, onPosted }) {
  const due = contracts.filter((c) => c.status === "active" && !c.doneToday);
  const active = contracts.filter((c) => c.status === "active");
  const [pactId, setPactId] = useState(preselectId || null);
  const [step, setStep] = useState(preselectId ? "capture" : "pick");
  const [image, setImage] = useState(null);
  const [caption, setCaption] = useState("");
  const [audience, setAudience] = useState("network");
  const [done, setDone] = useState(false);
  const pact = contracts.find((c) => c.id === pactId);
  const first = pact?.name.split(" ")[0];

  const post = () => {
    onPosted({ pactId, image, caption, audience });
    setDone(true);
  };

  if (done) {
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", background: C.bg }}>
        <TopBar title="Post proof" left={<button style={iconBtn()} onClick={onClose}><X size={22} color={C.hi} /></button>} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 40px 60px", gap: 16, textAlign: "center" }}>
          <div className="pop" style={{ width: 72, height: 72, borderRadius: "50%", background: `${C.up}1c`, border: `1.5px solid ${C.up}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Check size={34} color={C.up} strokeWidth={2.5} /></div>
          <div style={{ fontFamily: DISPLAY, fontSize: 26, fontWeight: 700, color: C.hi }}>Proof posted</div>
          <div style={{ fontFamily: BODY, fontSize: 13.5, color: C.mid, lineHeight: 1.55 }}>
            Sent to {first} to verify{audience === "partner" ? "." : " · added to your feed."} Your streak ticks up the moment they approve.
          </div>
          <button onClick={onClose} style={{ ...primaryBtn(true), width: "auto", padding: "13px 26px", marginTop: 4 }}>{audience === "partner" ? "Done" : "See your feed"}</button>
        </div>
      </div>
    );
  }

  if (step === "pick") {
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", background: C.bg }}>
        <TopBar title="Post proof" left={<button style={iconBtn()} onClick={onClose}><X size={22} color={C.hi} /></button>} />
        <div className="scroll" style={{ flex: 1, overflowY: "auto", padding: "16px 16px 24px" }}>
          <div style={{ fontFamily: DISPLAY, fontSize: 26, fontWeight: 700, color: C.hi, marginBottom: 4 }}>Which pact?</div>
          <div style={{ fontFamily: BODY, fontSize: 13, color: C.mid, marginBottom: 18 }}>{due.length ? `${due.length} due today.` : "You're all caught up today."}</div>
          {(due.length ? due : active).map((c) => {
            const f = c.name.split(" ")[0];
            return (
              <button key={c.id} onClick={() => { setPactId(c.id); setStep("capture"); }} style={{ width: "100%", background: C.surface, border: `1px solid ${C.line}`, borderRadius: 14, padding: "13px 14px", marginBottom: 10, display: "flex", alignItems: "center", gap: 12, cursor: "pointer", textAlign: "left" }}>
                <Avatar name={c.name} size={42} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: BODY, fontSize: 14, fontWeight: 600, color: C.hi }}>{c.title}</div>
                  {c.doneToday ? <div style={{ fontFamily: BODY, fontSize: 11.5, color: C.up, marginTop: 2 }}>Done today ✓</div>
                    : <div style={{ fontFamily: BODY, fontSize: 11.5, color: C.down, marginTop: 2 }}>due in <Countdown target={c.dueAt} style={{ fontWeight: 700 }} /> · or pay {f} £{c.perMiss}</div>}
                </div>
                <ChevronRight size={18} color={C.faint} />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // capture
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: C.bg }}>
      <TopBar title="Post proof" left={<button style={iconBtn()} onClick={onClose}><X size={22} color={C.hi} /></button>}
        right={pact && !pact.doneToday ? <Countdown target={pact.dueAt} style={{ fontFamily: BODY, fontSize: 12.5, fontWeight: 700, color: C.down }} /> : null} />
      <div className="scroll" style={{ flex: 1, overflowY: "auto", padding: "14px 16px 24px" }}>
        <button onClick={() => setStep("pick")} style={{ background: "none", border: "none", color: C.mid, fontFamily: BODY, fontSize: 12.5, fontWeight: 600, padding: 0, marginBottom: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}><ChevronLeft size={15} color={C.mid} /> Choose another pact</button>

        {/* terms reminder */}
        <div style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 14, padding: "13px 14px", marginBottom: 16, display: "flex", gap: 11 }}>
          <Avatar name={pact?.name} size={38} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: BODY, fontSize: 13.5, fontWeight: 600, color: C.hi }}>{pact?.title}</div>
            <div style={{ fontFamily: BODY, fontSize: 11.5, color: C.mid, marginTop: 3, lineHeight: 1.45 }}>{pact?.terms}</div>
          </div>
        </div>

        {/* photo */}
        {!image ? (
          <button onClick={() => setImage(IMG.gym)} style={{ width: "100%", aspectRatio: "16 / 10", borderRadius: 14, border: `1.5px dashed ${C.line}`, background: C.surfaceAlt, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 9, cursor: "pointer", marginBottom: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: "50%", background: `${C.accent}1c`, display: "flex", alignItems: "center", justifyContent: "center" }}><Camera size={24} color={C.accentBright} /></div>
            <span style={{ fontFamily: BODY, fontSize: 14, fontWeight: 600, color: C.hi }}>Add today's proof</span>
            <span style={{ fontFamily: BODY, fontSize: 11.5, color: C.lo }}>a photo with the clock visible</span>
          </button>
        ) : (
          <div style={{ position: "relative", marginBottom: 14 }}>
            <img src={image} alt="" style={{ width: "100%", aspectRatio: "16 / 10", objectFit: "cover", borderRadius: 14, display: "block" }} />
            <button onClick={() => setImage(null)} style={{ position: "absolute", top: 10, right: 10, background: "rgba(8,8,10,0.72)", backdropFilter: "blur(6px)", border: `1px solid ${C.line}`, borderRadius: 8, padding: "6px 11px", fontFamily: BODY, fontSize: 12, fontWeight: 600, color: C.hi, cursor: "pointer" }}>Retake</button>
          </div>
        )}

        <Field label="Caption">
          <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Say something…" style={{ ...field(), borderRadius: 10, padding: "11px 13px" }} />
        </Field>

        <Field label="Who sees it">
          <div style={{ display: "flex", gap: 8 }}>
            {[["network", "My Network"], ["public", "Public"], ["partner", `Only ${first}`]].map(([k, label]) => (
              <button key={k} onClick={() => setAudience(k)} style={{ flex: 1, padding: "9px 0", borderRadius: 9, cursor: "pointer", fontFamily: BODY, fontSize: 11.5, fontWeight: 600, border: `1px solid ${audience === k ? C.accent + "55" : C.line}`, background: audience === k ? `${C.accent}1a` : C.inset, color: audience === k ? C.accentBright : C.mid }}>{label}</button>
            ))}
          </div>
        </Field>

        <button onClick={post} disabled={!image} style={primaryBtn(!!image)}>Post proof{pact ? ` · ${first} verifies` : ""}</button>
      </div>
    </div>
  );
}

/* ----------------------------- profile ---------------------------- */

function Toggle({ on, onClick }) {
  return (
    <button onClick={onClick} style={{ width: 42, height: 25, borderRadius: 999, border: "none", cursor: "pointer", background: on ? C.accent : C.insetHi, position: "relative", transition: "background .18s", flexShrink: 0 }}>
      <span style={{ position: "absolute", top: 3, left: on ? 20 : 3, width: 19, height: 19, borderRadius: "50%", background: "#fff", transition: "left .18s" }} />
    </button>
  );
}
function ListRow({ icon, label, value, chevron, right, last }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 13, padding: "14px 16px", borderBottom: last ? "none" : `1px solid ${C.hair}` }}>
      <div style={{ width: 30, display: "flex", justifyContent: "center", color: C.mid }}>{icon}</div>
      <span style={{ flex: 1, fontFamily: BODY, fontSize: 14, color: C.hi }}>{label}</span>
      {value && <span style={{ fontFamily: BODY, fontSize: 13.5, color: C.mid, ...TN }}>{value}</span>}
      {right}
      {chevron && <ChevronRight size={18} color={C.faint} />}
    </div>
  );
}
function ProfileScreen() {
  const [autopay, setAutopay] = useState(true);
  const tiles = [
    { label: "Current streak", value: "14", color: C.hi },
    { label: "Kept rate", value: "96%", color: C.up },
    { label: "Active pacts", value: "4", color: C.hi },
    { label: "Lifetime net", value: "+£340", color: C.up },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <TopBar title="Profile" right={<button style={iconBtn()}><Settings size={20} color={C.hi} strokeWidth={1.9} /></button>} />
      <div className="scroll" style={{ flex: 1, overflowY: "auto", paddingBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 16px 16px" }}>
          <Avatar name="You" size={62} />
          <div>
            <div style={{ fontFamily: DISPLAY, fontSize: 24, fontWeight: 700, color: C.hi, lineHeight: 1.1 }}>Nafay</div>
            <div style={{ fontFamily: BODY, fontSize: 12.5, color: C.lo, marginTop: 2 }}>@nafay · joined Mar 2026</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, background: C.hair, borderTop: `1px solid ${C.hair}`, borderBottom: `1px solid ${C.hair}` }}>
          {tiles.map((t) => <div key={t.label} style={{ background: C.bg, padding: "15px 16px" }}><Stat label={t.label} value={t.value} color={t.color} size={23} /></div>)}
        </div>
        <div style={{ padding: "20px 16px 8px" }}>
          <div style={{ fontFamily: BODY, fontSize: 10.5, fontWeight: 600, color: C.lo, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>Wallet</div>
          <div style={{ background: C.surface, borderRadius: 14, padding: "16px 18px" }}>
            <div style={{ fontFamily: BODY, fontSize: 11.5, color: C.mid, marginBottom: 4 }}>Available balance</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 38, fontWeight: 800, color: C.hi, lineHeight: 1, letterSpacing: "0.01em", ...TN }}>£40.00</div>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}><button style={outlineBtn()}>Top up</button><button style={outlineBtn()}>Withdraw</button></div>
          </div>
        </div>
        <div style={{ padding: "16px 16px 8px" }}>
          <div style={{ fontFamily: BODY, fontSize: 10.5, fontWeight: 600, color: C.lo, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>Payments</div>
          <div style={{ background: C.surface, borderRadius: 14, overflow: "hidden" }}>
            <ListRow icon={<CreditCard size={19} strokeWidth={1.9} />} label="Payment method" value="Visa •••• 4242" chevron />
            <ListRow icon={<Wallet size={19} strokeWidth={1.9} />} label="Payout account" value="Monzo •••• 8891" chevron />
            <ListRow icon={<ShieldCheck size={19} strokeWidth={1.9} />} label="Auto-pay when you miss" right={<Toggle on={autopay} onClick={() => setAutopay(!autopay)} />} last />
          </div>
          <div style={{ fontFamily: BODY, fontSize: 11.5, color: C.faint, padding: "10px 4px 0", lineHeight: 1.5 }}>With auto-pay on, a missed proof settles instantly — the stake moves to your partner, no chasing.</div>
        </div>
        <div style={{ padding: "12px 16px 8px" }}>
          <div style={{ background: C.surface, borderRadius: 14, overflow: "hidden" }}>
            <ListRow icon={<Users size={19} strokeWidth={1.9} />} label="Settled this month" value="£25 · 3 pacts" last />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ shell ----------------------------- */

const STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap');
.scroll::-webkit-scrollbar{ width:0; height:0; }
.scroll{ scrollbar-width:none; }
input::placeholder, textarea::placeholder{ color:${C.faint}; }
@keyframes riseIn{ from{ opacity:0; transform:translateY(8px);} to{ opacity:1; transform:none;} }
@keyframes popIn{ 0%{ opacity:0; transform:scale(.7);} 60%{ transform:scale(1.07);} 100%{ opacity:1; transform:scale(1);} }
@keyframes sheetUp{ from{ transform:translateY(100%);} to{ transform:none;} }
@keyframes pulse{ 0%,100%{ opacity:.55; transform:scale(1);} 50%{ opacity:1; transform:scale(1.08);} }
.rise{ animation:riseIn .4s cubic-bezier(.2,.7,.3,1) both; }
.pop{ animation:popIn .5s cubic-bezier(.2,.8,.3,1.2) both; }
.sheet{ animation:sheetUp .28s cubic-bezier(.2,.8,.3,1) both; }
.pulse{ animation:pulse 1.3s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce){ .rise,.pop,.sheet,.pulse{ animation:none; } }
`;

const NAV = [
  { id: "home", label: "Home", Icon: Home },
  { id: "post", label: "Post", Icon: Camera },
  { id: "contracts", label: "Contracts", Icon: Users },
  { id: "profile", label: "Profile", Icon: User },
];

export default function App() {
  const [tab, setTab] = useState("home");
  const [overlay, setOverlay] = useState(null); // null | 'create' | 'post'
  const [capturePre, setCapturePre] = useState(null);
  const [contracts, setContracts] = useState(SEED);
  const [feed, setFeed] = useState(SEED_FEED);
  const [selectedId, setSelectedId] = useState(null);
  const selected = contracts.find((c) => c.id === selectedId) || null;

  const updateContract = (id, fn) => setContracts((cs) => cs.map((c) => (c.id === id ? fn(c) : c)));

  const dueP = contracts
    .filter((c) => c.status === "active" && !c.doneToday && c.dueAt)
    .sort((a, b) => a.dueAt - b.dueAt)[0] || null;

  const createPact = ({ friend, type, duration, cadence, terms, stake }) => {
    const pact = {
      id: `c${Date.now()}`, name: friend, lastMessage: "Pact proposed · awaiting their signature", time: "now", unread: 0,
      title: type ? `${type} · ${duration}` : "New pact",
      terms: terms.trim() || "(no terms set)", stake: Number(stake) || 0, perMiss: Number(stake) || 0, cadence, duration,
      start: "Today", end: "—", status: "pending", you: 0, them: 0, streak: 0, doneToday: true,
      history: [{ id: "h1", event: `Pact proposed · awaiting ${friend.split(" ")[0]}`, date: "Today" }],
      messages: [{ type: "text", id: "m1", from: "me", text: `Sent you a ${type.toLowerCase()} pact — £${stake} a miss. You in?`, time: "now" }],
    };
    setContracts((prev) => [pact, ...prev]);
  };

  const postProof = ({ pactId, image, caption, audience }) => {
    const c = contracts.find((x) => x.id === pactId);
    if (!c) return;
    const first = c.name.split(" ")[0];
    const newStreak = (c.streak || 0) + 1;
    updateContract(pactId, (cc) => ({
      ...cc, doneToday: true, streak: newStreak, lastMessage: `You posted proof — awaiting ${first}`,
      messages: [...cc.messages, { type: "evidence", id: Date.now(), from: "me", image: image || IMG.gym, caption: caption || "", time: "now", status: "pending" }],
    }));
    if (audience !== "partner") {
      setFeed((f) => [{
        type: "evidence", id: `f${Date.now()}`, author: "You", contract: c.title, at: "Just now", title: caption || "Daily proof posted.",
        image: image || IMG.gym, streak: newStreak, stake: c.stake, perMiss: c.perMiss, net: c.you - c.them, upreps: 0, faces: [], comments: [],
      }, ...f]);
    }
  };

  const openCapture = (id) => { setSelectedId(null); setCapturePre(id || null); setOverlay("post"); };
  const openChat = (c) => { setSelectedId(c.id); if (c.unread) updateContract(c.id, (x) => ({ ...x, unread: 0 })); };
  const onNav = (id) => {
    if (id === "post") { openCapture(null); }
    else if (id === "create") { setOverlay("create"); }
    else { setOverlay(null); setSelectedId(null); setTab(id); }
  };
  const closeOverlay = () => { setOverlay(null); setCapturePre(null); };
  const showNav = !selected && !overlay;

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#000", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, padding: 16, boxSizing: "border-box" }}>
      <style>{STYLE}</style>
      <div style={{ width: "100%", maxWidth: 392, height: "min(844px, calc(100vh - 32px))", background: C.bg, borderRadius: 30, position: "relative", overflow: "hidden", border: "1px solid rgba(255,255,255,0.09)", boxShadow: "0 30px 80px rgba(0,0,0,0.7)", display: "flex", flexDirection: "column" }}>
        {/* status bar */}
        <div style={{ padding: "11px 22px 4px", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
          <span style={{ fontFamily: DISPLAY, fontSize: 14, fontWeight: 600, color: C.hi, ...TN }}>9:41</span>
          <div style={{ width: 84, height: 22, background: "#000", borderRadius: 999 }} />
          <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
            <div style={{ width: 17, height: 11, borderRadius: 3, border: `1.5px solid ${C.hi}`, position: "relative" }}>
              <div style={{ position: "absolute", right: -3, top: "50%", transform: "translateY(-50%)", width: 2, height: 4, background: C.hi, borderRadius: 1 }} />
              <div style={{ margin: 1.5, height: "calc(100% - 3px)", width: "70%", background: C.up, borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* screen */}
        <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          {overlay === "create" ? (
            <CreateScreen onClose={closeOverlay} onCreate={createPact} goContracts={() => { closeOverlay(); setTab("contracts"); }} />
          ) : overlay === "post" ? (
            <CaptureScreen contracts={contracts} preselectId={capturePre} onClose={() => { closeOverlay(); setTab("home"); }} onPosted={postProof} />
          ) : selected ? (
            <ChatScreen contract={selected} onBack={() => setSelectedId(null)} onUpdate={(fn) => updateContract(selected.id, fn)} />
          ) : tab === "home" ? (
            <HomeScreen feed={feed} dueP={dueP} onPost={openCapture} />
          ) : tab === "contracts" ? (
            <ContractsScreen contracts={contracts} onOpen={openChat} openCreate={() => setOverlay("create")} />
          ) : (
            <ProfileScreen />
          )}
        </div>

        {/* bottom nav — Strava style */}
        {showNav && (
          <div style={{ display: "flex", borderTop: `1px solid ${C.line}`, background: C.bg, paddingBottom: 8, flexShrink: 0 }}>
            {NAV.map(({ id, label, Icon }) => {
              const active = id === tab && !overlay;
              const col = active ? C.accentBright : C.faint;
              return (
                <button key={id} onClick={() => onNav(id)} style={{ flex: 1, background: "none", border: "none", cursor: "pointer", padding: "9px 0 4px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <Icon size={id === "post" ? 25 : 23} strokeWidth={active ? 2.2 : 1.9} color={col} />
                  <span style={{ fontFamily: BODY, fontSize: 10, fontWeight: active ? 600 : 500, color: col, letterSpacing: "0.01em" }}>{label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------- style atoms -------------------------- */

function actionBtn(color) { return { flex: 1, background: "none", border: "none", cursor: "pointer", padding: "11px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, color, fontFamily: BODY, fontSize: 13, fontWeight: 600 }; }
function field() { return { flex: 1, background: C.inset, border: `1px solid ${C.line}`, borderRadius: 9, padding: "9px 12px", color: C.hi, fontFamily: BODY, fontSize: 13, outline: "none", boxSizing: "border-box" }; }
function smallBtn(active) { return { background: active ? C.accent : C.inset, color: active ? "#fff" : C.faint, border: "none", borderRadius: 9, padding: "9px 14px", fontFamily: BODY, fontSize: 12.5, fontWeight: 600, cursor: active ? "pointer" : "default" }; }
function selectBtn(filled) { return { width: "100%", background: C.inset, border: `1px solid ${C.line}`, borderRadius: 11, padding: "13px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", color: filled ? C.hi : C.lo, fontFamily: BODY, fontSize: 14, boxSizing: "border-box" }; }
function selectMenu() { return { marginTop: 6, background: C.inset, border: `1px solid ${C.line}`, borderRadius: 11, overflow: "hidden" }; }
function menuRow() { return { width: "100%", background: "transparent", border: "none", borderBottom: `1px solid ${C.hair}`, padding: "12px 14px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", color: C.hi, fontFamily: BODY, fontSize: 14, textAlign: "left" }; }
function primaryBtn(active) { return { width: "100%", padding: "15px", borderRadius: 12, border: "none", background: active ? C.accent : C.inset, color: active ? "#fff" : C.faint, fontFamily: BODY, fontSize: 15, fontWeight: 700, cursor: active ? "pointer" : "not-allowed", boxShadow: active ? `0 8px 22px ${C.accent}44` : "none", transition: "all .2s" }; }
function outlineBtn() { return { flex: 1, background: "transparent", border: `1px solid ${C.accent}66`, borderRadius: 10, padding: "11px 0", color: C.accentBright, fontFamily: BODY, fontSize: 13.5, fontWeight: 600, cursor: "pointer" }; }
function sendBtn(active) { return { width: 42, height: 42, borderRadius: "50%", flexShrink: 0, border: "none", background: active ? C.accent : C.inset, display: "flex", alignItems: "center", justifyContent: "center", cursor: active ? "pointer" : "default", boxShadow: active ? `0 6px 16px ${C.accent}44` : "none" }; }

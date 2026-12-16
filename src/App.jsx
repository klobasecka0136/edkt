import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  BookOpen, CalendarDays, ClipboardCheck, GraduationCap, LayoutDashboard,
  LogOut, Mail, Menu, Settings, Users, X, Bell, Search, ChevronRight
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

const menu = [
  ["Přehled", "/", LayoutDashboard],
  ["Známky", "/znamky", GraduationCap],
  ["Docházka", "/dochazka", ClipboardCheck],
  ["Rozvrh", "/rozvrh", CalendarDays],
  ["Úkoly", "/ukoly", BookOpen],
  ["Zprávy", "/zpravy", Mail],
  ["Uživatelé", "/uzivatele", Users],
  ["Nastavení", "/nastaveni", Settings],
];

const demoStats = [
  { label: "Průměr", value: "1,8", note: "Ukázková hodnota" },
  { label: "Docházka", value: "96 %", note: "Ukázková hodnota" },
  { label: "Úkoly", value: "4", note: "K vypracování" },
  { label: "Zprávy", value: "2", note: "Nepřečtené · ukázka" },
];

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!isSupabaseConfigured) {
      setError("Nejdříve nastav Supabase podle README.md a souboru .env.example.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setBusy(false);
    if (!error) onLogin();
  }

  return <main className="login-wrap">
    <form className="login-card" onSubmit={submit}>
      <div className="brand-mark"><GraduationCap size={28}/></div>
      <p className="eyebrow">ŠKOLNÍ INFORMAČNÍ SYSTÉM</p>
      <h1>Přihlášení</h1>
      <p className="muted">Přihlas se školním účtem.</p>
      <label>E-mail<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="jmeno@skola.cz"/></label>
      <label>Heslo<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/></label>
      {error && <div className="alert">{error}</div>}
      <button className="primary full" disabled={busy}>{busy ? "Přihlašuji…" : "Přihlásit se"}</button>
      <p className="tiny muted">Účty se vytvářejí v administraci Supabase. Veřejná registrace není zapnutá.</p>
    </form>
  </main>;
}

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [active, setActive] = useState("/");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [section, setSection] = useState("Přehled");

  useEffect(() => {
    if (!isSupabaseConfigured) { setLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  async function logout() { await supabase?.auth.signOut(); setSession(null); }

  if (loading) return <div className="loading">Načítání…</div>;
  if (!session) return <Login onLogin={()=>{}} />;

  const userEmail = session.user.email || "Uživatel";
  const current = menu.find(x=>x[1]===active)?.[0] || section;

  return <div className="app-shell">
    {mobileOpen && <button className="scrim" onClick={()=>setMobileOpen(false)} aria-label="Zavřít menu"/>}
    <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
      <div className="brand"><div className="brand-mark"><GraduationCap/></div><div><strong>ŠkolaOnline</strong><small>INFORMAČNÍ SYSTÉM</small></div><button className="icon-btn mobile-close" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="school-label">HLAVNÍ MENU</div>
      <nav>{menu.map(([label,path,Icon])=><NavLink key={path} to={path} onClick={()=>{setActive(path);setSection(label);setMobileOpen(false)}} className={active===path?"nav-item selected":"nav-item"}><Icon size={18}/><span>{label}</span>{label==="Zprávy"&&<i className="dot"/>}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="avatar">{userEmail.slice(0,1).toUpperCase()}</div><div className="user-meta"><strong>{userEmail.split("@")[0]}</strong><small>{userEmail}</small></div><button className="icon-btn" onClick={logout} title="Odhlásit"><LogOut size={17}/></button></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">Škola <ChevronRight size={15}/> <strong>{current}</strong></div><div className="top-actions"><button className="icon-btn" title="Hledat"><Search/></button><button className="icon-btn notification" title="Upozornění"><Bell/></button><span className="top-avatar">{userEmail.slice(0,1).toUpperCase()}</span></div></header>
      <div className="content">
        <div className="welcome-row"><div><p className="eyebrow">STŘEDA · ŠKOLNÍ PORTÁL</p><h1>{current}</h1><p className="muted">Vítej ve školním informačním systému.</p></div><div className="date-chip"><CalendarDays size={17}/> Školní rok 2026/2027</div></div>
        {active==="/" ? <>
          <div className="stats-grid">{demoStats.map(s=><article className="stat-card" key={s.label}><p>{s.label}</p><strong>{s.value}</strong><small>{s.note}</small></article>)}</div>
          <div className="two-col">
            <section className="panel"><div className="panel-head"><div><h2>Dnešní rozvrh</h2><p className="muted">Ukázkový rozvrh – nahraď školními daty</p></div><CalendarDays className="panel-icon"/></div>
              {[["08:00","Matematika","Učebna 204","2. hodina"],["09:00","Český jazyk","Učebna 112","3. hodina"],["10:00","Anglický jazyk","Učebna 305","4. hodina"]].map((r,i)=><div className="schedule-row" key={r[1]}><strong>{r[0]}</strong><div><b>{r[1]}</b><small>{r[2]}</small></div><span>{r[3]}</span></div>)}
            </section>
            <section className="panel"><div className="panel-head"><div><h2>Co je nového</h2><p className="muted">Ukázková oznámení</p></div><Bell className="panel-icon"/></div>
              <div className="notice"><span className="notice-icon purple"><BookOpen/></span><div><b>Nový domácí úkol</b><p>Anglický jazyk · pracovní list</p><small>Dnes · demonstrační data</small></div></div>
              <div className="notice"><span className="notice-icon blue"><Mail/></span><div><b>Informace od školy</b><p>Aktuality a organizační pokyny</p><small>Včera · demonstrační data</small></div></div>
            </section>
          </div>
          <div className="info-banner"><div><b>Začínáme</b><p>Napoj databázi Supabase a vytvoř uživatelské účty. Postup najdeš v README.md.</p></div><ChevronRight/></div>
        </> : <section className="panel placeholder"><div className="placeholder-icon"><BookOpen size={25}/></div><h2>{current}</h2><p>Tento modul je připravený jako místo pro další vývoj. Datové tabulky a bezpečnostní pravidla doplň podle návodu v README.md.</p><span className="tag">PŘIPRAVENÝ MODUL · DEMO</span></section>}
        <footer>ŠkolaOnline <span>·</span> Základní projekt · {new Date().getFullYear()}</footer>
      </div>
    </main>
  </div>;
}

export default App;
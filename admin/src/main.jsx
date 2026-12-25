// import React,{useEffect,useMemo,useState,useCallback} from 'react';
// import {createRoot} from 'react-dom/client';
// import {CarFront,LayoutDashboard,Users,CalendarDays,MessageSquare,Star,Tag,Layers,Newspaper,Menu,X,ExternalLink,LogOut,ChevronRight,ShieldCheck,Eye,EyeOff,LockKeyhole,Mail,CheckCircle2,PanelLeftClose} from 'lucide-react';
// import {createApi} from './api.js';
// import {Dashboard,Management} from './pages.jsx';
// import { CMS, cmsSections } from './cms.jsx';
// import {Button,ErrorBox} from './ui.jsx';
// import './styles.css';
// const API=import.meta.env.VITE_API_URL||'http://localhost:5000/api';
// const WEBSITE=import.meta.env.VITE_WEBSITE_URL||'http://localhost:3000';
// const sections=[{label:'Overview',items:[['dashboard','Dashboard',LayoutDashboard]]},{label:'Marketplace',items:[['vehicles','Vehicles',CarFront],['brands','Brands',Tag],['categories','Categories',Layers]]},{label:'Operations',items:[['users','Users & dealers',Users],['bookings','Rental bookings',CalendarDays],['enquiries','Enquiries',MessageSquare],['reviews','Reviews',Star]]},{label:'Content',items:[['blog','Blog posts',Newspaper]]},...cmsSections];
// const routes=sections.flatMap(s=>s.items);function getRoute(){const [path,query='']=window.location.hash.replace(/^#\/?/,'').split('?');return {kind:routes.some(r=>r[0]===path)?path:'dashboard',status:new URLSearchParams(query).get('status')||''};}
// function Brand(){return <div className="brand"><span className="brand-mark"><CarFront size={26} strokeWidth={2.3}/></span><div><strong>shashtra<span>EV</span></strong><small>ADMIN CONSOLE</small></div></div>}
// function Login({onLogin,notice}){const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[visible,setVisible]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');async function submit(e){e.preventDefault();if(busy)return;setBusy(true);setError('');try{const api=createApi(API);const result=await api('/auth/login',{method:'POST',body:{email:email.trim(),password}});if(result.data?.user?.role!=='admin'||!result.data.user.active||!result.data.token)throw new Error('This console is restricted to active administrator accounts.');const authenticated=createApi(API,{token:result.data.token});const me=await authenticated('/auth/me');if(me.data?.role!=='admin'||!me.data.active)throw new Error('Administrator access required.');onLogin({token:result.data.token,user:me.data});}catch(e){setError(e.message);}finally{setBusy(false);setPassword('');}}
// return <div className="login-layout"><aside className="login-art"><Brand/><div className="login-art-content"><div className="art-tag"><ShieldCheck size={18}/> MARKETPLACE MANAGEMENT</div><h1>Drive your business forward.</h1><p>Manage vehicles, customers and rentals from one connected workspace.</p><div className="art-card"><CarFront size={30}/><div><strong>Inventory & operations</strong><small>One console. Real-time database records.</small></div></div><div className="art-orb"/></div><span className="login-version">SHASHTRAEV / ADMIN V3.0</span></aside><main className="login-main"><div className="login-card"><div className="mobile-brand"><Brand/></div><span className="login-lock"><LockKeyhole size={25}/></span><h2>Welcome back</h2><p>Sign in with your administrator account.</p><ErrorBox message={error||notice}/><form onSubmit={submit}><label htmlFor="email">Email address</label><div className="login-input"><Mail size={19}/><input id="email" type="email" autoComplete="username" placeholder="admin@example.com" required value={email} onChange={e=>setEmail(e.target.value)} disabled={busy}/></div><label htmlFor="password">Password</label><div className="login-input"><LockKeyhole size={19}/><input id="password" type={visible?'text':'password'} autoComplete="current-password" placeholder="Enter your password" required value={password} onChange={e=>setPassword(e.target.value)} disabled={busy}/><button type="button" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button></div><Button type="submit" variant="primary" busy={busy}>Sign in <ChevronRight size={18}/></Button></form><p className="login-help">Use the admin credentials configured in Phase 2. This panel does not allow public registration.</p><a href={WEBSITE} target="_blank" rel="noreferrer">Open customer website <ExternalLink size={15}/></a></div></main></div>}
// function App(){const [session,setSession]=useState(null),[notice,setNotice]=useState(''),[route,setRoute]=useState(getRoute),[drawer,setDrawer]=useState(false),[toast,setToast]=useState('');useEffect(()=>{const f=()=>{setRoute(getRoute());setDrawer(false);};window.addEventListener('hashchange',f);return()=>window.removeEventListener('hashchange',f);},[]);useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(''),4500);return()=>clearTimeout(timer);},[toast]);const logout=useCallback((expired=false)=>{setSession(null);setDrawer(false);setNotice(expired?'Your session has expired or been revoked. Sign in again.':'');setToast('');},[]);const api=useMemo(()=>createApi(API,{token:session?.token,onUnauthorized:()=>logout(true)}),[session?.token,logout]);if(!session)return <Login notice={notice} onLogin={s=>{setNotice('');setSession(s);}}/>;const current=routes.find(r=>r[0]===route.kind);return <div className="shell"><a href="#main-content" className="skip" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus();}}>Skip to content</a>{drawer&&<button className="backdrop" aria-label="Close navigation" onClick={()=>setDrawer(false)}/>}<aside className={`sidebar ${drawer?'open':''}`}><div className="sidebar-head"><Brand/><button className="mobile-close" aria-label="Close menu" onClick={()=>setDrawer(false)}><X size={22}/></button></div><div className="workspace"><div className="workspace-icon">A</div><div><strong>ShashtraEV</strong><small>Marketplace workspace</small></div><ShieldCheck size={17}/></div><nav aria-label="Admin navigation">{sections.map(s=><div className="nav-group" key={s.label}><p>{s.label}</p>{s.items.map(([id,label,Icon])=><a key={id} href={`#/${id}`} className={route.kind===id?'selected':''} aria-current={route.kind===id?'page':undefined}><Icon size={19}/><span>{label}</span>{route.kind===id&&<ChevronRight size={15}/>}</a>)}</div>)}</nav><div className="sidebar-bottom"><a href={WEBSITE} target="_blank" rel="noreferrer"><ExternalLink size={17}/> View website <ChevronRight size={15}/></a><button onClick={()=>logout()}><LogOut size={17}/> Sign out</button><small>ShashtraEV Admin · v3.0.0</small></div></aside><div className="workspace-main"><header className="topbar"><div className="breadcrumb"><button className="menu-toggle" aria-label="Open navigation" aria-expanded={drawer} onClick={()=>setDrawer(true)}><Menu size={23}/></button><span>Workspace</span><ChevronRight size={15}/><strong>{current[1]}</strong></div><div className="profile"><span className="admin-label"><ShieldCheck size={15}/> Administrator</span><span className="avatar">{session.user.name?.slice(0,1).toUpperCase()||'A'}</span><div><strong>{session.user.name}</strong><small>Admin account</small></div><button className="logout-icon" aria-label="Sign out" onClick={()=>logout()}><LogOut size={19}/></button></div></header><main id="main-content" tabIndex={-1} className="content">{route.kind==='dashboard'?<Dashboard api={api}/>:route.kind.startsWith("cms-")?<CMS api={api} apiBase={API} kind={route.kind} notify={setToast}/>:<Management key={`${route.kind}:${route.status}`} api={api} kind={route.kind} initialStatus={route.status} notify={setToast}/>}<footer className="footer">© {new Date().getFullYear()} ShashtraEV · Administration workspace <span>Phase 2 API integration</span></footer></main></div>{toast&&<div className="toast" role="status"><CheckCircle2 size={21}/><span>{toast}</span><button aria-label="Dismiss notification" onClick={()=>setToast('')}><X size={18}/></button></div>}</div>}
// createRoot(document.getElementById('root')).render(<App/>);


import React, { useEffect, useMemo, useState, useCallback } from "react";
import { createRoot } from "react-dom/client";
import {
  CarFront,
  LayoutDashboard,
  Users,
  CalendarDays,
  MessageSquare,
  Star,
  Tag,
  Layers,
  Newspaper,
  Menu,
  X,
  ExternalLink,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  CheckCircle2,
  PanelLeftClose,
} from "lucide-react";
import { createApi } from "./api.js";
import { Dashboard, Management } from "./pages.jsx";
import { CMS, cmsSections } from "./cms.jsx";
import { Button, ErrorBox } from "./ui.jsx";
import "./styles.css";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const WEBSITE = import.meta.env.VITE_WEBSITE_URL || "http://localhost:3000";
const sections = [
  { label: "Overview", items: [["dashboard", "Dashboard", LayoutDashboard]] },
  {
    label: "Marketplace",
    items: [
      ["vehicles", "Vehicles", CarFront],
      ["brands", "Brands", Tag],
      ["categories", "Categories", Layers],
    ],
  },
  {
    label: "Operations",
    items: [
      ["users", "Users & dealers", Users],
      ["bookings", "Rental bookings", CalendarDays],
      ["enquiries", "Enquiries", MessageSquare],
      ["reviews", "Reviews", Star],
    ],
  },
  { label: "Content", items: [["blog", "Blog posts", Newspaper]] },
  ...cmsSections,
];
const routes = sections.flatMap((s) => s.items);
function getRoute() {
  const [path, query = ""] = window.location.hash
    .replace(/^#\/?/, "")
    .split("?");
  return {
    kind: routes.some((r) => r[0] === path) ? path : "dashboard",
    status: new URLSearchParams(query).get("status") || "",
  };
}
function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark">
        <CarFront size={26} strokeWidth={2.3} />
      </span>
      <div>
        <strong>
          shashtra<span>EV</span>
        </strong>
        <small>ADMIN CONSOLE</small>
      </div>
    </div>
  );
}
function Login({ onLogin, notice }) {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [visible, setVisible] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const api = createApi(API);
      const result = await api("/auth/login", {
        method: "POST",
        body: { email: email.trim(), password },
      });
      if (
        result.data?.user?.role !== "admin" ||
        !result.data.user.active ||
        !result.data.token
      )
        throw new Error(
          "This console is restricted to active administrator accounts.",
        );
      const authenticated = createApi(API, { token: result.data.token });
      const me = await authenticated("/auth/me");
      if (me.data?.role !== "admin" || !me.data.active)
        throw new Error("Administrator access required.");
      onLogin({ token: result.data.token, user: me.data });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      setPassword("");
    }
  }
  return (
    <div className="login-layout">
      <aside className="login-art">
        <Brand />
        <div className="login-art-content">
          <div className="art-tag">
            <ShieldCheck size={18} /> MARKETPLACE MANAGEMENT
          </div>
          <h1>Drive your business forward.</h1>
          <p>
            Manage vehicles, customers and rentals from one connected workspace.
          </p>
          <div className="art-card">
            <CarFront size={30} />
            <div>
              <strong>Inventory & operations</strong>
              <small>One console. Real-time database records.</small>
            </div>
          </div>
          <div className="art-orb" />
        </div>
        <span className="login-version">SHASHTRAEV / ADMIN V3.0</span>
      </aside>
      <main className="login-main">
        <div className="login-card">
          <div className="mobile-brand">
            <Brand />
          </div>
          <span className="login-lock">
            <LockKeyhole size={25} />
          </span>
          <h2>Welcome back</h2>
          <p>Sign in with your administrator account.</p>
          <ErrorBox message={error || notice} />
          <form onSubmit={submit}>
            <label htmlFor="email">Email address</label>
            <div className="login-input">
              <Mail size={19} />
              <input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="admin@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={busy}
              />
            </div>
            <label htmlFor="password">Password</label>
            <div className="login-input">
              <LockKeyhole size={19} />
              <input
                id="password"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
              />
              <button
                type="button"
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => setVisible((v) => !v)}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <Button type="submit" variant="primary" busy={busy}>
              Sign in <ChevronRight size={18} />
            </Button>
          </form>
          <p className="login-help">
            Use the admin credentials configured in Phase 2. This panel does not
            allow public registration.
          </p>
          <a href={WEBSITE} target="_blank" rel="noreferrer">
            Open customer website <ExternalLink size={15} />
          </a>
        </div>
      </main>
    </div>
  );
}
function App() {
  const [session, setSession] = useState(null),
    [notice, setNotice] = useState(""),
    [route, setRoute] = useState(getRoute),
    [drawer, setDrawer] = useState(false),
    [toast, setToast] = useState("");
  useEffect(() => {
    const f = () => {
      setRoute(getRoute());
      setDrawer(false);
    };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(timer);
  }, [toast]);
  const logout = useCallback((expired = false) => {
    setSession(null);
    setDrawer(false);
    setNotice(
      expired ? "Your session has expired or been revoked. Sign in again." : "",
    );
    setToast("");
  }, []);
  const api = useMemo(
    () =>
      createApi(API, {
        token: session?.token,
        onUnauthorized: () => logout(true),
      }),
    [session?.token, logout],
  );
  if (!session)
    return (
      <Login
        notice={notice}
        onLogin={(s) => {
          setNotice("");
          setSession(s);
        }}
      />
    );
  const current = routes.find((r) => r[0] === route.kind);
  return (
    <div className="shell">
      <a
        href="#main-content"
        className="skip"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to content
      </a>
      {drawer && (
        <button
          className="backdrop"
          aria-label="Close navigation"
          onClick={() => setDrawer(false)}
        />
      )}
      <aside className={`sidebar ${drawer ? "open" : ""}`}>
        <div className="sidebar-head">
          <Brand />
          <button
            className="mobile-close"
            aria-label="Close menu"
            onClick={() => setDrawer(false)}
          >
            <X size={22} />
          </button>
        </div>
        <div className="workspace">
          <div className="workspace-icon">A</div>
          <div>
            <strong>ShashtraEV</strong>
            <small>Marketplace workspace</small>
          </div>
          <ShieldCheck size={17} />
        </div>
        <nav aria-label="Admin navigation">
          {sections.map((s) => (
            <div className="nav-group" key={s.label}>
              <p>{s.label}</p>
              {s.items.map(([id, label, Icon]) => (
                <a
                  key={id}
                  href={`#/${id}`}
                  className={route.kind === id ? "selected" : ""}
                  aria-current={route.kind === id ? "page" : undefined}
                >
                  <Icon size={19} />
                  <span>{label}</span>
                  {route.kind === id && <ChevronRight size={15} />}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <a href={WEBSITE} target="_blank" rel="noreferrer">
            <ExternalLink size={17} /> View website <ChevronRight size={15} />
          </a>
          <button onClick={() => logout()}>
            <LogOut size={17} /> Sign out
          </button>
          <small>ShashtraEV Admin · v3.0.0</small>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="menu-toggle"
              aria-label="Open navigation"
              aria-expanded={drawer}
              onClick={() => setDrawer(true)}
            >
              <Menu size={23} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>{current[1]}</strong>
          </div>
          <div className="profile">
            <span className="admin-label">
              <ShieldCheck size={15} /> Administrator
            </span>
            <span className="avatar">
              {session.user.name?.slice(0, 1).toUpperCase() || "A"}
            </span>
            <div>
              <strong>{session.user.name}</strong>
              <small>Admin account</small>
            </div>
            <button
              className="logout-icon"
              aria-label="Sign out"
              onClick={() => logout()}
            >
              <LogOut size={19} />
            </button>
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="content">
          {route.kind === "dashboard" ? (
            <Dashboard api={api} />
          ) : route.kind.startsWith("cms-") ? (
            <CMS api={api} apiBase={API} kind={route.kind} notify={setToast} />
          ) : (
            <Management
              key={`${route.kind}:${route.status}`}
              api={api}
              kind={route.kind}
              initialStatus={route.status}
              notify={setToast}
            />
          )}
          <footer className="footer">
            © {new Date().getFullYear()} ShashtraEV · Administration workspace{" "}
            <span>Phase 2 API integration</span>
          </footer>
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={21} />
          <span>{toast}</span>
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);

import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";

const nav = [
  {group:"Overview", items:[
    {to:"/app", label:"Command Center", ico:"◎", end:true},
    {to:"/app/forecast", label:"AI Forecasting", ico:"✦"},
  ]},
  {group:"Operations", items:[
    {to:"/app/stores", label:"Stores", ico:"⌂"},
    {to:"/app/products", label:"Products", ico:"▣"},
    {to:"/app/inventory", label:"Inventory", ico:"◫"},
    {to:"/app/orders", label:"Orders", ico:"⬡"},
    {to:"/app/customers", label:"Customers", ico:"◌"},
    {to:"/app/suppliers", label:"Suppliers", ico:"⚑"},
  ]},
  {group:"System", items:[
    {to:"/app/notifications", label:"Notifications", ico:"◔"},
    {to:"/app/settings", label:"Settings", ico:"⚙"},
  ]}
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navg = useNavigate();
  const loc = useLocation();
  const [theme, setTheme] = useState(localStorage.getItem("rn_theme") || "dark");
  const [unread, setUnread] = useState(0);
  useEffect(()=>{ document.documentElement.setAttribute("data-theme", theme); localStorage.setItem("rn_theme", theme); },[theme]);
  useEffect(()=>{ api.get("/notifications/unread-count").then(r=>setUnread(r.data.count||0)).catch(()=>{}); },[loc.pathname]);
  const title = nav.flatMap(g=>g.items).find(i => i.end ? loc.pathname===i.to : loc.pathname.startsWith(i.to))?.label || "Workspace";
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand"><span className="brand-mark">R</span> RetailNova</div>
        {nav.map(g => (
          <div className="nav-group" key={g.group}>
            <span className="nav-group-label">{g.group}</span>
            {g.items.map(i => (
              <NavLink key={i.to} to={i.to} end={(i as any).end} className={({isActive})=> "side-link"+(isActive?" active":"")}>
                <span className="ico">{i.ico}</span><span style={{flex:1}}>{i.label}</span>
                {i.label==="Notifications" && unread>0 && <span className="badge badge-amber" style={{padding:"2px 8px"}}>{unread}</span>}
              </NavLink>
            ))}
          </div>
        ))}
        <div className="sidebar-foot">
          <div className="user-card">
            <div className="avatar">{(user?.fullName||"U").slice(0,1).toUpperCase()}</div>
            <div className="user-meta">
              <div className="name">{user?.fullName}</div>
              <div className="role">{user?.role}</div>
            </div>
          </div>
          <button className="side-link" style={{marginTop:10}} onClick={()=>{logout(); navg("/login");}}><span className="ico">↪</span>Sign out</button>
        </div>
      </aside>
      <main className="main">
        <div className="topbar">
          <div>
            <h1>{title}</h1>
            <p>RetailNova AI command workspace</p>
          </div>
          <div className="topbar-right">
            <button className="btn btn-ghost btn-sm" onClick={()=>setTheme(t=>t==="dark"?"light":"dark")}>{theme==="dark"?"Light mode":"Dark mode"}</button>
            <span className="badge badge-green">API Connected</span>
          </div>
        </div>
        <div className="content"><Outlet /></div>
      </main>
    </div>
  );
}

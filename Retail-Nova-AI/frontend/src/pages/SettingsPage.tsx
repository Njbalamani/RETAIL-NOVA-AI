import React from "react";
import { useAuth } from "../context/AuthContext";

export default function SettingsPage(){
  const { user } = useAuth();
  const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";
  return (<div>
    <div className="page-header"><div><h2>Settings</h2><p>Workspace configuration and environment details.</p></div></div>
    <div className="panel-grid">
      <div className="panel">
        <div className="panel-header"><div><h3>Profile</h3><p>Authenticated user context</p></div></div>
        <table><tbody>
          <tr><th style={{width:180}}>Name</th><td>{user?.fullName}</td></tr>
          <tr><th>Email</th><td>{user?.email}</td></tr>
          <tr><th>Role</th><td><span className="badge badge-blue">{user?.role}</span></td></tr>
        </tbody></table>
      </div>
      <div className="panel">
        <div className="panel-header"><div><h3>Environment</h3><p>Frontend runtime configuration</p></div></div>
        <table><tbody>
          <tr><th style={{width:180}}>API Base URL</th><td style={{wordBreak:"break-all"}}>{apiBase}</td></tr>
          <tr><th>App</th><td>RetailNova AI v1.0.0</td></tr>
          <tr><th>UI Theme</th><td>Dark / Light (toggle in top bar)</td></tr>
        </tbody></table>
        <div style={{marginTop:16, fontSize:13, color:"var(--muted)", lineHeight:1.7}}>
          Configure <code>VITE_API_BASE_URL</code> in <code>.env</code> for deployment. Do not hardcode environment-specific URLs in components.
        </div>
      </div>
    </div>
    <div className="panel" style={{marginTop:24}}>
      <div className="panel-header"><div><h3>Platform modules</h3><p>Implemented in this build</p></div></div>
      <div className="chip-row">
        {["Command Center","Stores","Products","Inventory","Orders","Customers","AI Forecasting","AI Pricing Signal","Auth/RBAC","PostgreSQL","Redis-ready","Docker"].map(m=><span key={m} className="badge badge-gray">{m}</span>)}
      </div>
    </div>
  </div>);
}

import React from "react";
import { Link } from "react-router-dom";

export default function NotFound(){
  return (
    <div style={{minHeight:"100vh", display:"grid", placeItems:"center", padding:24, background:"var(--bg)", color:"var(--text)"}}>
      <div className="panel" style={{maxWidth:640, textAlign:"center"}}>
        <div className="pill" style={{marginBottom:16}}>404</div>
        <h2 style={{fontSize:40, marginBottom:12}}>Page not found</h2>
        <p className="muted" style={{lineHeight:1.8, marginBottom:24}}>The page you requested does not exist or was moved. Use the command center to continue.</p>
        <div style={{display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap"}}>
          <Link className="btn btn-primary" to="/app">Go to Command Center</Link>
          <Link className="btn btn-ghost" to="/">Home</Link>
        </div>
      </div>
    </div>
  );
}

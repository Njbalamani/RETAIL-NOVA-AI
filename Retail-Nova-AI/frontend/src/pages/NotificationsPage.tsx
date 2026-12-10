import React, { useEffect, useState } from "react";
import api from "../api/client";

type N = { id:number; type:string; severity:string; title:string; message:string; read:boolean; createdAt?:string };

export default function NotificationsPage(){
  const [items,setItems]=useState<N[]>([]); const [err,setErr]=useState("");
  const load=()=>api.get("/notifications").then(r=>setItems(r.data)).catch(e=>setErr(e?.response?.data?.message||"Failed to load notifications"));
  useEffect(()=>{load();},[]);
  const markRead=async(id:number)=>{ await api.patch(`/notifications/${id}/read`); load(); };
  const readAll=async()=>{ await api.post("/notifications/read-all"); load(); };
  return (<div>
    <div className="page-header"><div><h2>Notifications</h2><p>Operational alerts and system notifications.</p></div>
      <button className="btn btn-ghost" onClick={readAll}>Mark all read</button></div>
    {err && <div className="error-banner">{err}</div>}
    <div className="panel">
      <div className="alert-list">
        {items.map(n=>(<div key={n.id} className={`alert-item ${n.severity==="WARNING"||n.severity==="CRITICAL"?"warn":"info"}`} style={{opacity:n.read?0.7:1}}>
          <span style={{marginTop:2}}>{n.severity==="WARNING"?"!":"i"}</span>
          <div style={{flex:1}}>
            <div style={{display:"flex", justifyContent:"space-between", gap:12, alignItems:"center"}}>
              <strong>{n.title}</strong>
              <div style={{display:"flex", gap:8, alignItems:"center"}}>
                <span className="badge badge-gray">{n.type}</span>
                {!n.read && <button className="btn btn-ghost btn-sm" onClick={()=>markRead(n.id)}>Mark read</button>}
              </div>
            </div>
            <div style={{marginTop:4, lineHeight:1.6}}>{n.message}</div>
          </div>
        </div>))}
        {items.length===0 && <div className="empty"><h4>No notifications</h4><p>Alerts will appear here when conditions are detected (e.g., low stock).</p></div>}
      </div>
    </div>
  </div>);
}

import React, { useEffect, useState } from "react";
import api from "../api/client";
import type { Store } from "../types";

const empty = { name:"", code:"", city:"", region:"", address:"", managerName:"", status:"ACTIVE" };
export default function StoresPage(){
  const [items, setItems] = useState<Store[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [editing, setEditing] = useState<Store|null>(null);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState(""); const [msg, setMsg] = useState("");
  const load = ()=> api.get("/stores").then(r=>setItems(r.data)).catch(e=>setErr(e?.response?.data?.message||"Failed to load stores"));
  useEffect(()=>{ load(); }, []);
  const save = async (e:React.FormEvent) => {
    e.preventDefault(); setErr(""); setMsg("");
    try {
      if (editing) await api.put(`/stores/${editing.id}`, form); else await api.post("/stores", form);
      setOpen(false); setEditing(null); setForm(empty); setMsg("Store saved."); load();
    } catch(e:any){ setErr(e?.response?.data?.message||"Save failed"); }
  };
  const del = async (id:number) => { if(!confirm("Delete this store?")) return; await api.delete(`/stores/${id}`); load(); };
  return (
    <div>
      <div className="page-header">
        <div><h2>Stores</h2><p>Manage retail locations and operating status.</p></div>
        <button className="btn btn-primary" onClick={()=>{setEditing(null); setForm(empty); setOpen(true);}}>+ Add Store</button>
      </div>
      {msg && <div className="success-banner">{msg}</div>}
      {err && <div className="error-banner">{err}</div>}
      <div className="panel">
        <div className="table-wrap"><table>
          <thead><tr><th>Code</th><th>Name</th><th>City</th><th>Region</th><th>Manager</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {items.map(s=>(<tr key={s.id}>
              <td><span className="badge badge-gray">{s.code}</span></td><td style={{fontWeight:600}}>{s.name}</td><td className="muted">{s.city||"-"}</td><td className="muted">{s.region||"-"}</td><td className="muted">{s.managerName||"-"}</td>
              <td><span className={`badge ${s.status==="ACTIVE"?"badge-green":"badge-gray"}`}>{s.status}</span></td>
              <td><div style={{display:"flex", gap:8}}>
                <button className="btn btn-ghost btn-sm" onClick={()=>{setEditing(s); setForm({...s}); setOpen(true);}}>Edit</button>
                <button className="btn btn-ghost btn-sm" onClick={()=>del(s.id)}>Delete</button>
              </div></td>
            </tr>))}
            {items.length===0 && <tr><td colSpan={7}><div className="empty" style={{margin:10}}><h4>No stores yet</h4><p>Add your first store to begin operations.</p></div></td></tr>}
          </tbody>
        </table></div>
      </div>

      {open && <div className="modal-backdrop" onClick={(e)=>e.target===e.currentTarget&&setOpen(false)}>
        <div className="modal">
          <h3>{editing?"Edit store":"Add store"}</h3>
          <p className="sub">Store details are saved to the backend database.</p>
          <form onSubmit={save}>
            <div className="form-grid">
              <div className="field"><label>Store name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
              <div className="field"><label>Store code</label><input required value={form.code} onChange={e=>setForm({...form,code:e.target.value})} placeholder="ST-001" /></div>
              <div className="field"><label>City</label><input value={form.city} onChange={e=>setForm({...form,city:e.target.value})} /></div>
              <div className="field"><label>Region</label><input value={form.region} onChange={e=>setForm({...form,region:e.target.value})} /></div>
              <div className="field"><label>Manager</label><input value={form.managerName} onChange={e=>setForm({...form,managerName:e.target.value})} /></div>
              <div className="field"><label>Status</label><select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>ACTIVE</option><option>INACTIVE</option></select></div>
              <div className="field full"><label>Address</label><input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} /></div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save store</button>
            </div>
          </form>
        </div>
      </div>}
    </div>
  );
}

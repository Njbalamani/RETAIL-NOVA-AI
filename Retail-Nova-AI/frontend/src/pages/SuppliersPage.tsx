import React, { useEffect, useState } from "react";
import api from "../api/client";

type Supplier = { id:number; name:string; contactName?:string; email?:string; phone?:string; category?:string; status:string; rating?:number; notes?:string };
const empty = { name:"", contactName:"", email:"", phone:"", category:"", status:"ACTIVE", rating:3, notes:"" };

export default function SuppliersPage(){
  const [items,setItems]=useState<Supplier[]>([]);
  const [form,setForm]=useState<any>(empty);
  const [editing,setEditing]=useState<Supplier|null>(null);
  const [open,setOpen]=useState(false);
  const [err,setErr]=useState("");
  const load=()=>api.get("/suppliers").then(r=>setItems(r.data)).catch(e=>setErr(e?.response?.data?.message||"Failed to load suppliers"));
  useEffect(()=>{load();},[]);
  const save=async(e:React.FormEvent)=>{ e.preventDefault(); setErr(""); try{
    const payload={...form, rating: form.rating?Number(form.rating):null};
    if(editing) await api.put(`/suppliers/${editing.id}`, payload); else await api.post("/suppliers", payload);
    setOpen(false); setEditing(null); setForm(empty); load();
  }catch(e:any){ setErr(e?.response?.data?.message||"Save failed"); }};
  const del=async(id:number)=>{ if(!confirm("Delete this supplier?")) return; await api.delete(`/suppliers/${id}`); load(); };
  return (<div>
    <div className="page-header"><div><h2>Suppliers</h2><p>Supplier profiles, contacts, and procurement readiness.</p></div>
      <button className="btn btn-primary" onClick={()=>{setEditing(null); setForm(empty); setOpen(true);}}>+ Add Supplier</button></div>
    {err && <div className="error-banner">{err}</div>}
    <div className="panel"><div className="table-wrap"><table>
      <thead><tr><th>Name</th><th>Contact</th><th>Email</th><th>Phone</th><th>Category</th><th>Rating</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{items.map(s=>(<tr key={s.id}>
        <td style={{fontWeight:600}}>{s.name}</td><td className="muted">{s.contactName||"-"}</td><td className="muted">{s.email||"-"}</td><td className="muted">{s.phone||"-"}</td>
        <td className="muted">{s.category||"-"}</td><td>{s.rating?`${s.rating}/5`:"-"}</td>
        <td><span className={`badge ${s.status==="ACTIVE"?"badge-green":"badge-gray"}`}>{s.status}</span></td>
        <td><div style={{display:"flex",gap:8}}><button className="btn btn-ghost btn-sm" onClick={()=>{setEditing(s); setForm({...s}); setOpen(true);}}>Edit</button><button className="btn btn-ghost btn-sm" onClick={()=>del(s.id)}>Delete</button></div></td>
      </tr>))}
      {items.length===0 && <tr><td colSpan={8}><div className="empty" style={{margin:10}}><h4>No suppliers yet</h4><p>Add suppliers to support procurement and replenishment.</p></div></td></tr>}
      </tbody></table></div></div>
    {open && <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&setOpen(false)}><div className="modal">
      <h3>{editing?"Edit supplier":"Add supplier"}</h3><p className="sub">Supplier records are stored in the backend database.</p>
      <form onSubmit={save}><div className="form-grid">
        <div className="field"><label>Name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
        <div className="field"><label>Contact name</label><input value={form.contactName} onChange={e=>setForm({...form,contactName:e.target.value})}/></div>
        <div className="field"><label>Email</label><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div>
        <div className="field"><label>Phone</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></div>
        <div className="field"><label>Category</label><input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} placeholder="Electronics / Grocery"/></div>
        <div className="field"><label>Rating (1-5)</label><input type="number" min="1" max="5" value={form.rating??""} onChange={e=>setForm({...form,rating:e.target.value})}/></div>
        <div className="field"><label>Status</label><select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>ACTIVE</option><option>INACTIVE</option></select></div>
        <div className="field full"><label>Notes</label><input value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
      </div><div className="form-actions"><button type="button" className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button><button className="btn btn-primary" type="submit">Save supplier</button></div></form>
    </div></div>}
  </div>);
}

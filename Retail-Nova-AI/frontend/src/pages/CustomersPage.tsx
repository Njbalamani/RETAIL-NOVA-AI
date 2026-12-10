import React, { useEffect, useState } from "react";
import api from "../api/client";
import type { Customer } from "../types";
const empty={name:"", email:"", phone:"", segment:"NEW"};
export default function CustomersPage(){
  const [items,setItems]=useState<Customer[]>([]); const [form,setForm]=useState<any>(empty); const [open,setOpen]=useState(false); const [editing,setEditing]=useState<Customer|null>(null); const [err,setErr]=useState("");
  const load=()=>api.get("/customers").then(r=>setItems(r.data)).catch(e=>setErr(e?.response?.data?.message||"Failed to load"));
  useEffect(()=>{load();},[]);
  const save=async(e:React.FormEvent)=>{e.preventDefault(); setErr(""); try{ if(editing) await api.put(`/customers/${editing.id}`, form); else await api.post("/customers", form); setOpen(false); setEditing(null); setForm(empty); load(); }catch(e:any){setErr(e?.response?.data?.message||"Save failed");}};
  const del=async(id:number)=>{ if(!confirm("Delete customer?")) return; await api.delete(`/customers/${id}`); load(); };
  return (<div>
    <div className="page-header"><div><h2>Customers</h2><p>Customer profiles and segmentation.</p></div><button className="btn btn-primary" onClick={()=>{setEditing(null); setForm(empty); setOpen(true);}}>+ Add Customer</button></div>
    {err && <div className="error-banner">{err}</div>}
    <div className="panel"><div className="table-wrap"><table>
      <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Segment</th><th>Actions</th></tr></thead>
      <tbody>{items.map(c=>(<tr key={c.id}><td style={{fontWeight:600}}>{c.name}</td><td className="muted">{c.email||"-"}</td><td className="muted">{c.phone||"-"}</td>
        <td><span className={`badge ${c.segment==="VIP"?"badge-green":c.segment==="LOYAL"?"badge-blue":c.segment==="AT_RISK"?"badge-amber":"badge-gray"}`}>{c.segment}</span></td>
        <td><div style={{display:"flex",gap:8}}><button className="btn btn-ghost btn-sm" onClick={()=>{setEditing(c); setForm({...c}); setOpen(true);}}>Edit</button><button className="btn btn-ghost btn-sm" onClick={()=>del(c.id)}>Delete</button></div></td></tr>))}
      {items.length===0 && <tr><td colSpan={5}><div className="empty" style={{margin:10}}><h4>No customers yet</h4><p>Add a customer profile.</p></div></td></tr>}
      </tbody></table></div></div>
    {open && <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&setOpen(false)}><div className="modal">
      <h3>{editing?"Edit customer":"Add customer"}</h3><p className="sub">Customer data is persisted in the database.</p>
      <form onSubmit={save}><div className="form-grid">
        <div className="field"><label>Name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
        <div className="field"><label>Email</label><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div>
        <div className="field"><label>Phone</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></div>
        <div className="field"><label>Segment</label><select value={form.segment} onChange={e=>setForm({...form,segment:e.target.value})}><option>NEW</option><option>LOYAL</option><option>VIP</option><option>AT_RISK</option></select></div>
      </div><div className="form-actions"><button type="button" className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button><button className="btn btn-primary" type="submit">Save customer</button></div></form>
    </div></div>}
  </div>);
}

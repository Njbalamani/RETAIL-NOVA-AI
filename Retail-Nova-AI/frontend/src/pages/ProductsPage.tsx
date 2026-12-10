import React, { useEffect, useState } from "react";
import api from "../api/client";
import type { Product } from "../types";
const empty = { name:"", sku:"", category:"", brand:"", description:"", price:0, cost:0, status:"ACTIVE" };
export default function ProductsPage(){
  const [items,setItems]=useState<Product[]>([]); const [form,setForm]=useState<any>(empty);
  const [editing,setEditing]=useState<Product|null>(null); const [open,setOpen]=useState(false);
  const [err,setErr]=useState(""); const [q,setQ]=useState("");
  const load=()=>api.get("/products").then(r=>setItems(r.data)).catch(e=>setErr(e?.response?.data?.message||"Failed to load"));
  useEffect(()=>{load();},[]);
  const save=async(e:React.FormEvent)=>{ e.preventDefault(); setErr(""); try{
    const payload={...form, price:Number(form.price), cost:Number(form.cost)};
    if(editing) await api.put(`/products/${editing.id}`, payload); else await api.post("/products", payload);
    setOpen(false); setEditing(null); setForm(empty); load();
  }catch(e:any){setErr(e?.response?.data?.message||"Save failed");}};
  const del=async(id:number)=>{ if(!confirm("Delete product?")) return; await api.delete(`/products/${id}`); load(); };
  const filtered = items.filter(p => [p.name,p.sku,p.category,p.brand].join(" ").toLowerCase().includes(q.toLowerCase()));
  return (<div>
    <div className="page-header"><div><h2>Products</h2><p>Catalog, pricing, and SKU management.</p></div>
      <div className="toolbar"><input placeholder="Search products..." value={q} onChange={e=>setQ(e.target.value)} />
      <button className="btn btn-primary" onClick={()=>{setEditing(null); setForm(empty); setOpen(true);}}>+ Add Product</button></div></div>
    {err && <div className="error-banner">{err}</div>}
    <div className="panel"><div className="table-wrap"><table>
      <thead><tr><th>SKU</th><th>Name</th><th>Category</th><th>Brand</th><th>Price</th><th>Cost</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>
        {filtered.map(p=>(<tr key={p.id}>
          <td><span className="badge badge-gray">{p.sku}</span></td><td style={{fontWeight:600}}>{p.name}</td><td className="muted">{p.category||"-"}</td><td className="muted">{p.brand||"-"}</td>
          <td>₹{Number(p.price).toLocaleString("en-IN")}</td><td className="muted">₹{Number(p.cost).toLocaleString("en-IN")}</td>
          <td><span className={`badge ${p.status==="ACTIVE"?"badge-green":"badge-gray"}`}>{p.status}</span></td>
          <td><div style={{display:"flex",gap:8}}><button className="btn btn-ghost btn-sm" onClick={()=>{setEditing(p); setForm({...p}); setOpen(true);}}>Edit</button>
          <button className="btn btn-ghost btn-sm" onClick={()=>del(p.id)}>Delete</button></div></td>
        </tr>))}
        {filtered.length===0 && <tr><td colSpan={8}><div className="empty" style={{margin:10}}><h4>No products found</h4><p>Add a product or adjust your search.</p></div></td></tr>}
      </tbody></table></div></div>
    {open && <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&setOpen(false)}><div className="modal">
      <h3>{editing?"Edit product":"Add product"}</h3><p className="sub">Products are stored in PostgreSQL via the backend API.</p>
      <form onSubmit={save}><div className="form-grid">
        <div className="field"><label>Name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
        <div className="field"><label>SKU</label><input required value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})}/></div>
        <div className="field"><label>Category</label><input value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/></div>
        <div className="field"><label>Brand</label><input value={form.brand} onChange={e=>setForm({...form,brand:e.target.value})}/></div>
        <div className="field"><label>Price (₹)</label><input type="number" min="0" step="0.01" required value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></div>
        <div className="field"><label>Cost (₹)</label><input type="number" min="0" step="0.01" required value={form.cost} onChange={e=>setForm({...form,cost:e.target.value})}/></div>
        <div className="field"><label>Status</label><select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>ACTIVE</option><option>DISCONTINUED</option></select></div>
        <div className="field"><label>Description</label><input value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div>
      </div><div className="form-actions"><button type="button" className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button><button className="btn btn-primary" type="submit">Save product</button></div></form>
    </div></div>}
  </div>);
}

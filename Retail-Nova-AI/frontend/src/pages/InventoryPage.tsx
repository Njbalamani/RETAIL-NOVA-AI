import React, { useEffect, useState } from "react";
import api from "../api/client";
import type { InventoryRow, Product, Store } from "../types";

export default function InventoryPage(){
  const [rows,setRows]=useState<InventoryRow[]>([]); const [stores,setStores]=useState<Store[]>([]); const [products,setProducts]=useState<Product[]>([]);
  const [form,setForm]=useState<any>({storeId:"",productId:"",quantity:0,reorderLevel:10,reorderQty:20});
  const [err,setErr]=useState(""); const [msg,setMsg]=useState(""); const [filterStore,setFilterStore]=useState("");
  const load=()=>{ const url = filterStore?`/inventory?storeId=${filterStore}`:"/inventory"; api.get(url).then(r=>setRows(r.data)).catch(e=>setErr(e?.response?.data?.message||"Failed to load inventory")); };
  useEffect(()=>{ api.get("/stores").then(r=>setStores(r.data)); api.get("/products").then(r=>setProducts(r.data)); },[]);
  useEffect(()=>{ load(); },[filterStore]);
  const save=async(e:React.FormEvent)=>{ e.preventDefault(); setErr(""); setMsg(""); try{
    await api.post("/inventory",{storeId:Number(form.storeId), productId:Number(form.productId), quantity:Number(form.quantity), reorderLevel:Number(form.reorderLevel), reorderQty:Number(form.reorderQty)});
    setMsg("Inventory saved."); load();
  }catch(e:any){ setErr(e?.response?.data?.message||"Save failed"); }};
  const adjust=async(r:InventoryRow, delta:number)=>{ try{ await api.post("/inventory/adjust",{storeId:r.storeId, productId:r.productId, delta}); load(); }catch(e:any){ setErr(e?.response?.data?.message||"Adjust failed"); } };
  return (<div>
    <div className="page-header"><div><h2>Inventory Intelligence</h2><p>Track stock by store, monitor low-stock risk, and adjust levels.</p></div>
      <div className="toolbar"><select value={filterStore} onChange={e=>setFilterStore(e.target.value)}><option value="">All stores</option>{stores.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div></div>
    {msg && <div className="success-banner">{msg}</div>}{err && <div className="error-banner">{err}</div>}
    <div className="panel-grid">
      <div className="panel">
        <div className="panel-header"><div><h3>Stock levels</h3><p>Live inventory from backend</p></div></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Store</th><th>Product</th><th>SKU</th><th>Qty</th><th>Reorder</th><th>Health</th><th>Adjust</th></tr></thead>
          <tbody>{rows.map(r=>(<tr key={r.id}>
            <td>{r.storeName}</td><td style={{fontWeight:600}}>{r.productName}</td><td className="muted">{r.sku}</td><td>{r.quantity}</td><td className="muted">{r.reorderLevel}</td>
            <td><span className={`badge ${r.lowStock?"badge-amber":"badge-green"}`}>{r.lowStock?"Low stock":"Healthy"}</span></td>
            <td><div style={{display:"flex",gap:6}}><button className="btn btn-ghost btn-sm" onClick={()=>adjust(r, -1)}>-1</button><button className="btn btn-ghost btn-sm" onClick={()=>adjust(r, +1)}>+1</button></div></td>
          </tr>))}
          {rows.length===0 && <tr><td colSpan={7}><div className="empty" style={{margin:10}}><h4>No inventory records</h4><p>Add stock for a store and product.</p></div></td></tr>}
          </tbody></table></div>
      </div>
      <div className="panel">
        <div className="panel-header"><div><h3>Set / Update stock</h3><p>Create or update an inventory record</p></div></div>
        <form onSubmit={save}>
          <div className="field"><label>Store</label><select required value={form.storeId} onChange={e=>setForm({...form,storeId:e.target.value})}><option value="">Select store</option>{stores.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
          <div className="field"><label>Product</label><select required value={form.productId} onChange={e=>setForm({...form,productId:e.target.value})}><option value="">Select product</option>{products.map(p=><option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}</select></div>
          <div className="form-grid">
            <div className="field"><label>Quantity</label><input type="number" min="0" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/></div>
            <div className="field"><label>Reorder level</label><input type="number" min="0" value={form.reorderLevel} onChange={e=>setForm({...form,reorderLevel:e.target.value})}/></div>
          </div>
          <div className="field"><label>Reorder qty</label><input type="number" min="1" value={form.reorderQty} onChange={e=>setForm({...form,reorderQty:e.target.value})}/></div>
          <div className="form-actions" style={{justifyContent:"stretch"}}><button className="btn btn-primary" type="submit" style={{width:"100%", justifyContent:"center"}}>Save inventory</button></div>
        </form>
        <div style={{marginTop:20, padding:14, borderRadius:12, background:"rgba(255,122,69,0.06)", border:"1px solid rgba(255,122,69,0.15)", fontSize:13, color:"#e7c9b8", lineHeight:1.7}}>
          <strong style={{color:"var(--accent-2)"}}>Tip:</strong> Items at or below reorder level are flagged in the Command Center alerts.
        </div>
      </div>
    </div>
  </div>);
}

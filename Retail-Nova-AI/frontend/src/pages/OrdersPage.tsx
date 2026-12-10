import React, { useEffect, useState } from "react";
import api from "../api/client";
import type { Customer, Product, SalesOrder, Store } from "../types";

export default function OrdersPage(){
  const [orders,setOrders]=useState<SalesOrder[]>([]); const [stores,setStores]=useState<Store[]>([]);
  const [products,setProducts]=useState<Product[]>([]); const [customers,setCustomers]=useState<Customer[]>([]);
  const [open,setOpen]=useState(false); const [err,setErr]=useState(""); const [msg,setMsg]=useState("");
  const [form,setForm]=useState<any>({storeId:"", customerId:"", channel:"IN_STORE", status:"PAID", items:[{productId:"", quantity:1}]});
  const load=()=>api.get("/orders").then(r=>setOrders(r.data)).catch(e=>setErr(e?.response?.data?.message||"Failed to load orders"));
  useEffect(()=>{ load(); api.get("/stores").then(r=>setStores(r.data)); api.get("/products").then(r=>setProducts(r.data)); api.get("/customers").then(r=>setCustomers(r.data)); },[]);
  const setItem=(i:number, patch:any)=>{ const items=[...form.items]; items[i]={...items[i], ...patch}; setForm({...form, items}); };
  const addItem=()=>setForm({...form, items:[...form.items,{productId:"",quantity:1}]});
  const removeItem=(i:number)=>setForm({...form, items:form.items.filter((_:any,idx:number)=>idx!==i)});
  const submit=async(e:React.FormEvent)=>{ e.preventDefault(); setErr(""); setMsg(""); try{
    const payload={storeId:Number(form.storeId), customerId: form.customerId?Number(form.customerId):null, channel:form.channel, status:form.status,
      items: form.items.map((it:any)=>({productId:Number(it.productId), quantity:Number(it.quantity)}))};
    await api.post("/orders", payload); setMsg("Order created and saved."); setOpen(false); setForm({storeId:"",customerId:"",channel:"IN_STORE",status:"PAID",items:[{productId:"",quantity:1}]}); load();
  }catch(e:any){ setErr(e?.response?.data?.message||"Order failed"); }};
  const updateStatus=async(id:number,status:string)=>{ await api.patch(`/orders/${id}/status`,{status}); load(); };
  return (<div>
    <div className="page-header"><div><h2>Orders</h2><p>Omnichannel sales orders with real database persistence.</p></div>
      <button className="btn btn-primary" onClick={()=>setOpen(true)}>+ Create Order</button></div>
    {msg && <div className="success-banner">{msg}</div>}{err && <div className="error-banner">{err}</div>}
    <div className="panel"><div className="table-wrap"><table>
      <thead><tr><th>ID</th><th>Store</th><th>Customer</th><th>Channel</th><th>Date</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>{orders.map(o=>(<tr key={o.id}>
        <td>#{o.id}</td><td>{o.storeName}</td><td>{o.customerName}</td><td><span className="badge badge-gray">{o.channel}</span></td>
        <td className="muted">{o.orderDate}</td><td>₹{Number(o.totalAmount).toLocaleString("en-IN")}</td>
        <td><span className={`badge ${o.status==="FULFILLED"||o.status==="PAID"?"badge-green":o.status==="PENDING"?"badge-amber":"badge-red"}`}>{o.status}</span></td>
        <td><select value={o.status} onChange={e=>updateStatus(o.id, e.target.value)} style={{width:140,padding:"8px 10px"}}>
          {["PENDING","PAID","FULFILLED","CANCELLED","RETURNED"].map(s=><option key={s} value={s}>{s}</option>)}
        </select></td>
      </tr>))}
      {orders.length===0 && <tr><td colSpan={8}><div className="empty" style={{margin:10}}><h4>No orders yet</h4><p>Create an order to see it flow through the system.</p></div></td></tr>}
      </tbody></table></div></div>

    {open && <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&setOpen(false)}><div className="modal">
      <h3>Create order</h3><p className="sub">This creates a real order, validates stock, and updates inventory when a matching inventory record exists.</p>
      <form onSubmit={submit}><div className="form-grid">
        <div className="field"><label>Store</label><select required value={form.storeId} onChange={e=>setForm({...form,storeId:e.target.value})}><option value="">Select store</option>{stores.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
        <div className="field"><label>Customer (optional)</label><select value={form.customerId} onChange={e=>setForm({...form,customerId:e.target.value})}><option value="">Walk-in</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div className="field"><label>Channel</label><select value={form.channel} onChange={e=>setForm({...form,channel:e.target.value})}><option value="IN_STORE">IN_STORE</option><option value="ONLINE">ONLINE</option><option value="CLICK_COLLECT">CLICK_COLLECT</option></select></div>
        <div className="field"><label>Status</label><select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>PENDING</option><option>PAID</option><option>FULFILLED</option></select></div>
      </div>
      <div style={{margin:"18px 0 10px", fontWeight:700, fontSize:14}}>Items</div>
      {form.items.map((it:any, i:number)=>(<div key={i} style={{display:"grid", gridTemplateColumns:"1fr 120px 90px", gap:10, marginBottom:10, alignItems:"end"}}>
        <div className="field" style={{margin:0}}><label>Product</label><select required value={it.productId} onChange={e=>setItem(i,{productId:e.target.value})}><option value="">Select product</option>{products.map(p=><option key={p.id} value={p.id}>{p.name} (₹{p.price})</option>)}</select></div>
        <div className="field" style={{margin:0}}><label>Qty</label><input type="number" min="1" value={it.quantity} onChange={e=>setItem(i,{quantity:e.target.value})}/></div>
        <div className="field" style={{margin:0}}><label>&nbsp;</label><button type="button" className="btn btn-ghost btn-sm" onClick={()=>removeItem(i)} disabled={form.items.length===1}>Remove</button></div>
      </div>))}
      <button type="button" className="btn btn-ghost btn-sm" onClick={addItem}>+ Add item</button>
      <div className="form-actions"><button type="button" className="btn btn-ghost" onClick={()=>setOpen(false)}>Cancel</button><button className="btn btn-primary" type="submit">Create order</button></div>
      </form>
    </div></div>}
  </div>);
}

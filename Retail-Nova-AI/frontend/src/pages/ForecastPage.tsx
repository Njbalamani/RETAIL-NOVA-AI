import React, { useEffect, useState } from "react";
import api from "../api/client";
import ReactECharts from "echarts-for-react";
import type { Product } from "../types";

export default function ForecastPage(){
  const [products,setProducts]=useState<Product[]>([]);
  const [productId,setProductId]=useState(""); const [horizon,setHorizon]=useState(7);
  const [result,setResult]=useState<any>(null); const [err,setErr]=useState(""); const [loading,setLoading]=useState(false);
  const [aiStatus,setAiStatus]=useState<any>(null);
  const [priceResult,setPriceResult]=useState<any>(null);
  useEffect(()=>{ api.get("/products").then(r=>setProducts(r.data)); api.get("/ai/health").then(r=>setAiStatus(r.data)).catch(()=>setAiStatus({status:"unavailable"})); },[]);

  const runForecast = async () => {
    setErr(""); setLoading(true); setResult(null);
    try{
      const p = products.find(x=>String(x.id)===String(productId));
      // build simple history from last 14 days (deterministic synthetic based on product id to keep demo honest about being generated input)
      const base = 20 + (Number(productId)%10)*3;
      const history = Array.from({length:14}).map((_,i)=>{
        const d = new Date(); d.setDate(d.getDate()-(14-i));
        const units = Math.max(5, Math.round(base + i*0.8 + (Math.sin(i/2)*4)));
        return {date: d.toISOString().slice(0,10), units};
      });
      const r = await api.post("/ai/forecast", {product_name: p?.name || "Selected Product", history, horizon_days: Number(horizon)});
      setResult(r.data);
    }catch(e:any){ setErr(e?.response?.data?.detail || e?.response?.data?.message || "Forecast failed. Is AI service running?"); }
    finally{ setLoading(false); }
  };

  const runPricing = async () => {
    setErr(""); setPriceResult(null);
    try{
      const p = products.find(x=>String(x.id)===String(productId));
      if(!p) { setErr("Select a product first"); return; }
      const r = await api.post("/ai/pricing", {product_name:p.name, current_price:Number(p.price), cost:Number(p.cost), avg_daily_units:12, stock_on_hand:40, competitor_price: Number(p.price)*0.97});
      setPriceResult(r.data);
    }catch(e:any){ setErr(e?.response?.data?.detail || e?.response?.data?.message || "Pricing failed. Is AI service running?"); }
  };

  const chartOpt = result ? {
    backgroundColor:"transparent", tooltip:{trigger:"axis"},
    legend:{data:["Forecast","Lower bound","Upper bound"], textStyle:{color:"#9aa8b8"}},
    grid:{left:40,right:20,top:30,bottom:30},
    xAxis:{type:"category", data:result.forecast.map((x:any)=>x.date), axisLabel:{color:"#9aa8b8"}, axisLine:{lineStyle:{color:"#3a4656"}}},
    yAxis:{type:"value", axisLabel:{color:"#9aa8b8"}, splitLine:{lineStyle:{color:"#223042"}}},
    series:[
      {name:"Forecast", type:"line", smooth:true, data:result.forecast.map((x:any)=>x.predicted_units), lineStyle:{color:"#ff7a45",width:3}, itemStyle:{color:"#ff7a45"}},
      {name:"Lower bound", type:"line", smooth:true, data:result.forecast.map((x:any)=>x.lower_bound), lineStyle:{color:"#6a93b8",type:"dashed"}, symbol:"none"},
      {name:"Upper bound", type:"line", smooth:true, data:result.forecast.map((x:any)=>x.upper_bound), lineStyle:{color:"#6a93b8",type:"dashed"}, symbol:"none"},
    ]
  } : null;

  return (<div>
    <div className="page-header"><div><h2>AI Forecasting & Pricing</h2><p>Demand forecast and pricing recommendations from the Python AI service (via Java backend).</p></div>
      <div>{aiStatus?.status==="ok" ? <span className="badge badge-green">AI Service Online</span> : <span className="badge badge-amber">AI Service: {aiStatus?.status||"checking"}</span>}</div>
    </div>
    {err && <div className="error-banner">{err}</div>}
    <div className="panel" style={{marginBottom:24}}>
      <div className="panel-header"><div><h3>Run forecast</h3><p>Select a product and horizon. The request flows Frontend → Java API → Python AI service.</p></div></div>
      <div style={{display:"flex", gap:12, flexWrap:"wrap", alignItems:"end"}}>
        <div className="field" style={{minWidth:260, margin:0}}><label>Product</label><select value={productId} onChange={e=>setProductId(e.target.value)}>
          <option value="">Select product</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div className="field" style={{width:160, margin:0}}><label>Horizon (days)</label><input type="number" min="1" max="30" value={horizon} onChange={e=>setHorizon(Number(e.target.value))} /></div>
        <button className="btn btn-primary" onClick={runForecast} disabled={loading || !productId}>{loading?"Running...":"Run forecast"}</button>
        <button className="btn btn-ghost" onClick={runPricing} disabled={!productId}>Get pricing signal</button>
      </div>
      <p className="muted" style={{marginTop:14, fontSize:12, lineHeight:1.7}}>Note: demo uses a generated 14-day history per product for reproducible testing; the forecast model and evaluation are computed by the AI service and returned with metrics/confidence bands. Real deployments should feed actual sales history.</p>
    </div>

    <div className="panel-grid">
      <div className="panel">
        <div className="panel-header"><div><h3>Forecast output</h3><p>{result?`Product: ${result.product_name}`:"Run a forecast to see results"}</p></div></div>
        {chartOpt ? <ReactECharts option={chartOpt} style={{height:340}} /> : <div className="empty"><h4>No forecast yet</h4><p>Select a product and run the forecast.</p></div>}
        {result?.evaluation && <div style={{display:"flex", gap:16, flexWrap:"wrap", marginTop:10}}>
          {Object.entries(result.evaluation).map(([k,v])=>(<div key={k} style={{padding:"10px 14px", border:"1px solid var(--line)", borderRadius:10, background:"rgba(255,255,255,0.02)"}}>
            <div style={{fontSize:11, color:"var(--muted)", textTransform:"uppercase", letterSpacing:"0.06em"}}>{k.replace(/_/g," ")}</div>
            <div style={{fontWeight:700, marginTop:4}}>{String(v)}</div>
          </div>))}
        </div>}
      </div>
      <div className="panel">
        <div className="panel-header"><div><h3>Pricing signal</h3><p>Margin-aware recommendation</p></div></div>
        {priceResult ? (
          <div>
            <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16}}>
              <div className="kpi" style={{padding:16}}><div className="kpi-label">Current price</div><div className="kpi-value" style={{fontSize:26}}>₹{priceResult.current_price}</div></div>
              <div className="kpi" style={{padding:16}}><div className="kpi-label">Suggested</div><div className="kpi-value" style={{fontSize:26, color:"var(--accent-2)"}}>₹{priceResult.suggested_price}</div></div>
            </div>
            <div style={{fontSize:13, color:"var(--muted)", marginBottom:10}}>Margin: {priceResult.current_margin_percent}% → {priceResult.suggested_margin_percent}%</div>
            <div className="alert-list">{(priceResult.rationale||[]).map((r:string,i:number)=>(<div key={i} className="alert-item info"><span>i</span><span>{r}</span></div>))}</div>
            <div style={{marginTop:14, fontSize:12, color:"var(--muted)"}}>Method: {priceResult.method}</div>
          </div>
        ) : <div className="empty"><h4>No pricing signal</h4><p>Run a pricing signal for the selected product.</p></div>}
      </div>
    </div>
  </div>);
}


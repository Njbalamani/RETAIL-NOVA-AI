import React, { useEffect, useState } from "react";
import api from "../api/client";
import ReactECharts from "echarts-for-react";

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  useEffect(() => { api.get("/dashboard/summary").then(r=>setData(r.data)).catch(e=>setErr(e?.response?.data?.message || "Failed to load dashboard")); }, []);
  if (err) return <div className="error-banner">{err}</div>;
  if (!data) return <div className="muted">Loading command center...</div>;

  const trend = data.revenueTrend || [];
  const trendOpt = {
    backgroundColor: "transparent",
    tooltip: { trigger: "axis" },
    grid: { left: 40, right: 20, top: 20, bottom: 30 },
    xAxis: { type: "category", data: trend.map((t:any)=>t.date), axisLine:{lineStyle:{color:"#3a4656"}}, axisLabel:{color:"#9aa8b8"} },
    yAxis: { type: "value", axisLine:{show:false}, splitLine:{lineStyle:{color:"#223042"}}, axisLabel:{color:"#9aa8b8"} },
    series: [{ data: trend.map((t:any)=>t.revenue), type: "line", smooth: true, symbol:"circle", symbolSize:7,
      lineStyle:{color:"#ff7a45", width:3}, itemStyle:{color:"#ff7a45"}, areaStyle:{color:{type:"linear",x:0,y:0,x2:0,y2:1,colorStops:[{offset:0,color:"rgba(255,122,69,0.35)"},{offset:1,color:"rgba(255,122,69,0.0)"}]}} }]
  };
  const top = data.topProducts || [];
  const barOpt = {
    backgroundColor:"transparent", tooltip:{trigger:"axis"}, grid:{left:90,right:20,top:10,bottom:20},
    xAxis:{type:"value", splitLine:{lineStyle:{color:"#223042"}}, axisLabel:{color:"#9aa8b8"}},
    yAxis:{type:"category", data: top.map((t:any)=>t.name).reverse(), axisLine:{show:false}, axisLabel:{color:"#c8d3df", width:80, overflow:"truncate"}},
    series:[{type:"bar", data: top.map((t:any)=>t.units).reverse(), barWidth:14, itemStyle:{borderRadius:[0,6,6,0], color:{type:"linear",x:0,y:0,x2:1,y2:0,colorStops:[{offset:0,color:"#ff7a45"},{offset:1,color:"#ffbe7a"}]}}}]
  };

  const kpis = [
    {label:"Total Revenue", value:`₹${Number(data.totalRevenue).toLocaleString("en-IN")}`, delta:`${data.totalOrders} orders total`, tone:""},
    {label:"Inventory Units", value: data.inventoryUnits, delta:`${data.lowStockItems} low-stock items`, tone: data.lowStockItems>0?"warn":"up"},
    {label:"Active Stores", value: data.totalStores, delta:`${data.totalProducts} products`, tone:""},
    {label:"Customers", value: data.totalCustomers, delta:`${data.pendingOrders} pending orders`, tone: data.pendingOrders>0?"warn":"up"},
  ];

  return (
    <div>
      <div className="page-header">
        <div><h2>Retail Command Center</h2><p>Live operational snapshot from your stores, orders, and inventory.</p></div>
      </div>
      <div className="kpi-grid">
        {kpis.map((k,i)=>(<div className="kpi" key={i}>
          <div className="kpi-label"><span>{k.label}</span></div>
          <div className="kpi-value">{k.value}</div>
          <div className={`kpi-delta ${k.tone}`}>{k.delta}</div>
        </div>))}
      </div>

      <div className="panel-grid">
        <div className="panel">
          <div className="panel-header"><div><h3>Revenue trend</h3><p>Order revenue by day (from recorded orders)</p></div><span className="badge badge-gray">Live data</span></div>
          {trend.length ? <ReactECharts option={trendOpt} style={{height:320}} /> : <div className="empty"><h4>No trend data yet</h4><p>Create orders to see revenue movement.</p></div>}
        </div>
        <div className="panel">
          <div className="panel-header"><div><h3>Operational alerts</h3><p>What needs attention now</p></div></div>
          <div className="alert-list">
            {(data.alerts||[]).map((a:any,i:number)=>(<div key={i} className={`alert-item ${a.level==="warning"?"warn":a.level==="success"?"success":"info"}`}>
              <span style={{marginTop:2}}>{a.level==="warning"?"!":a.level==="success"?"✓":"i"}</span><span>{a.message}</span>
            </div>))}
          </div>
          <div style={{marginTop:24}}>
            <h4 style={{fontSize:14, margin:"0 0 12px", color:"var(--muted)", fontFamily:"var(--font-body)", letterSpacing:"0.04em", textTransform:"uppercase"}}>Top products (units)</h4>
            {top.length ? <ReactECharts option={barOpt} style={{height:200}} /> : <div className="muted" style={{fontSize:13}}>No sales data yet.</div>}
          </div>
        </div>
      </div>

      <div className="panel" style={{marginBottom:24}}>
        <div className="panel-header"><div><h3>Recent orders</h3><p>Latest transactions across channels</p></div></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Store</th><th>Customer</th><th>Channel</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {(data.recentOrders||[]).map((o:any)=>(<tr key={o.id}>
                <td>#{o.id}</td><td>{o.store}</td><td>{o.customer}</td><td><span className="badge badge-gray">{o.channel}</span></td>
                <td className="muted">{o.date}</td><td>₹{Number(o.total).toLocaleString("en-IN")}</td>
                <td><span className={`badge ${o.status==="FULFILLED"||o.status==="PAID"?"badge-green":o.status==="PENDING"?"badge-amber":"badge-red"}`}>{o.status}</span></td>
              </tr>))}
              {(!data.recentOrders||data.recentOrders.length===0) && <tr><td colSpan={7} className="muted">No orders yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

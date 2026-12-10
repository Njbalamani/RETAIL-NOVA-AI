import React, { Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
const HeroScene = React.lazy(() => import("../components/HeroScene"));

const fade = { hidden:{opacity:0, y:24}, show:{opacity:1, y:0, transition:{duration:0.7, ease:[0.22,1,0.36,1]}} };

export default function Landing() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const onS=()=>setScrolled(window.scrollY>20); window.addEventListener("scroll", onS); return ()=>window.removeEventListener("scroll", onS); }, []);
  return (
    <div>
      <nav className={`nav ${scrolled ? "scrolled":""}`}>
        <div className="container nav-inner">
          <div className="brand"><span className="brand-mark">R</span> RetailNova <span style={{color:"var(--accent)", marginLeft:2}}>AI</span></div>
          <div className="nav-links">
            <a href="#platform">Platform</a>
            <a href="#modules">Modules</a>
            <a href="#architecture">Architecture</a>
            <a href="#intelligence">Intelligence</a>
          </div>
          <div style={{display:"flex", gap:10}}>
            <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
            <Link to="/login?mode=register" className="btn btn-primary btn-sm">Launch Console</Link>
          </div>
        </div>
      </nav>

      <section className="hero">
        <div className="container hero-grid">
          <motion.div className="hero-copy" initial="hidden" animate="show" variants={{show:{transition:{staggerChildren:0.12}}}}>
            <motion.span className="pill" variants={fade}>Retail Intelligence Platform</motion.span>
            <motion.h1 variants={fade}>See demand.<br/>Shape <span className="line-accent">decisions.</span></motion.h1>
            <motion.p variants={fade}>RetailNova AI unifies stores, inventory, orders, and forecasting into one command center. Predict demand, protect margins, and run omnichannel retail with clarity.</motion.p>
            <motion.div className="hero-actions" variants={fade}>
              <Link to="/login?mode=register" className="btn btn-primary">Open Command Center</Link>
              <a href="#modules" className="btn btn-ghost">Explore Modules</a>
            </motion.div>
            <motion.div className="hero-stats" variants={fade}>
              <div className="stat"><span className="num">6+</span><span className="lbl">Core business modules</span></div>
              <div className="stat"><span className="num">Real-time</span><span className="lbl">Operational visibility</span></div>
              <div className="stat"><span className="num">AI-driven</span><span className="lbl">Forecast & pricing signals</span></div>
            </motion.div>
          </motion.div>
          <motion.div className="hero-visual" initial={{opacity:0, scale:0.96}} animate={{opacity:1, scale:1}} transition={{duration:1, delay:0.2, ease:[0.22,1,0.36,1]}}>
            <div className="hero-frame">
              <Suspense fallback={<div style={{height:"100%", display:"grid", placeItems:"center", color:"#9aa8b8"}}>Loading 3D scene...</div>}>
                <HeroScene />
              </Suspense>
              <div className="float-tag"><span style={{color:"var(--muted)", fontSize:11, letterSpacing:"0.08em", textTransform:"uppercase"}}>Forecast confidence</span><span className="big">94.2%</span><span style={{color:"#7ee2a8", fontSize:12}}>Model active</span></div>
              <div className="hero-overlay-card">
                <span className="dot-live"></span>
                <div><div style={{fontWeight:600, fontSize:14, marginBottom:4}}>Live operations feed</div><div style={{color:"var(--muted)", fontSize:12, lineHeight:1.6}}>Inventory, orders, and demand signals synchronized across stores.</div></div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section showcase" id="platform">
        <div className="container showcase-grid">
          <div>
            <span className="section-kicker">The Platform</span>
            <h2 style={{fontSize:"clamp(32px,4.5vw,54px)", marginBottom:20}}>Built for the pace of modern retail.</h2>
            <p style={{color:"var(--muted)", fontSize:17, lineHeight:1.85, marginBottom:24}}>RetailNova connects the floor, the warehouse, and the back office. Every module shares the same source of truth—so decisions are fast, grounded, and accountable.</p>
            <div style={{display:"flex", flexDirection:"column", gap:14}}>
              {["Unified store & product master data","Live inventory health and reorder signals","Order-to-fulfillment visibility","Explainable AI forecasts and pricing guardrails"].map((t,i)=>(
                <div key={i} style={{display:"flex", gap:12, alignItems:"flex-start"}}><span style={{color:"var(--accent)", marginTop:2}}>&#9670;</span><span style={{color:"#d3dbe5"}}>{t}</span></div>
              ))}
            </div>
          </div>
          <div className="showcase-visual">
            <div style={{position:"absolute", top:24, left:24, right:24, display:"flex", justifyContent:"space-between", alignItems:"center"}}>
              <span className="pill">Command View</span>
              <span style={{fontSize:12, color:"var(--muted)"}}>Synced just now</span>
            </div>
            <div className="mock-ui" style={{marginTop:50}}>
              <div style={{display:"flex", justifyContent:"space-between", marginBottom:14}}><span style={{fontWeight:600}}>Store performance</span><span style={{color:"var(--accent-2)", fontSize:13}}>Live</span></div>
              {[["Downtown Flagship","₹4.2L","82%"],["Marina Mall","₹3.1L","64%"],["Coimbatore Hub","₹1.8L","41%"]].map((r,i)=>(
                <div key={i}><div className="mock-row"><span>{r[0]}</span><span style={{color:"#dce5ef"}}>{r[1]}</span></div><div className="mock-bar"><span style={{width:r[2]}}></span></div></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="modules">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Capabilities</span>
            <h2>Every lever, in one place.</h2>
            <p>Purpose-built modules that mirror how retail actually operates—from shelf to shipment to signal.</p>
          </div>
          <div className="grid-3">
            {[
              {icon:"◈", title:"Store Operations", desc:"Manage multi-store networks, regions, managers, and performance from a single workspace."},
              {icon:"▣", title:"Product & Catalog", desc:"Structured SKUs, categories, pricing, and lifecycle controls with clean master data."},
              {icon:"◉", title:"Inventory Intelligence", desc:"Track stock by store, spot low-stock risk, and act on reorder recommendations."},
              {icon:"⬡", title:"Orders & Fulfillment", desc:"Capture in-store, online, and click-and-collect orders with real status tracking."},
              {icon:"◔", title:"Customer Insights", desc:"Segment customers, understand purchase behavior, and personalize engagement."},
              {icon:"✦", title:"AI Forecasting", desc:"Demand forecasts, pricing guardrails, and recommendations with transparent rationale."},
            ].map((f,i)=>(
              <motion.div className="feature-card" key={i} initial={{opacity:0, y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true, margin:"-50px"}} transition={{duration:0.5, delay:i*0.06}}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="architecture" style={{paddingTop:40}}>
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Architecture</span>
            <h2>Enterprise depth, end to end.</h2>
            <p>A real service architecture—designed for reliability, security, and clear separation of concerns.</p>
          </div>
          <div className="architecture-band">
            {[
              {n:"01 / EXPERIENCE", t:"React + TypeScript", d:"Premium UI, 3D visualization, real API integration, responsive layouts."},
              {n:"02 / CORE API", t:"Java Spring Boot", d:"Secure REST APIs, business logic, validation, RBAC, audit-ready design."},
              {n:"03 / INTELLIGENCE", t:"Python FastAPI", d:"Forecasting, recommendations, pricing signals with explainable outputs."},
              {n:"04 / DATA & OPS", t:"PostgreSQL + Redis", d:"Persistent relational data, caching, Dockerized local deployment, Linux ops."},
            ].map((a,i)=>(
              <div className="arch-node" key={i}><span className="n">{a.n}</span><h4>{a.t}</h4><p>{a.d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="intelligence" style={{paddingTop:20}}>
        <div className="container showcase-grid">
          <div className="showcase-visual" style={{minHeight:420, justifyContent:"center"}}>
            <div className="mock-ui">
              <div style={{display:"flex", justifyContent:"space-between", marginBottom:18}}><span style={{fontWeight:600}}>Demand forecast — Wireless Earbuds</span><span className="badge badge-blue">7-day horizon</span></div>
              <div style={{display:"flex", gap:8, alignItems:"flex-end", height:160, padding:"10px 0"}}>
                {[32,38,35,44,48,52,58].map((v,i)=>(<div key={i} style={{flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:8}}>
                  <div style={{width:"100%", height:`${v*2.2}px`, background: i===6?"linear-gradient(180deg,#ff9a6a,#ff7a45)":"linear-gradient(180deg,#4a6078,#34485d)", borderRadius:8}}></div>
                  <span style={{fontSize:10, color:"var(--muted)"}}>D{i+1}</span>
                </div>))}
              </div>
              <div style={{display:"flex", gap:16, marginTop:14, fontSize:12, color:"var(--muted)"}}>
                <span><span style={{display:"inline-block",width:8,height:8,background:"#4a6078",borderRadius:2,marginRight:6}}></span>History</span>
                <span><span style={{display:"inline-block",width:8,height:8,background:"#ff7a45",borderRadius:2,marginRight:6}}></span>Predicted</span>
              </div>
            </div>
          </div>
          <div>
            <span className="section-kicker">Intelligence Layer</span>
            <h2 style={{fontSize:"clamp(30px,4vw,50px)", marginBottom:18}}>Signals you can trust.</h2>
            <p style={{color:"var(--muted)", fontSize:17, lineHeight:1.85, marginBottom:20}}>Forecasts include confidence bands and evaluation metrics. Pricing suggestions follow margin guardrails. Recommendations explain their rationale. No black-box theater.</p>
            <Link to="/login?mode=register" className="btn btn-primary">Try the Console</Link>
          </div>
        </div>
      </section>

      <div className="cta-band">
        <div className="container">
          <span className="section-kicker" style={{justifyContent:"center"}}>Ready to run smarter?</span>
          <h2>Bring clarity to every store.</h2>
          <p>Launch the RetailNova command center and manage products, inventory, orders, and forecasts in one premium workspace.</p>
          <Link to="/login?mode=register" className="btn btn-primary">Create Workspace Account</Link>
        </div>
      </div>

      <footer className="footer">
        <div className="container">
          <div className="footer-inner">
            <div>
              <div className="brand" style={{marginBottom:12}}><span className="brand-mark">R</span> RetailNova <span style={{color:"var(--accent)", marginLeft:2}}>AI</span></div>
              <p style={{maxWidth:360, lineHeight:1.75, margin:0}}>An enterprise retail intelligence platform for omnichannel operations, demand forecasting, and confident decisions.</p>
            </div>
            <div className="footer-links">
              <a href="#platform">Platform</a><a href="#modules">Modules</a><a href="#architecture">Architecture</a><Link to="/login">Sign in</Link>
            </div>
          </div>
          <div style={{display:"flex", justifyContent:"space-between", gap:16, flexWrap:"wrap"}}>
            <span>© 2026 RetailNova AI. Built as an enterprise engineering project.</span>
            <span>React · Spring Boot · FastAPI · PostgreSQL</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

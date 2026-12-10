import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [sp] = useSearchParams();
  const [mode, setMode] = useState<"login"|"register">(sp.get("mode")==="register"?"register":"login");
  const [email, setEmail] = useState("admin@retailnova.ai");
  const [password, setPassword] = useState("Admin@123");
  const [fullName, setFullName] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const nav = useNavigate();

  const submit = async (e:React.FormEvent) => {
    e.preventDefault(); setErr(""); setLoading(true);
    try {
      if (mode==="login") await login(email, password);
      else await register({email, fullName, password});
      nav("/app");
    } catch (ex:any) {
      setErr(ex?.response?.data?.message || ex?.message || "Authentication failed");
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page">
      <div className="login-visual">
        <Link to="/" className="brand"><span className="brand-mark">R</span> RetailNova <span style={{color:"var(--accent)", marginLeft:2}}>AI</span></Link>
        <div>
          <span className="pill">Retail Command Center</span>
          <h2>Operate with <span style={{color:"var(--accent-2)", fontStyle:"italic"}}>confidence.</span></h2>
          <p>One secure workspace for stores, inventory, orders, and AI-driven demand intelligence.</p>
        </div>
        <div style={{color:"var(--muted)", fontSize:13}}>Secure access · Role-aware workspace · Real-time operations</div>
      </div>
      <div className="login-form-side">
        <div className="login-card">
          <span className="section-kicker">{mode==="login"?"Welcome back":"Get started"}</span>
          <h1>{mode==="login"?"Sign in to RetailNova":"Create your account"}</h1>
          <p className="sub">{mode==="login"?"Use your workspace credentials to access the command center.":"Register to access the RetailNova command center."}</p>
          {err && <div className="error-banner">{err}</div>}
          <form onSubmit={submit}>
            {mode==="register" && (
              <div className="field"><label>Full name</label><input value={fullName} onChange={e=>setFullName(e.target.value)} required placeholder="Your name" /></div>
            )}
            <div className="field"><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@company.com" /></div>
            <div className="field"><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="Min 8 characters" minLength={8} /></div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{width:"100%", justifyContent:"center", marginTop:8}}>
              {loading?"Please wait...":(mode==="login"?"Sign in":"Create account")}
            </button>
          </form>
          <div className="auth-switch">
            {mode==="login" ? <>New here? <button onClick={()=>setMode("register")}>Create an account</button></>
              : <>Already have an account? <button onClick={()=>setMode("login")}>Sign in</button></>}
          </div>
          {mode==="login" && <div style={{marginTop:20, padding:14, borderRadius:12, border:"1px solid var(--line)", background:"rgba(255,255,255,0.02)", fontSize:12, color:"var(--muted)", lineHeight:1.7}}>
            <strong style={{color:"var(--text)"}}>Demo accounts</strong><br/>Admin: admin@retailnova.ai / Admin@123<br/>Manager: manager@retailnova.ai / Manager@123
          </div>}
        </div>
      </div>
    </div>
  );
}

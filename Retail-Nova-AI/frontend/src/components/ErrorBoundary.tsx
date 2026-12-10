import React from "react";

type State = { hasError: boolean; message?: string };
export default class ErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  constructor(props: React.PropsWithChildren){ super(props); this.state = { hasError:false }; }
  static getDerivedStateFromError(err:any){ return { hasError:true, message: err?.message || "Unexpected UI error" }; }
  componentDidCatch(err:any){ console.error("UI error boundary", err); }
  render(){
    if (this.state.hasError) {
      return <div style={{minHeight:"100vh", display:"grid", placeItems:"center", padding:24, background:"#0b0f14", color:"#eef3f8"}}>
        <div style={{maxWidth:640, padding:28, border:"1px solid rgba(255,255,255,0.12)", borderRadius:18, background:"#151d29"}}>
          <h2 style={{marginTop:0}}>Something went wrong</h2>
          <p style={{color:"#9aa8b8"}}>{this.state.message}</p>
          <button onClick={()=>window.location.reload()} style={{padding:"12px 18px", borderRadius:10, border:0, background:"#ff7a45", color:"white", fontWeight:700}}>Reload</button>
        </div>
      </div>;
    }
    return this.props.children;
  }
}

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Protected({children}:{children:React.ReactNode}){
  const { user, ready } = useAuth();
  if (!ready) return <div style={{minHeight:'100vh', display:'grid', placeItems:'center', color:'#9aa8b8'}}>Loading RetailNova...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

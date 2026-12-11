import { createContext, useContext, useMemo, useState } from 'react';
import api from '../services/api';
const AuthContext=createContext(null);
export function AuthProvider({children}) {
  const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('sweety_user'))}catch{return null}});
  const [token,setToken]=useState(()=>localStorage.getItem('sweety_token'));
  const save=(data)=>{localStorage.setItem('sweety_token',data.token);localStorage.setItem('sweety_user',JSON.stringify(data.user));setToken(data.token);setUser(data.user)};
  const login=async(email,password)=>{const {data}=await api.post('/auth/login',{email,password});save(data.data)};
  const register=async(name,email,password)=>{const {data}=await api.post('/auth/register',{name,email,password});save(data.data)};
  const logout=()=>{localStorage.removeItem('sweety_token');localStorage.removeItem('sweety_user');setToken(null);setUser(null)};
  const value=useMemo(()=>({user,token,login,register,logout}),[user,token]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);

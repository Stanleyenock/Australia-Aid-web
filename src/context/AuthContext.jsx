import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { requireSupabase } from '../lib/supabase';

const AuthContext = createContext(null);

function mapProfile(profile, authUser) {
  return { id: authUser.id, fullName: profile?.full_name || authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'User',
    email: authUser.email || profile?.email || '', phone: profile?.phone || authUser.user_metadata?.phone || '',
    role: profile?.role === 'admin' ? 'admin' : 'user', createdAt: profile?.created_at || authUser.created_at };
}
async function getProfile(authUser) {
  const { data, error } = await requireSupabase().from('profiles').select('id, full_name, email, phone, role, created_at').eq('id', authUser.id).maybeSingle();
  if (error) throw error;
  return mapProfile(data, authUser);
}
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let client;
    try { client = requireSupabase(); } catch (configurationError) { console.warn(configurationError.message); setLoading(false); return; }
    client.auth.getSession().then(async ({ data, error }) => {
      if (error) console.error(error);
      if (data.session?.user) { try { setUser(await getProfile(data.session.user)); } catch (e) { console.error(e); } }
      setLoading(false);
    });
    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) { setUser(null); setLoading(false); }
      else { setLoading(true); Promise.resolve().then(() => getProfile(session.user)).then(setUser).catch((e) => { console.error(e); setUser(null); }).finally(() => setLoading(false)); }
    });
    return () => listener.subscription.unsubscribe();
  }, []);
  const value = useMemo(() => ({
    user, loading,
    async signIn(email, password) {
      const { data, error } = await requireSupabase().auth.signInWithPassword({ email: String(email).trim().toLowerCase(), password });
      if (error) throw error;
      const profile = await getProfile(data.user); setUser(profile); return profile;
    },
    async register({ fullName, email, phone, password }) {
      const { data, error } = await requireSupabase().auth.signUp({ email: String(email).trim().toLowerCase(), password,
        options: { data: { full_name: fullName.trim(), phone: phone?.trim() || '' } } });
      if (error) throw error;
      if (!data.user) throw new Error('Account registration did not return a user.');
      if (!data.session) throw new Error('Check your email to confirm your account, then sign in.');
      const { error: profileError } = await requireSupabase().from('profiles').upsert({ id: data.user.id, full_name: fullName.trim(), email: data.user.email, phone: phone?.trim() || '', role: 'user' });
      if (profileError) throw profileError;
      const profile = await getProfile(data.user); setUser(profile); return profile;
    },
    async signOut() { const { error } = await requireSupabase().auth.signOut(); if (error) throw error; setUser(null); },
  }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { const context = useContext(AuthContext); if (!context) throw new Error('useAuth must be used inside AuthProvider'); return context; }

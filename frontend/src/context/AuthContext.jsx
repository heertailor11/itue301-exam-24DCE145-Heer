import { createContext, useCallback, useContext, useState } from 'react';
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem('auth') || 'null');
  } catch {
    localStorage.removeItem('auth');
  }
  const [user, setUser] = useState(saved?.user || null);
  const [token, setToken] = useState(saved?.token || null);
  const [role, setRole] = useState(saved?.role || null);

  const login = useCallback((u, t) => {
    setUser(u); setToken(t); setRole(u.role);
    localStorage.setItem('auth', JSON.stringify({ user: u, token: t, role: u.role }));
  }, []);
  const logout = useCallback(() => {
    setUser(null); setToken(null); setRole(null);
    localStorage.removeItem('auth');
  }, []);
  return <AuthContext.Provider value={{ user, token, role, login, logout }}>{children}</AuthContext.Provider>;
}

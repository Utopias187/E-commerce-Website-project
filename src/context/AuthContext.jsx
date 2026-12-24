import { createContext, useContext, useState } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext(null);

const MS_PER_SECOND = 1000;

/* Read the saved login, ignoring one that has expired or is damaged. */
function readSession(token) {
  if (!token) return null;
  try {
    const { role, exp } = jwtDecode(token);
    return exp * MS_PER_SECOND > Date.now() ? { token, role } : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readSession(localStorage.getItem('jwt')));

  const login = token => {
    localStorage.setItem('jwt', token);
    setSession(readSession(token));
  };
  const logout = () => {
    localStorage.removeItem('jwt');
    setSession(null);
  };

  const value = {
    token: session?.token ?? null,
    isAdmin: session?.role === 'admin', // display only; the server checks every admin request
    login,
    logout,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

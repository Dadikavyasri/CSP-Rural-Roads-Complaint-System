import React, { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

function getStoredUser() {
  try {
    const storedUser = localStorage.getItem('authUser');
    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    localStorage.removeItem('authUser');
    localStorage.removeItem('authToken');
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  const value = useMemo(() => ({
    user,
    login: (token, authenticatedUser) => {
      localStorage.setItem('authToken', token);
      localStorage.setItem('authUser', JSON.stringify(authenticatedUser));
      setUser(authenticatedUser);
    },
    logout: () => {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      setUser(null);
    }
  }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

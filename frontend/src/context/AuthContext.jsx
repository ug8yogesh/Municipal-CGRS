import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userData, setUserData] = useState(() => {
    const stored = localStorage.getItem("cgrs_user");
    return stored ? JSON.parse(stored) : null;
  });

  const login = (data) => {
    setUserData(data);
    localStorage.setItem("cgrs_user", JSON.stringify(data));
  };

  const logout = () => {
    setUserData(null);
    localStorage.removeItem("cgrs_user");
  };

  useEffect(() => {
    if (userData) {
      localStorage.setItem("cgrs_user", JSON.stringify(userData));
    }
  }, [userData]);

  return (
    <AuthContext.Provider value={{ userData, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
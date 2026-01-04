import { createContext, useContext, useState } from "react";
const AuthContext = createContext();

const decodeJWT = (token) => {
  const payload = JSON.parse(atob(token.split(".")[1]));
  return payload;
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("role"));

  const login = (token) => {
    const decoded = decodeJWT(token);

    localStorage.setItem("token", token);
    localStorage.setItem("role", decoded.role.toLowerCase());

    setToken(token);
    setRole(decoded.role.toLowerCase());
  };

  const logout = () => {
    localStorage.clear();
    setToken(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

import { useEffect, useState } from "react";
import { AuthContext } from "./authContext";

const KEY = "cj-user";

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch (e) {
    return null;
  }
}

// PRACTICE MODE: no password is checked or stored. Replaced by the real backend in Stage 7.
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(load);

  useEffect(() => {
    try {
      if (user) localStorage.setItem(KEY, JSON.stringify(user));
      else localStorage.removeItem(KEY);
    } catch (e) {
      /* ignore */
    }
  }, [user]);

  const login = (email) => setUser({ name: email.split("@")[0], email, consent: false });
  const register = ({ name, email, consent }) => setUser({ name, email, consent });
  const logout = () => setUser(null);
  const updateUser = (patch) => setUser((u) => ({ ...u, ...patch }));

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
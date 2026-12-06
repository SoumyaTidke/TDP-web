import { useEffect, useState } from "react";
import { AuthContext } from "./authContext";
import { api } from "../lib/api";

function clearWizard() {
  try {
    sessionStorage.removeItem("cj-wizard");
  } catch (e) {
    /* ignore */
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Ask the server who is signed in (the session cookie decides)
  useEffect(() => {
    let live = true;
    try {
      localStorage.removeItem("cj-user"); // leftover from practice mode
    } catch (e) {
      /* ignore */
    }
    api
      .get("/me")
      .then((r) => live && setUser(r.user))
      .catch(() => {})
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, []);

  async function login(email, password) {
    const r = await api.post("/auth/login", { email, password });
    setUser(r.user);
  }

  async function register(payload) {
    const r = await api.post("/auth/register", payload);
    setUser(r.user);
  }

  async function logout() {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      /* the server session may already be gone */
    }
    clearWizard();
    setUser(null);
  }

  async function updateUser(patch) {
    const r = await api.patch("/me", patch);
    setUser(r.user);
  }

  async function removeAccount(password) {
    await api.delete("/me", { password });
    clearWizard();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, removeAccount }}>
      {children}
    </AuthContext.Provider>
  );
}
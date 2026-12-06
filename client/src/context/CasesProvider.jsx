
import { useCallback, useEffect, useState } from "react";
import { CasesContext } from "./casesContext";
import { useAuth } from "./authContext";
import { api } from "../lib/api";

// Server case -> the shape the pages use: id is the code ("C-001"), dbId is the number
const toCase = (c) => ({ ...c, dbId: c.id, id: c.code });

export default function CasesProvider({ children }) {
  const { user } = useAuth();
  const userId = user ? user.id : null;
  const [cases, setCases] = useState([]);
  const [loadedFor, setLoadedFor] = useState(null);

  const refresh = useCallback(async () => {
    if (userId === null) return;

    try {
      const r = await api.get("/cases");
      setCases(r.items.map(toCase));
    } catch {
      setCases([]);
    } finally {
      setLoadedFor(userId);
    }
  }, [userId]);

  // Load cases when the signed-in user changes.
  useEffect(() => {
    if (userId === null) return;

    let live = true;

    async function loadCases() {
      try {
        const r = await api.get("/cases");
        if (live) setCases(r.items.map(toCase));
      } catch {
        if (live) setCases([]);
      } finally {
        if (live) setLoadedFor(userId);
      }
    }

    loadCases();

    return () => {
      live = false;
    };
  }, [userId]);

  const loading = userId !== null && loadedFor !== userId;
  const visibleCases = userId === null ? [] : cases;

  async function addCase(data) {
    const body = {
      disputeType: data.disputeType,
      platform: data.platform,
      orderId: data.orderId,
      amount: data.amount,
      purchaseDate: data.purchaseDate,
      name: data.name,
    };

    const r = await api.post("/cases", body);
    const c = toCase(r.case);
    setCases((list) => [c, ...list]);
    return c;
  }

  async function setStatus(id, status) {
    const current = cases.find((c) => c.id === id);
    if (!current) return;

    const r = await api.patch(`/cases/${current.dbId}`, { status });
    setCases((list) =>
      list.map((c) => (c.id === id ? toCase(r.case) : c))
    );
  }

  async function removeCase(id) {
    const current = cases.find((c) => c.id === id);
    if (!current) return;

    await api.delete(`/cases/${current.dbId}`);
    setCases((list) => list.filter((c) => c.id !== id));
  }

  return (
    <CasesContext.Provider
      value={{
        cases: visibleCases,
        loading,
        refresh,
        addCase,
        setStatus,
        removeCase,
      }}
    >
      {children}
    </CasesContext.Provider>
  );
}

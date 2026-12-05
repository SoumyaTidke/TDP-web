import { useState } from "react";
import { CasesContext } from "./casesContext";
import { MOCK_CASES } from "../lib/mockCases";

export default function CasesProvider({ children }) {
  const [cases, setCases] = useState(MOCK_CASES);

  // Marking a case "Sent" for the first time starts its timeline
  const setStatus = (id, status) =>
    setCases((list) =>
      list.map((c) =>
        c.id === id
          ? { ...c, status, sentAt: status === "Sent" && !c.sentAt ? new Date().toISOString() : c.sentAt }
          : c
      )
    );

  return <CasesContext.Provider value={{ cases, setStatus }}>{children}</CasesContext.Provider>;
}
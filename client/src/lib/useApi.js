import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

// const { data, error, loading, reload } = useApi("/admin/overview");
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: "", loading: true });

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: "" }));
    return api
      .get(path)
      .then((data) => setState({ data, error: "", loading: false }))
      .catch((e) => setState({ data: null, error: e.message, loading: false }));
  }, [path]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}
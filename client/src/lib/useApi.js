
import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

// const { data, error, loading, reload } = useApi("/admin/overview");
export function useApi(path) {
  const [state, setState] = useState({
    data: null,
    error: "",
    loading: true,
  });

  const fetchData = useCallback(() => {
    return api
      .get(path)
      .then((data) => {
        setState({ data, error: "", loading: false });
      })
      .catch((e) => {
        setState({ data: null, error: e.message, loading: false });
      });
  }, [path]);

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: "" }));
    return fetchData();
  }, [fetchData]);

  useEffect(() => {
    let live = true;

    api
      .get(path)
      .then((data) => {
        if (live) setState({ data, error: "", loading: false });
      })
      .catch((e) => {
        if (live) setState({ data: null, error: e.message, loading: false });
      });

    return () => {
      live = false;
    };
  }, [path]);

  return { ...state, reload: load };
}

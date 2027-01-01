import { useEffect, useState } from "react";
import { depositSchemes as fallbackSchemes } from "../deposits/data";
import { loanProducts as fallbackLoans } from "../loans/data";
import { publicApi } from "../../services/api/backend";

const listeners = new Set();
let snapshot = { depositSchemes: fallbackSchemes, loanProducts: fallbackLoans, loading: true, error: "" };
let publicRequest;

function publish(next) {
  snapshot = next;
  listeners.forEach((listener) => listener(snapshot));
}

export function refreshPublicCatalog() {
  if (publicRequest) return publicRequest;
  publish({ ...snapshot, loading: true, error: "" });
  publicRequest = Promise.all([publicApi.getSchemes(), publicApi.getLoans()])
    .then(([remoteSchemes, remoteLoans]) => {
      const depositSchemes = Array.isArray(remoteSchemes) ? remoteSchemes : fallbackSchemes;
      const loanProducts = Array.isArray(remoteLoans) ? remoteLoans : fallbackLoans;
      publish({ depositSchemes, loanProducts, loading: false, error: "" });
      return snapshot;
    })
    .catch((error) => {
      publish({ ...snapshot, loading: false, error: error.message || "The catalog service could not be reached." });
      return snapshot;
    })
    .finally(() => {
      publicRequest = undefined;
    });
  return publicRequest;
}

export function useAdminData() {
  const [data, setData] = useState(snapshot);
  useEffect(() => {
    const update = (next) => setData(next);
    listeners.add(update);
    update(snapshot);
    void refreshPublicCatalog();
    return () => listeners.delete(update);
  }, []);
  return { ...data, refresh: refreshPublicCatalog };
}

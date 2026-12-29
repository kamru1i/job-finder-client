import {
  fetchSavedJobs,
  removeSavedJob,
  saveJob,
} from "@/lib/api";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";

const STORAGE_KEY = "jf_saved_jobs";
const SavedJobsContext = createContext(null);

function readLocalSavedIds() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function SavedJobsProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [savedIds, setSavedIds] = useState(() => readLocalSavedIds());
  const [savedJobsData, setSavedJobsData] = useState([]);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      return;
    }

    let cancelled = false;
    fetchSavedJobs()
      .then((data) => {
        if (cancelled) return;
        const ids = Array.isArray(data?.savedIds) ? data.savedIds : [];
        setSavedIds(ids);
        setSavedJobsData(Array.isArray(data?.jobs) ? data.jobs : []);
      })
      .catch(() => {
        // Keep current local state on transient failure
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, authLoading]);

  const isSaved = useCallback(
    (jobId) => savedIds.includes(String(jobId)),
    [savedIds]
  );

  const toggleSave = useCallback(
    async (jobId) => {
      const id = String(jobId);
      const currentlySaved = savedIds.includes(id);
      const nextIds = currentlySaved
        ? savedIds.filter((item) => item !== id)
        : [id, ...savedIds];

      setSavedIds(nextIds);

      if (isAuthenticated) {
        try {
          if (currentlySaved) {
            await removeSavedJob(id);
            setSavedJobsData((prev) => prev.filter((job) => job._id !== id));
          } else {
            await saveJob(id);
          }
        } catch (err) {
          setSavedIds(savedIds);
          throw err;
        }
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds));
      }

      return !currentlySaved;
    },
    [savedIds, isAuthenticated]
  );

  return (
    <SavedJobsContext.Provider
      value={{
        savedIds,
        savedJobsData,
        savedCount: savedIds.length,
        isSaved,
        toggleSave,
      }}
    >
      {children}
    </SavedJobsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSavedJobs() {
  const ctx = useContext(SavedJobsContext);
  if (!ctx) {
    throw new Error("useSavedJobs must be used inside SavedJobsProvider");
  }
  return ctx;
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, extractErrorMessage } from "../api/client";
import { DevFlowContext } from "./useDevFlow";

const readStoredJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export function DevFlowProvider({ children }) {
  const [user, setUser] = useState(() => readStoredJson("user", null));
  const [theme, setTheme] = useState(() => localStorage.getItem("devflow_theme") || "navy-gold");
  const [density, setDensity] = useState(() => localStorage.getItem("devflow_density") || "comfortable");

  const [projects, setProjects] = useState([]);
  const [issues, setIssues] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [services, setServices] = useState([]);

  const [loading, setLoading] = useState(() => Boolean(readStoredJson("user", null)?.email));
  const [syncing, setSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState(null);
  const [apiError, setApiError] = useState("");
  const [toasts, setToasts] = useState([]);
  const toastIdRef = useRef(1);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("devflow_theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-density", density);
    localStorage.setItem("devflow_density", density);
  }, [density]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message, type = "success") => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const fetchAllData = useCallback(async () => {
    const [pRes, iRes, dRes, sRes] = await Promise.all([
      api.get("/projects"),
      api.get("/issues"),
      api.get("/deployments"),
      api.get("/services"),
    ]);
    return {
      projects: Array.isArray(pRes.data) ? pRes.data : [],
      issues: Array.isArray(iRes.data) ? iRes.data : [],
      deployments: Array.isArray(dRes.data) ? dRes.data : [],
      services: Array.isArray(sRes.data) ? sRes.data : [],
    };
  }, []);

  useEffect(() => {
    if (!user?.email) return undefined;
    let cancelled = false;
    fetchAllData()
      .then((res) => {
        if (cancelled) return;
        setProjects(res.projects);
        setIssues(res.issues);
        setDeployments(res.deployments);
        setServices(res.services);
        setApiError("");
        setLastSynced(new Date());
      })
      .catch((err) => {
        if (cancelled) return;
        setApiError(extractErrorMessage(err, "Unable to reach backend API"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.email, fetchAllData]);

  const refreshAll = useCallback(
    async (silent = false) => {
      if (!user?.email) return false;
      setSyncing(true);
      try {
        const res = await fetchAllData();
        setProjects(res.projects);
        setIssues(res.issues);
        setDeployments(res.deployments);
        setServices(res.services);
        setApiError("");
        setLastSynced(new Date());
        if (!silent) notify("Workspace data synchronized", "info");
        return true;
      } catch (err) {
        const msg = extractErrorMessage(err, "Failed to synchronize workspace");
        setApiError(msg);
        if (!silent) notify(msg, "error");
        return false;
      } finally {
        setSyncing(false);
        setLoading(false);
      }
    },
    [user?.email, fetchAllData, notify]
  );

  const login = useCallback((nextUser) => {
    localStorage.setItem("user", JSON.stringify(nextUser));
    setLoading(true);
    setApiError("");
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("user");
    setProjects([]);
    setIssues([]);
    setDeployments([]);
    setServices([]);
    setLastSynced(null);
    setApiError("");
    setLoading(false);
    setUser(null);
  }, []);

  // Project mutations
  const createOrUpdateProject = useCallback(
    async (payload) => {
      const { data } = await api.post("/projects", payload);
      setProjects((prev) => {
        const exists = prev.some((p) => p._id === data._id);
        return exists ? prev.map((p) => (p._id === data._id ? data : p)) : [data, ...prev];
      });
      notify(
        data._updated
          ? `Updated project ${data.name} (${data.priority})`
          : `Created project ${data.name}`
      );
      return data;
    },
    [notify]
  );

  const updateProject = useCallback(
    async (id, payload) => {
      const { data } = await api.put(`/projects/${id}`, payload);
      setProjects((prev) => prev.map((p) => (p._id === id ? data : p)));
      setIssues((prev) =>
        prev.map((i) => (i.project?._id === id ? { ...i, project: data } : i))
      );
      setDeployments((prev) =>
        prev.map((d) => (d.project?._id === id ? { ...d, project: data } : d))
      );
      notify(`Saved changes to ${data.name}`);
      return data;
    },
    [notify]
  );

  const deleteProject = useCallback(
    async (id) => {
      await api.delete(`/projects/${id}`);
      setProjects((prev) => prev.filter((p) => p._id !== id));
      setIssues((prev) => prev.filter((i) => (i.project?._id || i.project) !== id));
      setDeployments((prev) => prev.filter((d) => (d.project?._id || d.project) !== id));
      notify("Project and linked records deleted", "info");
    },
    [notify]
  );

  // Issue mutations
  const createIssue = useCallback(
    async (payload) => {
      const { data } = await api.post("/issues", payload);
      setIssues((prev) => [data, ...prev]);
      notify(`Logged issue: ${data.title}`);
      return data;
    },
    [notify]
  );

  const updateIssue = useCallback(
    async (id, payload) => {
      const { data } = await api.put(`/issues/${id}`, payload);
      setIssues((prev) => prev.map((i) => (i._id === id ? data : i)));
      notify(`Issue updated (${data.status})`);
      return data;
    },
    [notify]
  );

  const deleteIssue = useCallback(
    async (id) => {
      await api.delete(`/issues/${id}`);
      setIssues((prev) => prev.filter((i) => i._id !== id));
      notify("Issue removed", "info");
    },
    [notify]
  );

  // Deployment mutations
  const createDeployment = useCallback(
    async (payload) => {
      const { data } = await api.post("/deployments", payload);
      setDeployments((prev) => [data, ...prev]);
      notify(`Deployment ${data.version} recorded in ${data.stage}`);
      return data;
    },
    [notify]
  );

  const updateDeployment = useCallback(
    async (id, payload) => {
      const { data } = await api.put(`/deployments/${id}`, payload);
      setDeployments((prev) => [data, ...prev.filter((d) => d._id !== id)]);
      notify(`Deployment ${data.version} updated (${data.stage} · ${data.status})`);
      return data;
    },
    [notify]
  );

  const deleteDeployment = useCallback(
    async (id) => {
      await api.delete(`/deployments/${id}`);
      setDeployments((prev) => prev.filter((d) => d._id !== id));
      notify("Deployment record deleted", "info");
    },
    [notify]
  );

  // Service mutations
  const createService = useCallback(
    async (payload) => {
      const { data } = await api.post("/services", payload);
      setServices((prev) => [data, ...prev]);
      notify(`Registered service: ${data.name}`);
      return data;
    },
    [notify]
  );

  const updateService = useCallback(
    async (id, payload) => {
      const { data } = await api.put(`/services/${id}`, payload);
      setServices((prev) => prev.map((s) => (s._id === id ? data : s)));
      notify(`Service ${data.name}: ${data.status}`);
      return data;
    },
    [notify]
  );

  const checkService = useCallback(
    async (id) => {
      const { data } = await api.post(`/services/${id}/check`);
      setServices((prev) => prev.map((s) => (s._id === id ? data : s)));
      if (data.checkedLive) {
        const type =
          data.status === "Healthy" ? "success" : data.status === "Warning" ? "info" : "error";
        const codeText = data.statusCode ? ` · HTTP ${data.statusCode}` : "";
        notify(`Ping ${data.name}: ${data.status} (${data.latencyMs ?? 0}ms${codeText})`, type);
      } else {
        notify(`Refreshed check time for ${data.name} (no URL configured)`, "info");
      }
      return data;
    },
    [notify]
  );

  const deleteService = useCallback(
    async (id) => {
      await api.delete(`/services/${id}`);
      setServices((prev) => prev.filter((s) => s._id !== id));
      notify("Service removed", "info");
    },
    [notify]
  );

  const value = useMemo(
    () => ({
      user,
      theme,
      setTheme,
      density,
      setDensity,
      projects,
      issues,
      deployments,
      services,
      loading,
      syncing,
      lastSynced,
      apiError,
      toasts,
      notify,
      dismissToast,
      refreshAll,
      login,
      logout,
      createOrUpdateProject,
      updateProject,
      deleteProject,
      createIssue,
      updateIssue,
      deleteIssue,
      createDeployment,
      updateDeployment,
      deleteDeployment,
      createService,
      updateService,
      checkService,
      deleteService,
    }),
    [
      user,
      theme,
      density,
      projects,
      issues,
      deployments,
      services,
      loading,
      syncing,
      lastSynced,
      apiError,
      toasts,
      notify,
      dismissToast,
      refreshAll,
      login,
      logout,
      createOrUpdateProject,
      updateProject,
      deleteProject,
      createIssue,
      updateIssue,
      deleteIssue,
      createDeployment,
      updateDeployment,
      deleteDeployment,
      createService,
      updateService,
      checkService,
      deleteService,
    ]
  );

  return <DevFlowContext.Provider value={value}>{children}</DevFlowContext.Provider>;
}

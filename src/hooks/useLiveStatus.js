import { useState, useEffect, useRef, useCallback } from "react";
import {
  getTablesStatus,
  getWorkersStatus,
  getZonesOccupancy,
} from "@/features/dashboard/liveStatusApi";
import { getRealtimeKpis } from "@/features/reports/kpisapi";

// Derive the WS URL from VITE_API_URL so there's no second env var to keep
// in sync. e.g. VITE_API_URL="http://127.0.0.1:8000/api/v1"
// -> ws://127.0.0.1:8000/ws/dashboard
function getWsUrl() {
  const apiUrl = new URL(import.meta.env.VITE_API_URL);
  const wsProtocol = apiUrl.protocol === "https:" ? "wss:" : "ws:";
  return `${wsProtocol}//${apiUrl.host}/ws/dashboard`;
}

/**
 * Owns live tables/workers/zones state for the dashboard.
 *
 * - Loads current state via REST on mount (required first — the socket only
 *   streams events that happen AFTER it connects, no initial snapshot).
 * - Opens /ws/dashboard and reduces incoming events into the same state.
 * - Close code 1008 = auth failure -> same handling as a REST 401
 *   (api.js's interceptor already does this for REST; we mirror it here
 *   since the socket doesn't go through axios).
 * - No missed-event replay on reconnect -> re-fetch REST state each time
 *   the socket reconnects.
 */
export function useLiveStatus() {
  const [tables, setTables] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [zones, setZones] = useState([]);
  // Only piece of /kpis/realtime not derivable from tables/workers state —
  // this hook doesn't track individual customer sessions, just the count.
  // Seeded once from the initial snapshot, then nudged by CUSTOMER_SEATED /
  // CUSTOMER_LEFT events so it stays live without re-polling the endpoint.
  const [customersCurrent, setCustomersCurrent] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const socketRef = useRef(null);
  const retryTimeoutRef = useRef(null);
  const retryDelayRef = useRef(1000);
  const unmountedRef = useRef(false);
  // Holds the latest connectSocket so the reconnect timeout below can call
  // it without referencing the `const connectSocket` binding directly —
  // that self-reference inside its own useCallback body is a temporal
  // dead zone error (can't access before initialization).
  const connectSocketRef = useRef(null);

  const loadInitialState = useCallback(async () => {
    setError(null);
    try {
      const [tablesRes, workersRes, zonesRes, kpisRes] = await Promise.all([
        getTablesStatus(),
        getWorkersStatus(),
        getZonesOccupancy(),
        getRealtimeKpis(),
      ]);
      if (unmountedRef.current) return;
      setTables(tablesRes.data.tables);
      setWorkers(workersRes.data.workers);
      setZones(zonesRes.data.zones);
      setCustomersCurrent(kpisRes.data.customers_current);
    } catch {
      // 401s are already handled globally by the axios interceptor
      // (clears token, redirects to /login). Anything else is likely
      // the API being down.
      if (!unmountedRef.current) {
        setError("Could not load live status.");
      }
    } finally {
      if (!unmountedRef.current) setIsLoading(false);
    }
  }, []);

  const handleEvent = useCallback((eventType, msg) => {
    switch (eventType) {
      case "TABLE_STATE_CHANGED": {
        setTables((prev) =>
          prev.map((t) =>
            t.zone_id === msg.zone_id
              ? { ...t, status: msg.details.new_state.toUpperCase() }
              : t,
          ),
        );
        break;
      }

      case "STAFF_IDLE": {
        setWorkers((prev) => {
          const exists = prev.some((w) => w.entity_id === msg.global_id);
          if (exists) {
            return prev.map((w) =>
              w.entity_id === msg.global_id ? { ...w, status: "IDLE" } : w,
            );
          }
          // Worker not seen before this session (e.g. first sighting) —
          // .map() alone can never add a new entry, only update an
          // existing one, so without this branch a brand-new worker
          // silently never appears until the next full page refresh.
          return [
            ...prev,
            {
              entity_id: msg.global_id,
              camera_id: msg.camera_id,
              zone_id: msg.zone_id,
              status: "IDLE",
            },
          ];
        });
        break;
      }

      case "WORKER_ACTIVE": {
        setWorkers((prev) => {
          const exists = prev.some((w) => w.entity_id === msg.global_id);
          if (exists) {
            return prev.map((w) =>
              w.entity_id === msg.global_id ? { ...w, status: "ACTIVE" } : w,
            );
          }
          return [
            ...prev,
            {
              entity_id: msg.global_id,
              camera_id: msg.camera_id,
              zone_id: msg.zone_id,
              status: "ACTIVE",
            },
          ];
        });
        break;
      }

      case "ZONE_OCCUPANCY_CHANGE": {
        setZones((prev) =>
          prev.map((z) =>
            z.zone_id === msg.zone_id
              ? { ...z, count: msg.details.new_count }
              : z,
          ),
        );
        break;
      }

      case "CUSTOMER_SEATED": {
        setCustomersCurrent((prev) => prev + 1);
        break;
      }

      case "CUSTOMER_LEFT": {
        setCustomersCurrent((prev) => Math.max(0, prev - 1));
        break;
      }

      // ZONE_TRANSITION / DELAY_ALERT / NEW_ALERT: not part of this hook's
      // state. NEW_ALERT in particular belongs to the alerts feature —
      // handle it there (useAlertsSocket), not here.
      default:
        break;
    }
  }, []);

  const connectSocket = useCallback(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
      return;
    }

    const socket = new WebSocket(`${getWsUrl()}?token=${token}`);
    socketRef.current = socket;

    socket.onopen = () => {
      retryDelayRef.current = 1000;
    };

    socket.onmessage = (event) => {
      let data;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      handleEvent(data.event_type, data);
    };

    socket.onclose = (event) => {
      socketRef.current = null;
      if (unmountedRef.current) return;

      if (event.code === 1008) {
        localStorage.removeItem("token");
        window.location.href = "/login";
        return;
      }

      retryTimeoutRef.current = setTimeout(async () => {
        await loadInitialState(); // no missed-event replay -> re-sync via REST
        connectSocketRef.current();
      }, retryDelayRef.current);
      retryDelayRef.current = Math.min(retryDelayRef.current * 2, 15000);
    };
  }, [handleEvent, loadInitialState]);

  // Keep the ref pointed at the current connectSocket. This runs after
  // render (not during it), which is what refs require.
  useEffect(() => {
    connectSocketRef.current = connectSocket;
  }, [connectSocket]);

  useEffect(() => {
    unmountedRef.current = false;

    (async () => {
      await loadInitialState();
      if (!unmountedRef.current) connectSocket();
    })();

    return () => {
      unmountedRef.current = true;
      clearTimeout(retryTimeoutRef.current);
      socketRef.current?.close(1000, "component unmounted");
    };
  }, [loadInitialState, connectSocket]);

  // Derived from tables/workers state (already kept live by WS events
  // above) rather than a second fetch — matches the docs' guidance to
  // update these incrementally from WS events instead of re-polling
  // /kpis/realtime.
  const tablesOccupied = tables.filter((t) => t.status === "OCCUPIED").length;
  const tablesDirty = tables.filter((t) => t.status === "DIRTY").length;
  const workersActive = workers.filter((w) => w.status === "ACTIVE").length;
  const workersIdle = workers.filter((w) => w.status === "IDLE").length;

  return {
    tables,
    workers,
    zones,
    isLoading,
    error,
    kpis: {
      tablesOccupied,
      tablesDirty,
      customersCurrent,
      workersCurrent: workers.length,
      workersActive,
      workersIdle,
    },
  };
}

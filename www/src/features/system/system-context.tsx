import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getNodeCount, getServerStatus, type ServerStatus } from "@/services/bst-api";

type SystemState = {
  isChecking: boolean;
  isConnected: boolean;
  isTreeReady: boolean;
  nodeCount: number | null;
  lastCheckedAt: string | null;
  error: string | null;
};

type SystemContextValue = SystemState & {
  refresh: () => Promise<void>;
  setPollingPaused: (paused: boolean) => void;
};

const initialState: SystemState = {
  isChecking: true,
  isConnected: false,
  isTreeReady: false,
  nodeCount: null,
  lastCheckedAt: null,
  error: null,
};

const SystemContext = createContext<SystemContextValue | null>(null);

export function SystemProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SystemState>(initialState);
  const [pollingPaused, setPollingPaused] = useState(false);

  const refresh = useCallback(async () => {
    let status: ServerStatus;

    try {
      status = await getServerStatus();
    } catch (cause) {
      setState((current) => ({
        ...current,
        isChecking: false,
        isConnected: false,
        isTreeReady: false,
        nodeCount: null,
        lastCheckedAt: new Date().toISOString(),
        error: cause instanceof Error ? cause.message : "Gagal memeriksa server.",
      }));
      return;
    }

    if (!status.treeReady) {
      setState({
        isChecking: false,
        isConnected: true,
        isTreeReady: false,
        nodeCount: 0,
        lastCheckedAt: new Date().toISOString(),
        error: status.message.toLowerCase().includes("anomaly") ? status.message : null,
      });
      return;
    }

    try {
      const nodeCount = await getNodeCount();
      setState({
        isChecking: false,
        isConnected: true,
        isTreeReady: true,
        nodeCount,
        lastCheckedAt: new Date().toISOString(),
        error: null,
      });
    } catch (cause) {
      setState({
        isChecking: false,
        isConnected: true,
        isTreeReady: true,
        nodeCount: null,
        lastCheckedAt: new Date().toISOString(),
        error: cause instanceof Error ? cause.message : "Gagal mengambil jumlah node.",
      });
    }
  }, []);

  useEffect(() => {
    if (pollingPaused) {
      return;
    }

    void refresh();
    const interval = window.setInterval(() => void refresh(), 15_000);
    return () => window.clearInterval(interval);
  }, [pollingPaused, refresh]);

  const value = useMemo(
    () => ({ ...state, refresh, setPollingPaused }),
    [state, refresh],
  );

  return <SystemContext.Provider value={value}>{children}</SystemContext.Provider>;
}

export function useSystem() {
  const context = useContext(SystemContext);

  if (!context) {
    throw new Error("useSystem must be used within SystemProvider.");
  }

  return context;
}

import { useState, useEffect, useRef, useCallback } from "react";
import { WebSocketMessage, Metrics, Activity } from "@/types";

export function useDashboardWebSocket(url: string = "ws://localhost:18574") {
  const [isConnected, setIsConnected] = useState(false);
  const [metrics, setMetrics] = useState<Metrics>({
    activeUsers: 0,
    revenue: 0,
    orders: 0,
    conversionRate: 0,
  });
  const [activities, setActivities] = useState<Activity[]>([]);
  const [error, setError] = useState<string | null>(null);

  const ws = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 10;

  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      try {
        ws.current.send(JSON.stringify(message));
        return true;
      } catch (err) {
        console.error("Error sending WebSocket message:", err);
        return false;
      }
    } else {
      console.warn(
        "WebSocket is not connected. Current state:",
        ws.current?.readyState
      );
      return false;
    }
  }, []);

  const handleMessage = useCallback((message: WebSocketMessage) => {
    try {
      switch (message.type) {
        case "initial_data":
          if (message.data && typeof message.data === "object") {
            const data = message.data as {
              metrics?: Metrics;
              activities?: Activity[];
            };
            if (data.metrics) {
              setMetrics(data.metrics);
            }
            if (data.activities) {
              setActivities(data.activities);
            }
          }
          break;

        case "metrics_update":
          if (message.data && typeof message.data === "object") {
            setMetrics(message.data as Metrics);
          }
          break;

        case "new_activity":
          if (message.data && typeof message.data === "object") {
            setActivities((prev) => [
              message.data as Activity,
              ...prev.slice(0, 19),
            ]); // Keep last 20
          }
          break;

        case "data_response":
          if (message.data && typeof message.data === "object") {
            const data = message.data as {
              metrics?: Metrics;
              activities?: Activity[];
            };
            if (data.metrics) {
              setMetrics(data.metrics);
            }
            if (data.activities) {
              setActivities(data.activities);
            }
          }
          break;

        case "pong":
          console.log("Received pong:", message.timestamp);
          break;

        default:
          console.log("Unknown message type:", message.type);
      }
    } catch (err) {
      console.error("Error handling WebSocket message:", err);
    }
  }, []);

  const connect = useCallback(() => {
    // Clean up any existing connection
    if (ws.current) {
      ws.current.close();
      ws.current = null;
    }

    try {
      console.log("Attempting to connect to WebSocket:", url);
      ws.current = new WebSocket(url);

      ws.current.onopen = () => {
        console.log("WebSocket connected successfully");
        setIsConnected(true);
        setError(null);
        reconnectAttempts.current = 0;

        // Request initial data
        if (ws.current && ws.current.readyState === WebSocket.OPEN) {
          try {
            ws.current.send(JSON.stringify({ type: "request_data" }));
          } catch (err) {
            console.error("Error sending initial request:", err);
          }
        }
      };

      ws.current.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          // Handle message inline to avoid dependency issues
          switch (message.type) {
            case "initial_data":
              if (message.data && typeof message.data === "object") {
                const data = message.data as {
                  metrics?: any;
                  activities?: any[];
                };
                if (data.metrics) {
                  setMetrics(data.metrics);
                }
                if (data.activities) {
                  setActivities(data.activities);
                }
              }
              break;

            case "metrics_update":
              if (message.data && typeof message.data === "object") {
                setMetrics(message.data);
              }
              break;

            case "activity_update":
              if (message.data && Array.isArray(message.data)) {
                setActivities(message.data);
              }
              break;

            case "new_activity":
              if (message.data && typeof message.data === "object") {
                setActivities((prev) => [message.data, ...prev.slice(0, 49)]);
              }
              break;

            case "pong":
              console.log("Received pong:", message.timestamp);
              break;

            default:
              console.log("Unknown message type:", message.type);
          }
        } catch (err) {
          console.error("Error parsing WebSocket message:", err);
        }
      };

      ws.current.onclose = (event) => {
        console.log(
          "WebSocket disconnected. Code:",
          event.code,
          "Reason:",
          event.reason
        );
        setIsConnected(false);

        // Only attempt to reconnect if it wasn't a manual disconnect
        if (
          event.code !== 1000 &&
          reconnectAttempts.current < maxReconnectAttempts
        ) {
          reconnectAttempts.current++;
          const delay = Math.min(
            1000 * Math.pow(2, reconnectAttempts.current),
            10000
          );

          console.log(
            `Attempting to reconnect in ${delay}ms (attempt ${reconnectAttempts.current}/${maxReconnectAttempts})`
          );

          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, delay);
        } else if (reconnectAttempts.current >= maxReconnectAttempts) {
          setError(
            "Failed to connect to WebSocket server. Please check if the server is running."
          );
        }
      };

      ws.current.onerror = (event) => {
        console.error(
          "Dashboard WebSocket error:",
          event,
          "ReadyState:",
          ws.current?.readyState
        );
        setError(
          "WebSocket connection error. Make sure the server is running on port 18574."
        );
      };
    } catch (err) {
      console.error("Error creating WebSocket connection:", err);
      setError("Failed to create WebSocket connection");
    }
  }, [url]);

  const sendPing = useCallback(() => {
    return sendMessage({ type: "ping", timestamp: new Date().toISOString() });
  }, [sendMessage]);

  const requestData = useCallback(() => {
    return sendMessage({ type: "request_data" });
  }, [sendMessage]);

  const simulateActivity = useCallback(() => {
    return sendMessage({ type: "simulate_activity" });
  }, [sendMessage]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (ws.current) {
      ws.current.close(1000); // Normal closure
      ws.current = null;
    }

    setIsConnected(false);
    reconnectAttempts.current = maxReconnectAttempts; // Prevent auto-reconnect
  }, []);

  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  return {
    isConnected,
    metrics,
    activities,
    error,
    sendPing,
    requestData,
    simulateActivity,
    disconnect,
    reconnect: connect,
  };
}

// Export the hook with the old name for backward compatibility
export const useWebSocket = useDashboardWebSocket;

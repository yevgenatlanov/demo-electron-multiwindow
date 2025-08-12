"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { User, WebSocketMessage } from "@/types";

export function useUsersWebSocket(url: string = "ws://localhost:18574") {
  const [isConnected, setIsConnected] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);

  const ws = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 3;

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
            const data = message.data as { users?: User[] };
            if (data.users) {
              setUsers(data.users);
            }
          }
          break;
        case "users_response":
        case "users_update":
          if (Array.isArray(message.data)) {
            setUsers(message.data);
          }
          break;
        default:
          // Handle other message types if needed
          break;
      }
    } catch (err) {
      console.error("Error handling WebSocket message:", err);
      setError("Failed to process server message");
    }
  }, []);

  const connect = useCallback(() => {
    try {
      if (ws.current?.readyState === WebSocket.OPEN) {
        return;
      }

      setError(null);
      ws.current = new WebSocket(url);

      ws.current.onopen = () => {
        console.log("Users WebSocket connected");
        setIsConnected(true);
        setError(null);
        reconnectAttempts.current = 0;

        // Request initial users data
        if (ws.current && ws.current.readyState === WebSocket.OPEN) {
          try {
            ws.current.send(JSON.stringify({ type: "request_users" }));
          } catch (err) {
            console.error("Error sending initial request:", err);
          }
        }
      };

      ws.current.onclose = (event) => {
        console.log("Users WebSocket disconnected:", event.code, event.reason);
        setIsConnected(false);

        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++;
          console.log(
            `Attempting to reconnect (${reconnectAttempts.current}/${maxReconnectAttempts})...`
          );
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, 2000 * reconnectAttempts.current);
        } else {
          setError("Connection lost. Please refresh the page.");
        }
      };

      ws.current.onerror = (event) => {
        console.error("Users WebSocket error:", event.type);
        setError("Connection error occurred");
        setIsConnected(false);
      };

      ws.current.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          // Handle message inline to avoid dependency issues
          switch (message.type) {
            case "initial_data":
              if (message.data && typeof message.data === "object") {
                const data = message.data as { users?: User[] };
                if (data.users) {
                  setUsers(data.users);
                }
              }
              break;
            case "users_response":
            case "users_update":
              if (Array.isArray(message.data)) {
                setUsers(message.data);
              }
              break;
            default:
              // Handle other message types if needed
              break;
          }
        } catch (err) {
          console.error("Error parsing WebSocket message:", err);
          setError("Failed to parse server message");
        }
      };
    } catch (err) {
      console.error("Error creating WebSocket connection:", err);
      setError("Failed to establish connection");
    }
  }, [url]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (ws.current) {
      ws.current.close();
      ws.current = null;
    }

    setIsConnected(false);
    reconnectAttempts.current = 0;
  }, []);

  const requestUsers = useCallback(() => {
    return sendMessage({ type: "request_users" });
  }, [sendMessage]);

  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  return {
    isConnected,
    users,
    error,
    requestUsers,
    disconnect,
    reconnect: connect,
  };
}

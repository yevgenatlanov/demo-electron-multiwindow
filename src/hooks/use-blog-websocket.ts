"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { BlogPost, WebSocketMessage } from "@/types";

export function useBlogWebSocket(url: string = "ws://localhost:18574") {
  const [isConnected, setIsConnected] = useState(false);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [error, setError] = useState<string | null>(null);

  const ws = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 10; // Increased from 3 to 10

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
            const data = message.data as { blogPosts?: BlogPost[] };
            if (data.blogPosts) {
              setBlogPosts(data.blogPosts);
            }
          }
          break;

        case "blog_posts_response":
          if (message.data && Array.isArray(message.data)) {
            setBlogPosts(message.data as BlogPost[]);
          }
          break;

        case "blog_posts_update":
          if (message.data && Array.isArray(message.data)) {
            setBlogPosts(message.data as BlogPost[]);
          }
          break;

        case "new_blog_post":
          if (message.data && typeof message.data === "object") {
            setBlogPosts((prev) => [
              message.data as BlogPost,
              ...prev.slice(0, 49),
            ]); // Keep last 50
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
      console.log("Attempting to connect to WebSocket for blog:", url);
      ws.current = new WebSocket(url);

      ws.current.onopen = () => {
        console.log("Blog WebSocket connected successfully");
        setIsConnected(true);
        setError(null);
        reconnectAttempts.current = 0;

        // Request initial blog posts data
        if (ws.current && ws.current.readyState === WebSocket.OPEN) {
          try {
            ws.current.send(JSON.stringify({ type: "request_blog_posts" }));
          } catch (err) {
            console.error("Error sending initial request:", err);
          }
        }
      };

      ws.current.onmessage = (event: MessageEvent) => {
        try {
          const message = JSON.parse(event.data);

          // Handle message inline to avoid dependency issues
          switch (message.type) {
            case "initial_data":
              if (message.data && typeof message.data === "object") {
                const data = message.data as { blogPosts?: BlogPost[] };
                if (data.blogPosts) {
                  setBlogPosts(data.blogPosts);
                }
              }
              break;

            case "blog_posts_response":
              if (message.data && Array.isArray(message.data)) {
                setBlogPosts(message.data as BlogPost[]);
              }
              break;

            case "blog_posts_update":
              if (message.data && Array.isArray(message.data)) {
                setBlogPosts(message.data as BlogPost[]);
              }
              break;

            case "new_blog_post":
              if (message.data && typeof message.data === "object") {
                setBlogPosts((prev) => [
                  message.data as BlogPost,
                  ...prev.slice(0, 49),
                ]); // Keep last 50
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
      };

      ws.current.onclose = (event: CloseEvent) => {
        console.log(
          "Blog WebSocket disconnected. Code:",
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
          "Blog WebSocket error:",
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

  const requestBlogPosts = useCallback(() => {
    return sendMessage({ type: "request_blog_posts" });
  }, [sendMessage]);

  const addBlogPost = useCallback(() => {
    return sendMessage({ type: "add_blog_post" });
  }, [sendMessage]);

  const sendPing = useCallback(() => {
    return sendMessage({ type: "ping", timestamp: new Date().toISOString() });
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
    blogPosts,
    error,
    requestBlogPosts,
    addBlogPost,
    sendPing,
    disconnect,
    reconnect: connect,
  };
}

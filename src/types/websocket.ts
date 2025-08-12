// WebSocket related types

export interface WebSocketMessage {
  type: string;
  data?: unknown;
  timestamp?: string;
}

export interface Metrics {
  activeUsers: number;
  revenue: number;
  orders: number;
  conversionRate: number;
}

export interface Activity {
  id: string;
  type: string;
  user: string;
  timestamp: string;
  amount: number;
  details?: string;
}

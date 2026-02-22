import express from "express";
import { createServer } from "http";
import { WebSocketServer } from "ws";

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });

interface ServiceHealth {
  name: string;
  status: "healthy" | "degraded" | "down";
  latency: number;
  uptime: number;
  errorRate: number;
  requestsPerMin: number;
}

const services: ServiceHealth[] = [
  { name: "auth-service", status: "healthy", latency: 45, uptime: 99.9, errorRate: 0.1, requestsPerMin: 1200 },
  { name: "payment-service", status: "healthy", latency: 120, uptime: 99.5, errorRate: 0.5, requestsPerMin: 800 },
  { name: "user-service", status: "healthy", latency: 30, uptime: 99.99, errorRate: 0.01, requestsPerMin: 2000 },
  { name: "notification-service", status: "degraded", latency: 350, uptime: 97.2, errorRate: 2.8, requestsPerMin: 500 },
  { name: "analytics-service", status: "healthy", latency: 85, uptime: 99.7, errorRate: 0.3, requestsPerMin: 1500 },
];

function randomize(service: ServiceHealth): ServiceHealth {
  return {
    ...service,
    latency: Math.max(10, service.latency + (Math.random() - 0.5) * 40),
    errorRate: Math.max(0, service.errorRate + (Math.random() - 0.5) * 0.5),
    requestsPerMin: Math.max(100, service.requestsPerMin + Math.floor((Math.random() - 0.5) * 200)),
  };
}

wss.on("connection", (ws) => {
  const interval = setInterval(() => {
    const data = services.map(randomize);
    ws.send(JSON.stringify({ type: "health-update", services: data, timestamp: Date.now() }));
  }, 2000);
  ws.on("close", () => clearInterval(interval));
});

app.get("/api/services", (_req, res) => res.json(services));

server.listen(3000, () => console.log("Monitor running on port 3000"));

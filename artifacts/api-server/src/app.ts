import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { createProxyMiddleware } from "http-proxy-middleware";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Local routes (health check etc.)
app.use("/api", router);

// Proxy all remaining /api/* requests to the external .NET backend
const externalApiUrl = process.env.EXPO_API_URL || "https://localhost:7144";

app.use(
  "/api",
  createProxyMiddleware({
    target: externalApiUrl,
    changeOrigin: true,
    secure: false,
    on: {
      error(err, _req, res) {
        logger.error({ err }, "Proxy error");
        if (res && "status" in res) {
          (res as express.Response).status(502).json({ error: "External API unavailable" });
        }
      },
    },
  }),
);

export default app;

import { httpRouter } from "convex/server";
import { authComponent, createAuth } from "./auth";

const http = httpRouter();

// Register auth routes with CORS support for client-side apps
authComponent.registerRoutes(http, createAuth, { cors: true });

export default http;

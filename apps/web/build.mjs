import { build } from "vite";

// The local backend may set NODE_ENV=development in the shared .env.
process.env.NODE_ENV = "production";
await build();

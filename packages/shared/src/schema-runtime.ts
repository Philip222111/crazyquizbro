import { z } from "zod";

// Configure before constructing any object schema. Even the JIT capability
// probe would trigger a violation under the browser's script policy.
if (typeof window !== "undefined") z.config({ jitless: true });

export { z };

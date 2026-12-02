import type { LoggerService } from "@nestjs/common";
import { LOG_LEVELS, type LogLevel } from "../config/runtime-config.js";

type SafeFields = Record<string, string | number | boolean | undefined>;

export class JsonLogger implements LoggerService {
  constructor(
    private readonly threshold: LogLevel,
    private readonly sink: (line: string) => void = console.log,
  ) {}

  event(level: LogLevel, event: string, fields: SafeFields = {}) {
    if (LOG_LEVELS.indexOf(level) < LOG_LEVELS.indexOf(this.threshold)) return;
    this.sink(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level,
        event,
        ...fields,
      }),
    );
  }

  // Framework strings may contain connection strings, paths or stack traces.
  log() {
    this.event("DEBUG", "nest.info");
  }
  error() {
    this.event("ERROR", "nest.error");
  }
  warn() {
    this.event("WARN", "nest.warning");
  }
  debug() {
    this.event("DEBUG", "nest.debug");
  }
  verbose() {
    this.event("DEBUG", "nest.verbose");
  }
  fatal() {
    this.event("ERROR", "nest.fatal");
  }
}

/*
 * Client-side logging. Replaces the backend error log stored on PostgreSQL:
 * entries never leave the browser (console + bounded in-memory buffer).
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

export type LogContext = Readonly<Record<string, unknown>>;

export interface LogEntry {
  readonly level: LogLevel;
  readonly message: string;
  readonly timestamp: string;
  readonly context?: LogContext;
}

export interface Logger {
  debug(message: string, context?: LogContext): void;
  info(message: string, context?: LogContext): void;
  warn(message: string, context?: LogContext): void;
  error(message: string, context?: LogContext): void;
}

const LEVELS: readonly LogLevel[] = ["debug", "info", "warn", "error"];

const fromSink = (sink: (entry: LogEntry) => void, now: () => Date): Logger => {
  const emit = (level: LogLevel) => (message: string, context?: LogContext) =>
    sink({ level, message, timestamp: now().toISOString(), context });
  return {
    debug: emit("debug"),
    info: emit("info"),
    warn: emit("warn"),
    error: emit("error"),
  };
};

/** Minimal console surface, so tests can inject a fake. */
export type ConsoleLike = Pick<Console, LogLevel>;

export function createConsoleLogger(
  options: { minLevel?: LogLevel; target?: ConsoleLike; now?: () => Date } = {},
): Logger {
  const {
    minLevel = "warn",
    target = console,
    now = () => new Date(),
  } = options;
  const threshold = LEVELS.indexOf(minLevel);
  return fromSink((entry) => {
    if (LEVELS.indexOf(entry.level) < threshold) {
      return;
    }
    const args: unknown[] = [`[fisco-fiasco] ${entry.message}`];
    if (entry.context) {
      args.push(entry.context);
    }
    target[entry.level](...args);
  }, now);
}

export interface MemoryLogger extends Logger {
  /** Oldest first; at most `capacity` entries are kept. */
  entries(): readonly LogEntry[];
  clear(): void;
}

export function createMemoryLogger(
  options: { capacity?: number; now?: () => Date } = {},
): MemoryLogger {
  const { capacity = 100, now = () => new Date() } = options;
  let buffer: LogEntry[] = [];
  const logger = fromSink((entry) => {
    buffer.push(entry);
    if (buffer.length > capacity) {
      buffer = buffer.slice(buffer.length - capacity);
    }
  }, now);
  return {
    ...logger,
    entries: () => [...buffer],
    clear: () => {
      buffer = [];
    },
  };
}

/** Fans every entry out to all the given loggers. */
export function combineLoggers(...loggers: readonly Logger[]): Logger {
  const fanOut =
    (level: LogLevel) => (message: string, context?: LogContext) => {
      for (const logger of loggers) {
        logger[level](message, context);
      }
    };
  return {
    debug: fanOut("debug"),
    info: fanOut("info"),
    warn: fanOut("warn"),
    error: fanOut("error"),
  };
}

export const noopLogger: Logger = {
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
};

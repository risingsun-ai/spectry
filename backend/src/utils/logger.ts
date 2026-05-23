type LogLevel = 'error' | 'warn' | 'info' | 'debug';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  meta?: Record<string, unknown>;
}

class Logger {
  private formatEntry(level: LogLevel, message: string, meta?: Record<string, unknown>): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      meta,
    };
  }

  private output(entry: LogEntry): void {
    const output = JSON.stringify(entry);
    if (entry.level === 'error') {
      process.stderr.write(output + '\n');
    } else {
      process.stdout.write(output + '\n');
    }
  }

  error(message: string, meta?: Record<string, unknown>): void {
    this.output(this.formatEntry('error', message, meta));
  }

  warn(message: string, meta?: Record<string, unknown>): void {
    this.output(this.formatEntry('warn', message, meta));
  }

  info(message: string, meta?: Record<string, unknown>): void {
    this.output(this.formatEntry('info', message, meta));
  }

  debug(message: string, meta?: Record<string, unknown>): void {
    if (process.env.NODE_ENV !== 'production') {
      this.output(this.formatEntry('debug', message, meta));
    }
  }
}

export const logger = new Logger();

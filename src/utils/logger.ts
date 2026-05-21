export class Logger {
  private context: string;

  constructor(context: string) {
    this.context = context;
  }

  info(message: string, ...args: any[]) {
    console.log(`[${this.context}] ℹ️  ${message}`, ...args);
  }

  warn(message: string, ...args: any[]) {
    console.log(`[${this.context}] ⚠️  ${message}`, ...args);
  }

  error(message: string, ...args: any[]) {
    console.error(`[${this.context}] ❌ ${message}`, ...args);
  }

  success(message: string, ...args: any[]) {
    console.log(`[${this.context}] ✅ ${message}`, ...args);
  }

  debug(message: string, ...args: any[]) {
    if (process.env.DEBUG) {
      console.log(`[${this.context}] 🔍 ${message}`, ...args);
    }
  }
}

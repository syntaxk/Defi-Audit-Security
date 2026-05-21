import axios from "axios";
import { Vulnerability } from "../../config/vulnerabilities";
import { TestResult } from "../tester/fork-tester";
import { Logger } from "../utils/logger";

export class TelegramAlert {
  private logger: Logger;
  private botToken: string;
  private chatId: string;

  constructor(botToken: string, chatId: string) {
    this.logger = new Logger("TelegramAlert");
    this.botToken = botToken;
    this.chatId = chatId;
  }

  /**
   * Send vulnerability found alert
   */
  async sendVulnerabilityAlert(
    protocol: string,
    chain: string,
    vulnerabilities: Vulnerability[],
    contractAddress: string
  ): Promise<void> {
    const severityEmoji: Record<string, string> = {
      critical: "🔴",
      high: "🟠",
      medium: "🟡",
      low: "🟢",
      informational: "⚪",
    };

    let message = `
🛡️ <b>DeFi Security Alert</b>

📋 <b>Protocol:</b> ${protocol}
⛓️ <b>Chain:</b> ${chain}
📍 <b>Contract:</b> <code>${contractAddress}</code>
🔍 <b>Vulnerabilities Found:</b> ${vulnerabilities.length}

═══════════════════════════════
`;

    for (const vuln of vulnerabilities) {
      message += `
${severityEmoji[vuln.severity]} <b>${vuln.title}</b>
├ Type: ${vuln.type}
├ Severity: ${vuln.severity.toUpperCase()}
├ Confidence: ${vuln.confidence}%
└ Impact: ${vuln.impact.substring(0, 100)}...
`;
    }

    message += `
═══════════════════════════════
⚠️ Action required: Review and test exploits
`;

    await this.sendMessage(message);
  }

  /**
   * Send exploit test result alert
   */
  async sendTestResultAlert(
    exploitId: string,
    result: TestResult,
    contractAddress: string
  ): Promise<void> {
    const statusEmoji = result.success ? "✅" : "❌";

    let message = `
🧪 <b>Exploit Test Result</b>

📍 <b>Contract:</b> <code>${contractAddress}</code>
🆔 <b>Exploit ID:</b> <code>${exploitId}</code>
${statusEmoji} <b>Status:</b> ${result.success ? "CONFIRMED" : "FAILED"}

═══════════════════════════════
`;

    for (const detail of result.details.slice(0, 10)) {
      message += `${detail}\n`;
    }

    if (result.gasUsed) {
      message += `\n⛽ Gas Used: ${result.gasUsed}`;
    }

    message += `
═══════════════════════════════

${result.success ? "🎯 Ready to submit to Immunefi!" : "⚠️ Manual review required"}
`;

    await this.sendMessage(message);
  }

  /**
   * Send scan progress alert
   */
  async sendScanProgress(
    protocol: string,
    chain: string,
    progress: number,
    total: number
  ): Promise<void> {
    const progressBar = "█".repeat(Math.floor(progress / total * 20)) +
      "░".repeat(20 - Math.floor(progress / total * 20));

    const message = `
🔍 <b>Scan Progress</b>

📋 <b>Protocol:</b> ${protocol}
⛓️ <b>Chain:</b> ${chain}
📊 <b>Progress:</b> [${progressBar}] ${progress}/${total}

${progress === total ? "✅ Scan complete!" : "⏳ Scanning..."}
`;

    await this.sendMessage(message);
  }

  /**
   * Send daily summary
   */
  async sendDailySummary(
    totalScans: number,
    vulnerabilitiesFound: number,
    exploitsConfirmed: number,
    topFindings: string[]
  ): Promise<void> {
    let message = `
📊 <b>Daily Security Summary</b>

═══════════════════════════════
📈 <b>Statistics:</b>
├ Total Scans: ${totalScans}
├ Vulnerabilities Found: ${vulnerabilitiesFound}
└ Exploits Confirmed: ${exploitsConfirmed}

🏆 <b>Top Findings:</b>
`;

    for (const finding of topFindings.slice(0, 5)) {
      message += `• ${finding}\n`;
    }

    message += `
═══════════════════════════════

💡 Keep scanning for vulnerabilities!
`;

    await this.sendMessage(message);
  }

  /**
   * Send message to Telegram
   */
  private async sendMessage(message: string): Promise<void> {
    try {
      await axios.post(
        `https://api.telegram.org/bot${this.botToken}/sendMessage`,
        {
          chat_id: this.chatId,
          text: message,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }
      );
      this.logger.info("Telegram alert sent");
    } catch (error: any) {
      this.logger.error(`Failed to send Telegram alert: ${error.message}`);
    }
  }
}

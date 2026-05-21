import dotenv from "dotenv";
dotenv.config();

import { ContractFetcher } from "./scanner/contract-fetcher";
import { VulnerabilityDetector } from "./ai/vulnerability-detector";
import { ExploitGenerator } from "./exploiter/exploit-generator";
import { ForkTester } from "./tester/fork-tester";
import { getChainByName, getAllChains } from "../config/chains";
import { getProtocolsByType, getProtocolsByChain } from "../config/protocols";
import { Logger } from "./utils/logger";

const logger = new Logger("Main");

async function scanContract(address: string, chainName: string) {
  logger.info(`Starting scan for ${address} on ${chainName}`);

  const chain = getChainByName(chainName);
  const fetcher = new ContractFetcher();
  const detector = new VulnerabilityDetector(process.env.OPENAI_API_KEY || "");
  const generator = new ExploitGenerator(process.env.OPENAI_API_KEY || "");
  const tester = new ForkTester(chain);

  try {
    // 1. Fetch contract
    logger.info("Fetching contract source...");
    const analysis = await fetcher.fetchContractAnalysis(address, chain);
    logger.success(`Contract fetched: ${analysis.contractName}`);

    // 2. Detect vulnerabilities
    logger.info("Analyzing for vulnerabilities...");
    const detection = await detector.analyzeContract(analysis);
    logger.success(`Found ${detection.vulnerabilities.length} vulnerabilities`);
    logger.info(`Risk Score: ${detection.riskScore}/100`);
    logger.info(`Confidence: ${detection.confidence}%`);

    // 3. Generate exploits for each vulnerability
    for (const vuln of detection.vulnerabilities) {
      logger.info(`Generating exploit for ${vuln.title}...`);
      const exploit = await generator.generateExploit(vuln, analysis);
      logger.success(`Exploit generated: ${exploit.id}`);

      // 4. Test exploit on fork
      logger.info(`Testing exploit on ${chain.name} fork...`);
      const testResult = await tester.runFullTest(exploit);

      // 5. Generate report
      const report = tester.generateReport(testResult);
      logger.info("Test report generated");
      logger.info(report);
    }

    logger.success("Scan complete!");
  } catch (error: any) {
    logger.error(`Scan failed: ${error.message}`);
  }
}

async function scanDeFiProtocols(type: "lending" | "dex", chain?: string) {
  logger.info(`Scanning ${type} protocols${chain ? ` on ${chain}` : ""}`);

  const protocols = chain
    ? getProtocolsByChain(chain).filter((p) => p.type === type)
    : getProtocolsByType(type);

  for (const protocol of protocols) {
    logger.info(`\n=== Scanning ${protocol.name} ===`);

    for (const chainName of protocol.chains) {
      const contractAddresses = Object.values(protocol.contracts);

      for (const address of contractAddresses) {
        try {
          await scanContract(address, chainName);
        } catch (error: any) {
          logger.error(`Failed to scan ${address}: ${error.message}`);
        }
      }
    }
  }
}

// CLI interface
const args = process.argv.slice(2);
const command = args[0];

if (require.main === module) {
  (async () => {
    switch (command) {
      case "scan":
        if (args.length < 3) {
          logger.info("Usage: npm run scan <address> <chain>");
          logger.info("Example: npm run scan 0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2 ethereum");
          process.exit(1);
        }
        await scanContract(args[1], args[2]);
        break;

      case "scan-lending":
        await scanDeFiProtocols("lending", args[1]);
        break;

      case "scan-dex":
        await scanDeFiProtocols("dex", args[1]);
        break;

      case "scan-all":
        await scanDeFiProtocols("lending");
        await scanDeFiProtocols("dex");
        break;

      default:
        logger.info("DeFi Security Auditor - AI Powered");
        logger.info("");
        logger.info("Commands:");
        logger.info("  npm run scan <address> <chain>  - Scan single contract");
        logger.info("  npm run scan-lending [chain]    - Scan lending protocols");
        logger.info("  npm run scan-dex [chain]        - Scan DEX protocols");
        logger.info("  npm run scan-all                - Scan all protocols");
        logger.info("");
        logger.info("Chains: ethereum, bsc, polygon, arbitrum, optimism, avalanche");
        break;
    }
  })();
}

export { scanContract, scanDeFiProtocols };

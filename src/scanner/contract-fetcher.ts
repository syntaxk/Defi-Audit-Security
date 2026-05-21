import axios from "axios";
import { ethers } from "ethers";
import { ChainConfig } from "../../config/chains";
import { ContractAnalysis } from "../ai/vulnerability-detector";
import { Logger } from "../utils/logger";

export class ContractFetcher {
  private logger: Logger;

  constructor() {
    this.logger = new Logger("ContractFetcher");
  }

  /**
   * Fetch contract source code from block explorer
   */
  async fetchContractSource(address: string, chain: ChainConfig): Promise<string> {
    this.logger.info(`Fetching source for ${address} on ${chain.name}`);

    const params: Record<string, string> = {
      module: "contract",
      action: "getsourcecode",
      address: address,
      apikey: chain.explorerApiKey || "",
    };

    try {
      const response = await axios.get(chain.explorerApi, { params });

      if (response.data.status === "1" && response.data.result[0]) {
        const source = response.data.result[0].SourceCode;
        this.logger.info(`Source fetched: ${source.length} characters`);
        return source;
      }

      throw new Error(`Failed to fetch source: ${response.data.message}`);
    } catch (error) {
      this.logger.error(`Error fetching source: ${error}`);
      throw error;
    }
  }

  /**
   * Fetch contract ABI
   */
  async fetchContractABI(address: string, chain: ChainConfig): Promise<any[]> {
    const params: Record<string, string> = {
      module: "contract",
      action: "getabi",
      address: address,
      apikey: chain.explorerApiKey || "",
    };

    try {
      const response = await axios.get(chain.explorerApi, { params });

      if (response.data.status === "1") {
        return JSON.parse(response.data.result);
      }

      throw new Error(`Failed to fetch ABI: ${response.data.message}`);
    } catch (error) {
      this.logger.error(`Error fetching ABI: ${error}`);
      throw error;
    }
  }

  /**
   * Fetch contract bytecode
   */
  async fetchContractBytecode(address: string, chain: ChainConfig): Promise<string> {
    const provider = new ethers.JsonRpcProvider(chain.rpcUrl);
    const code = await provider.getCode(address);
    return code;
  }

  /**
   * Full contract analysis fetch
   */
  async fetchContractAnalysis(
    address: string,
    chain: ChainConfig
  ): Promise<ContractAnalysis> {
    this.logger.info(`Fetching full analysis for ${address}`);

    const [sourceCode, abi, bytecode] = await Promise.all([
      this.fetchContractSource(address, chain),
      this.fetchContractABI(address, chain).catch(() => []),
      this.fetchContractBytecode(address, chain).catch(() => "0x"),
    ]);

    // Extract contract name from source
    const contractName = this.extractContractName(sourceCode);
    const compilerVersion = this.extractCompilerVersion(sourceCode);

    return {
      address,
      chain: chain.shortName,
      sourceCode,
      abi,
      bytecode,
      contractName,
      compilerVersion,
    };
  }

  /**
   * Extract contract name from source code
   */
  private extractContractName(sourceCode: string): string {
    const match = sourceCode.match(/contract\s+(\w+)/);
    return match ? match[1] : "Unknown";
  }

  /**
   * Extract compiler version from source code
   */
  private extractCompilerVersion(sourceCode: string): string {
    const match = sourceCode.match(/pragma\s+solidity\s+[\^>=<]*\s*(\d+\.\d+\.\d+)/);
    return match ? match[1] : "unknown";
  }
}

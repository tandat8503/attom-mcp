import dotenv from "dotenv";
import { ServerConfig } from "../types/index.js";

// Load environment variables
dotenv.config();

/**
 * Configuration service for ATTOM MCP Server
 * Loads all configuration from environment variables with sensible defaults
 */
export class ConfigService {
  private static instance: ConfigService;
  private config: ServerConfig;

  private constructor() {
    this.config = this.loadConfig();
  }

  public static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }

  public getConfig(): ServerConfig {
    return this.config;
  }

  private loadConfig(): ServerConfig {
    return {
      // ATTOM API Configuration
      attomApiKey: this.getRequiredEnv("ATTOM_API_KEY"),
      attomBaseUrl: this.getEnv(
        "ATTOM_BASE_URL",
        "https://api.gateway.attomdata.com/propertyapi/v1.0.0",
      ),
      timeoutSeconds: this.getNumberEnv("TIMEOUT_SECONDS", 30),
      maxResults: this.getNumberEnv("MAX_RESULTS", 100),
      defaultRadius: this.getNumberEnv("DEFAULT_RADIUS", 5),
    };
  }

  private getRequiredEnv(key: string): string {
    const value = process.env[key];
    if (!value) {
      throw new Error(`Required environment variable ${key} is not set`);
    }
    return value;
  }

  private getEnv(key: string, defaultValue: string): string {
    return process.env[key] || defaultValue;
  }

  private getNumberEnv(key: string, defaultValue: number): number {
    const value = process.env[key];
    if (!value) return defaultValue;

    const num = parseInt(value, 10);
    if (isNaN(num)) {
      console.warn(
        `Invalid number for ${key}: ${value}, using default: ${defaultValue}`,
      );
      return defaultValue;
    }
    return num;
  }

  private getBoolEnv(key: string, defaultValue: boolean): boolean {
    const value = process.env[key];
    if (!value) return defaultValue;

    return value.toLowerCase() === "true";
  }

  // Getters for specific config values
  public get attomApiKey(): string {
    return this.config.attomApiKey;
  }

  public get attomBaseUrl(): string {
    return this.config.attomBaseUrl;
  }

  public get timeoutSeconds(): number {
    return this.config.timeoutSeconds;
  }

  public get maxResults(): number {
    return this.config.maxResults;
  }

  public get defaultRadius(): number {
    return this.config.defaultRadius;
  }
}

// Export singleton instance
export const config = ConfigService.getInstance();

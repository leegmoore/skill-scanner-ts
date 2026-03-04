import { ScanPolicy } from "../../../policy/scan-policy.js";
import type { Finding } from "../../../types/models.js";
import type { Skill } from "../../../types/skill.js";
import { BaseAnalyzer } from "../base.js";
import { PromptBuilder } from "./prompt-builder.js";
import { ProviderConfig } from "./provider-config.js";
import { LLMRequestHandler, type LlmRequestHandlerOptions } from "./request-handler.js";
import { ResponseParser } from "./response-parser.js";

export enum LLMProvider {
	OPENAI = "openai",
	ANTHROPIC = "anthropic",
	AZURE_OPENAI = "azure-openai",
	AZURE_AI = "azure-ai",
	AWS_BEDROCK = "aws-bedrock",
	GCP_VERTEX = "gcp-vertex",
	OLLAMA = "ollama",
	OPENROUTER = "openrouter",
}

export class SecurityError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "SecurityError";
	}
}

export interface SetEnrichmentContextOptions {
	fileInventory?: Record<string, unknown> | null;
	magicMismatches?: string[] | null;
	staticFindingsSummary?: string[] | null;
	analyzabilityScore?: number | null;
}

export interface LLMAnalyzerOptions extends LlmRequestHandlerOptions {
	model?: string | null;
	apiKey?: string | null;
	baseUrl?: string | null;
	apiVersion?: string | null;
	awsRegion?: string | null;
	awsProfile?: string | null;
	awsSessionToken?: string | null;
	provider?: LLMProvider | string | null;
	policy?: ScanPolicy;
}

export class LLMAnalyzer extends BaseAnalyzer {
	public readonly llmPolicy: ScanPolicy["llmAnalysis"];
	public readonly providerConfig: ProviderConfig;
	public readonly requestHandler: LLMRequestHandler;
	public readonly promptBuilder: PromptBuilder;
	public readonly responseParser: ResponseParser;

	public readonly model: string;
	public readonly apiKey: string | null;
	public readonly isBedrock: boolean;
	public readonly isGemini: boolean;
	public readonly awsRegion: string;
	public readonly awsProfile: string | null;
	public readonly awsSessionToken: string | null;
	public readonly maxTokens: number;
	public readonly temperature: number;
	public readonly maxRetries: number;
	public readonly rateLimitDelay: number;
	public readonly timeout: number;

	public enrichmentContext: string | null;
	public consensusRuns: number;
	public lastError: string | null;
	public lastOverallAssessment: string;
	public lastPrimaryThreats: string[];

	constructor(options: LLMAnalyzerOptions = {}) {
		const policy = options.policy ?? ScanPolicy.default();
		super("llm_analyzer", policy);
		this.llmPolicy = policy.llmAnalysis;

		const model = options.model ?? this.resolveDefaultModel(options.provider ?? null);
		this.providerConfig = new ProviderConfig({
			model,
			apiKey: options.apiKey,
			baseUrl: options.baseUrl,
			apiVersion: options.apiVersion,
			awsRegion: options.awsRegion,
			awsProfile: options.awsProfile,
			awsSessionToken: options.awsSessionToken,
		});
		this.requestHandler = new LLMRequestHandler(this.providerConfig, {
			maxTokens: options.maxTokens,
			temperature: options.temperature,
			maxRetries: options.maxRetries,
			rateLimitDelay: options.rateLimitDelay,
			timeout: options.timeout,
		});
		this.promptBuilder = new PromptBuilder();
		this.responseParser = new ResponseParser();

		this.model = this.providerConfig.model;
		this.apiKey = this.providerConfig.apiKey;
		this.isBedrock = this.providerConfig.isBedrock;
		this.isGemini = this.providerConfig.isGemini;
		this.awsRegion = this.providerConfig.awsRegion;
		this.awsProfile = this.providerConfig.awsProfile;
		this.awsSessionToken = this.providerConfig.awsSessionToken;
		this.maxTokens = this.requestHandler.maxTokens;
		this.temperature = this.requestHandler.temperature;
		this.maxRetries = this.requestHandler.maxRetries;
		this.rateLimitDelay = this.requestHandler.rateLimitDelay;
		this.timeout = this.requestHandler.timeout;

		this.enrichmentContext = null;
		this.consensusRuns = 1;
		this.lastError = null;
		this.lastOverallAssessment = "";
		this.lastPrimaryThreats = [];
	}

	public setEnrichmentContext(_options: SetEnrichmentContextOptions = {}): void {
		throw new Error("Not implemented");
	}

	public analyze(_skill: Skill): Finding[] {
		throw new Error("Not implemented");
	}

	public async analyzeAsync(_skill: Skill): Promise<Finding[]> {
		throw new Error("Not implemented");
	}

	public convertToFindings(_analysisResult: Record<string, unknown>, _skill: Skill): Finding[] {
		throw new Error("Not implemented");
	}

	public static inferFilePath(_skill: Skill, _title: string, _description: string, _evidence: string): string | null {
		throw new Error("Not implemented");
	}

	public isInternalFile(_skill: Skill, _filePath: string): boolean {
		throw new Error("Not implemented");
	}

	private resolveDefaultModel(provider: LLMAnalyzerOptions["provider"]): string {
		const normalizedProvider = (provider ?? "anthropic").toString().toLowerCase().trim();
		const modelByProvider: Record<string, string> = {
			openai: "gpt-4o",
			anthropic: "claude-3-5-sonnet-20241022",
			"azure-openai": "azure/gpt-4o",
			"azure-ai": "azure/gpt-4",
			"aws-bedrock": "bedrock/anthropic.claude-v2",
			"gcp-vertex": "vertex_ai/gemini-1.5-pro",
			ollama: "ollama/llama2",
			openrouter: "openrouter/openai/gpt-4",
		};
		return modelByProvider[normalizedProvider] ?? "claude-3-5-sonnet-20241022";
	}
}

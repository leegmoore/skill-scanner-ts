import type { ProviderConfig } from "./provider-config.js";

export interface LlmMessage {
	role: "system" | "user" | "assistant" | (string & {});
	content: string;
}

export interface LlmRequestHandlerOptions {
	maxTokens?: number;
	temperature?: number;
	maxRetries?: number;
	rateLimitDelay?: number;
	timeout?: number;
}

export class LLMRequestHandler {
	public providerConfig: ProviderConfig;
	public maxTokens: number;
	public temperature: number;
	public maxRetries: number;
	public rateLimitDelay: number;
	public timeout: number;
	public responseSchema: Record<string, unknown> | null;

	constructor(providerConfig: ProviderConfig, options: LlmRequestHandlerOptions = {}) {
		this.providerConfig = providerConfig;
		this.maxTokens = options.maxTokens ?? 8_192;
		this.temperature = options.temperature ?? 0;
		this.maxRetries = options.maxRetries ?? 3;
		this.rateLimitDelay = options.rateLimitDelay ?? 2;
		this.timeout = options.timeout ?? 120;
		this.responseSchema = null;
	}

	public loadResponseSchema(): Record<string, unknown> | null {
		throw new Error("Not implemented");
	}

	public sanitizeSchemaForGoogle(_schema: Record<string, unknown>): Record<string, unknown> {
		throw new Error("Not implemented");
	}

	public async makeRequest(_messages: LlmMessage[], _context = ""): Promise<string> {
		throw new Error("Not implemented");
	}

	public async send(_prompt: string, _config?: Record<string, unknown>): Promise<string> {
		throw new Error("Not implemented");
	}
}

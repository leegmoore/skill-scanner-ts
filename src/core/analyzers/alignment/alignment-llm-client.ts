export interface AlignmentLLMClientOptions {
	model?: string;
	apiKey?: string | null;
	baseUrl?: string | null;
	apiVersion?: string | null;
	temperature?: number;
	maxTokens?: number;
	timeout?: number;
}

export class AlignmentLLMClient {
	public static readonly DEFAULT_MAX_RETRIES = 3;
	public static readonly DEFAULT_RETRY_BASE_DELAY = 2;
	public static readonly PROMPT_LENGTH_THRESHOLD = 50_000;

	public readonly model: string;
	public readonly apiKey: string | null;
	public readonly baseUrl: string | null;
	public readonly apiVersion: string | null;
	public readonly temperature: number;
	public readonly maxTokens: number;
	public readonly timeout: number;

	public constructor(options: AlignmentLLMClientOptions = {}) {
		this.model = options.model ?? "gemini/gemini-2.0-flash";
		this.apiKey = options.apiKey ?? null;
		this.baseUrl = options.baseUrl ?? null;
		this.apiVersion = options.apiVersion ?? null;
		this.temperature = options.temperature ?? 0.1;
		this.maxTokens = options.maxTokens ?? 4_096;
		this.timeout = options.timeout ?? 120;
	}

	public _resolveApiKey(_model: string): string | null {
		throw new Error("Not implemented");
	}

	public _resolve_api_key(_model: string): string | null {
		return this._resolveApiKey(_model);
	}

	public _isBedrockModel(_model: string): boolean {
		throw new Error("Not implemented");
	}

	public _is_bedrock_model(_model: string): boolean {
		return this._isBedrockModel(_model);
	}

	public async verifyAlignment(_prompt: string): Promise<string> {
		throw new Error("Not implemented");
	}

	public async verify_alignment(_prompt: string): Promise<string> {
		return this.verifyAlignment(_prompt);
	}

	public async _makeLlmRequest(_prompt: string): Promise<string> {
		throw new Error("Not implemented");
	}

	public async _make_llm_request(_prompt: string): Promise<string> {
		return this._makeLlmRequest(_prompt);
	}
}

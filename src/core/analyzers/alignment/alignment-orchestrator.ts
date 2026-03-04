import type { SkillFunctionContext } from "../../../analysis/context-extractor.js";
import { AlignmentLLMClient } from "./alignment-llm-client.js";
import { AlignmentPromptBuilder } from "./alignment-prompt-builder.js";
import { AlignmentResponseValidator } from "./alignment-response-validator.js";
import { ThreatVulnerabilityClassifier } from "./threat-vulnerability-classifier.js";

export interface AlignmentOrchestratorOptions {
	llmModel?: string;
	llmApiKey?: string | null;
	llmBaseUrl?: string | null;
	llmTemperature?: number;
	llmMaxTokens?: number;
	llmTimeout?: number;
}

export type AlignmentCheckResult = [Record<string, unknown>, SkillFunctionContext] | null;

export class AlignmentOrchestrator {
	public readonly promptBuilder: AlignmentPromptBuilder;
	public readonly llmClient: AlignmentLLMClient;
	public readonly responseValidator: AlignmentResponseValidator;
	public readonly threatVulnClassifier: ThreatVulnerabilityClassifier;
	public readonly stats: Record<string, number>;

	public constructor(options: AlignmentOrchestratorOptions = {}) {
		this.promptBuilder = new AlignmentPromptBuilder();
		this.llmClient = new AlignmentLLMClient({
			model: options.llmModel,
			apiKey: options.llmApiKey,
			baseUrl: options.llmBaseUrl,
			temperature: options.llmTemperature,
			maxTokens: options.llmMaxTokens,
			timeout: options.llmTimeout,
		});
		this.responseValidator = new AlignmentResponseValidator();
		this.threatVulnClassifier = new ThreatVulnerabilityClassifier({
			model: options.llmModel,
			apiKey: options.llmApiKey,
			baseUrl: options.llmBaseUrl,
		});
		this.stats = {
			total_analyzed: 0,
			mismatches_detected: 0,
			no_mismatch: 0,
			skipped_invalid_response: 0,
			skipped_error: 0,
		};
	}

	public async checkAlignment(
		_funcContext: SkillFunctionContext,
		_skillDescription: string | null = null,
	): Promise<AlignmentCheckResult> {
		void _funcContext;
		void _skillDescription;
		throw new Error("Not implemented");
	}

	public async check_alignment(
		_funcContext: SkillFunctionContext,
		_skillDescription: string | null = null,
	): Promise<AlignmentCheckResult> {
		return this.checkAlignment(_funcContext, _skillDescription);
	}

	public getStatistics(): Record<string, number> {
		throw new Error("Not implemented");
	}

	public get_statistics(): Record<string, number> {
		return this.getStatistics();
	}
}

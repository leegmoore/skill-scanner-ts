import { ScanPolicy } from "../../policy/scan-policy.js";
import type { Finding as FindingType } from "../../types/models.js";
import type { Skill } from "../../types/skill.js";
import { BaseAnalyzer } from "./base.js";

export interface MetaAnalysisResultOptions {
	validatedFindings?: Array<Record<string, unknown>>;
	falsePositives?: Array<Record<string, unknown>>;
	missedThreats?: Array<Record<string, unknown>>;
	priorityOrder?: number[];
	correlations?: Array<Record<string, unknown>>;
	recommendations?: Array<Record<string, unknown>>;
	overallRiskAssessment?: Record<string, unknown>;
}

export class MetaAnalysisResult {
	public validatedFindings: Array<Record<string, unknown>>;
	public falsePositives: Array<Record<string, unknown>>;
	public missedThreats: Array<Record<string, unknown>>;
	public priorityOrder: number[];
	public correlations: Array<Record<string, unknown>>;
	public recommendations: Array<Record<string, unknown>>;
	public overallRiskAssessment: Record<string, unknown>;

	public constructor(options: MetaAnalysisResultOptions = {}) {
		this.validatedFindings = options.validatedFindings ?? [];
		this.falsePositives = options.falsePositives ?? [];
		this.missedThreats = options.missedThreats ?? [];
		this.priorityOrder = options.priorityOrder ?? [];
		this.correlations = options.correlations ?? [];
		this.recommendations = options.recommendations ?? [];
		this.overallRiskAssessment = options.overallRiskAssessment ?? {};
	}

	public toDict(): Record<string, unknown> {
		throw new Error("Not implemented");
	}

	public to_dict(): Record<string, unknown> {
		return this.toDict();
	}

	public getValidatedFindings(_skill: Skill): FindingType[] {
		throw new Error("Not implemented");
	}

	public get_validated_findings(_skill: Skill): FindingType[] {
		return this.getValidatedFindings(_skill);
	}

	public getMissedThreats(_skill: Skill): FindingType[] {
		throw new Error("Not implemented");
	}

	public get_missed_threats(_skill: Skill): FindingType[] {
		return this.getMissedThreats(_skill);
	}
}

export interface MetaAnalyzerOptions {
	model?: string | null;
	apiKey?: string | null;
	maxTokens?: number;
	temperature?: number;
	maxRetries?: number;
	timeout?: number;
	baseUrl?: string | null;
	apiVersion?: string | null;
	awsRegion?: string | null;
	awsProfile?: string | null;
	awsSessionToken?: string | null;
	policy?: ScanPolicy;
}

export class MetaAnalyzer extends BaseAnalyzer {
	public readonly llmPolicy: ScanPolicy["llmAnalysis"];
	public readonly model: string;
	public readonly apiKey: string | null;
	public readonly maxTokens: number;
	public readonly temperature: number;
	public readonly maxRetries: number;
	public readonly timeout: number;
	public readonly baseUrl: string | null;
	public readonly apiVersion: string | null;
	public readonly awsRegion: string | null;
	public readonly awsProfile: string | null;
	public readonly awsSessionToken: string | null;

	public constructor(options: MetaAnalyzerOptions = {}) {
		const policy = options.policy ?? ScanPolicy.default();
		super("meta_analyzer", policy);
		this.llmPolicy = policy.llmAnalysis;
		this.model = options.model ?? "";
		this.apiKey = options.apiKey ?? null;
		this.maxTokens = options.maxTokens ?? 8_192;
		this.temperature = options.temperature ?? 0.1;
		this.maxRetries = options.maxRetries ?? 3;
		this.timeout = options.timeout ?? 180;
		this.baseUrl = options.baseUrl ?? null;
		this.apiVersion = options.apiVersion ?? null;
		this.awsRegion = options.awsRegion ?? null;
		this.awsProfile = options.awsProfile ?? null;
		this.awsSessionToken = options.awsSessionToken ?? null;
	}

	public analyze(_skill: Skill): FindingType[] {
		throw new Error("Not implemented");
	}

	public async analyzeWithFindings(
		_skill: Skill,
		_originalFindings: FindingType[],
		_analyzersUsed: string[] = [],
	): Promise<MetaAnalysisResult> {
		throw new Error("Not implemented");
	}

	public async analyze_with_findings(
		_skill: Skill,
		_originalFindings: FindingType[],
		_analyzersUsed: string[] = [],
	): Promise<MetaAnalysisResult> {
		return this.analyzeWithFindings(_skill, _originalFindings, _analyzersUsed);
	}

	public _loadPrompts(): void {
		throw new Error("Not implemented");
	}

	public _load_prompts(): void {
		this._loadPrompts();
	}

	public _getDefaultSystemPrompt(): string {
		throw new Error("Not implemented");
	}

	public _get_default_system_prompt(): string {
		return this._getDefaultSystemPrompt();
	}

	public _buildSkillContext(_skill: Skill): [string, Array<Record<string, unknown>>] {
		throw new Error("Not implemented");
	}

	public _build_skill_context(_skill: Skill): [string, Array<Record<string, unknown>>] {
		return this._buildSkillContext(_skill);
	}

	public _serializeFindings(_findings: FindingType[]): string {
		throw new Error("Not implemented");
	}

	public _serialize_findings(_findings: FindingType[]): string {
		return this._serializeFindings(_findings);
	}

	public _findingToDict(_finding: FindingType): Record<string, unknown> {
		throw new Error("Not implemented");
	}

	public _finding_to_dict(_finding: FindingType): Record<string, unknown> {
		return this._findingToDict(_finding);
	}

	public _buildUserPrompt(
		_skill: Skill,
		_contextSummary: string,
		_serializedFindings: string,
		_analyzersUsed: string[],
	): string {
		throw new Error("Not implemented");
	}

	public _build_user_prompt(
		_skill: Skill,
		_contextSummary: string,
		_serializedFindings: string,
		_analyzersUsed: string[],
	): string {
		return this._buildUserPrompt(_skill, _contextSummary, _serializedFindings, _analyzersUsed);
	}

	public _parseResponse(_response: string, _originalFindings: FindingType[]): MetaAnalysisResult {
		throw new Error("Not implemented");
	}

	public _parse_response(_response: string, _originalFindings: FindingType[]): MetaAnalysisResult {
		return this._parseResponse(_response, _originalFindings);
	}

	public _extractJsonFromResponse(_response: string): Record<string, unknown> {
		throw new Error("Not implemented");
	}

	public _extract_json_from_response(_response: string): Record<string, unknown> {
		return this._extractJsonFromResponse(_response);
	}

	public _enrichFindings(_result: MetaAnalysisResult, _originalFindings: FindingType[]): void {
		throw new Error("Not implemented");
	}

	public _enrich_findings(_result: MetaAnalysisResult, _originalFindings: FindingType[]): void {
		this._enrichFindings(_result, _originalFindings);
	}

	public async _coverRemainingFindings(_result: MetaAnalysisResult, _originalFindings: FindingType[]): Promise<void> {
		throw new Error("Not implemented");
	}

	public async _cover_remaining_findings(_result: MetaAnalysisResult, _originalFindings: FindingType[]): Promise<void> {
		return this._coverRemainingFindings(_result, _originalFindings);
	}

	public async _makeLlmRequest(_systemPrompt: string, _userPrompt: string): Promise<string> {
		throw new Error("Not implemented");
	}

	public async _make_llm_request(_systemPrompt: string, _userPrompt: string): Promise<string> {
		return this._makeLlmRequest(_systemPrompt, _userPrompt);
	}
}

export function applyMetaAnalysisToResults(
	_originalFindings: FindingType[],
	_metaResult: MetaAnalysisResult,
	_skill: Skill,
): FindingType[] {
	void _originalFindings;
	void _metaResult;
	void _skill;
	throw new Error("Not implemented");
}

export function apply_meta_analysis_to_results(
	_originalFindings: FindingType[],
	_metaResult: MetaAnalysisResult,
	_skill: Skill,
): FindingType[] {
	return applyMetaAnalysisToResults(_originalFindings, _metaResult, _skill);
}

import { createHash } from "node:crypto";

import type { Severity, ThreatCategory } from "../../types/models.js";
import type { Finding as FindingType } from "../../types/models.js";
import type { Skill } from "../../types/skill.js";
import { BaseAnalyzer } from "./base.js";

export const AI_DEFENSE_API_URL = "https://us.api.inspect.aidefense.security.cisco.com/api/v1";

export interface AIDefenseRule {
	ruleName: string;
}

export const DEFAULT_ENABLED_RULES: AIDefenseRule[] = [
	{ ruleName: "Prompt Injection" },
	{ ruleName: "Harassment" },
	{ ruleName: "Hate Speech" },
	{ ruleName: "Profanity" },
	{ ruleName: "Sexual Content & Exploitation" },
	{ ruleName: "Social Division & Polarization" },
	{ ruleName: "Violence & Public Safety Threats" },
	{ ruleName: "Code Detection" },
];

export interface AIDefenseAnalyzerOptions {
	apiKey?: string | null;
	apiUrl?: string | null;
	timeout?: number;
	maxRetries?: number;
	enabledRules?: AIDefenseRule[] | null;
	includeRules?: boolean;
}

export class AIDefenseAnalyzer extends BaseAnalyzer {
	public readonly apiKey: string | null;
	public readonly apiUrl: string;
	public readonly timeout: number;
	public readonly maxRetries: number;
	public readonly enabledRules: AIDefenseRule[];
	public readonly includeRules: boolean;
	public client: unknown | null;

	public constructor(options: AIDefenseAnalyzerOptions = {}) {
		super("aidefense_analyzer");
		this.apiKey = options.apiKey ?? null;
		this.apiUrl = options.apiUrl ?? AI_DEFENSE_API_URL;
		this.timeout = options.timeout ?? 60;
		this.maxRetries = options.maxRetries ?? 3;
		this.enabledRules = options.enabledRules ?? DEFAULT_ENABLED_RULES;
		this.includeRules = options.includeRules ?? true;
		this.client = null;
	}

	public _getClient(): unknown {
		throw new Error("Not implemented");
	}

	public _get_client(): unknown {
		return this._getClient();
	}

	public async _closeClient(): Promise<void> {
		throw new Error("Not implemented");
	}

	public async _close_client(): Promise<void> {
		return this._closeClient();
	}

	public _getPayload(
		_messages: Array<Record<string, string>>,
		_metadata: Record<string, unknown> | null = null,
		_includeRules: boolean | null = null,
		_rulesOverride: AIDefenseRule[] | null = null,
	): Record<string, unknown> {
		void _messages;
		void _metadata;
		void _includeRules;
		void _rulesOverride;
		throw new Error("Not implemented");
	}

	public _get_payload(
		_messages: Array<Record<string, string>>,
		_metadata: Record<string, unknown> | null = null,
		_includeRules: boolean | null = null,
		_rulesOverride: AIDefenseRule[] | null = null,
	): Record<string, unknown> {
		return this._getPayload(_messages, _metadata, _includeRules, _rulesOverride);
	}

	public _getRulesForContentType(_contentType: string): AIDefenseRule[] {
		throw new Error("Not implemented");
	}

	public _get_rules_for_content_type(_contentType: string): AIDefenseRule[] {
		return this._getRulesForContentType(_contentType);
	}

	public analyze(_skill: Skill): FindingType[] {
		throw new Error("Not implemented");
	}

	public async analyzeAsync(_skill: Skill): Promise<FindingType[]> {
		throw new Error("Not implemented");
	}

	public async analyze_async(_skill: Skill): Promise<FindingType[]> {
		return this.analyzeAsync(_skill);
	}

	public async _analyzePromptContent(
		_content: string,
		_skillName: string,
		_filePath: string,
		_contentType: string,
	): Promise<FindingType[]> {
		void _content;
		void _skillName;
		void _filePath;
		void _contentType;
		throw new Error("Not implemented");
	}

	public async _analyze_prompt_content(
		_content: string,
		_skillName: string,
		_filePath: string,
		_contentType: string,
	): Promise<FindingType[]> {
		return this._analyzePromptContent(_content, _skillName, _filePath, _contentType);
	}

	public async _analyzeCodeContent(
		_content: string,
		_skillName: string,
		_filePath: string,
		_language: string,
	): Promise<FindingType[]> {
		void _content;
		void _skillName;
		void _filePath;
		void _language;
		throw new Error("Not implemented");
	}

	public async _analyze_code_content(
		_content: string,
		_skillName: string,
		_filePath: string,
		_language: string,
	): Promise<FindingType[]> {
		return this._analyzeCodeContent(_content, _skillName, _filePath, _language);
	}

	public async _makeApiRequest(
		_payload: Record<string, unknown>,
		_context: string,
	): Promise<Record<string, unknown> | null> {
		void _payload;
		void _context;
		throw new Error("Not implemented");
	}

	public async _make_api_request(
		_payload: Record<string, unknown>,
		_context: string,
	): Promise<Record<string, unknown> | null> {
		return this._makeApiRequest(_payload, _context);
	}

	public _convertApiViolationToFinding(
		_violation: Record<string, unknown>,
		_skillName: string,
		_filePath: string,
		_contentType: string,
		_rawContent: string,
	): FindingType | null {
		void _violation;
		void _skillName;
		void _filePath;
		void _contentType;
		void _rawContent;
		throw new Error("Not implemented");
	}

	public _convert_api_violation_to_finding(
		_violation: Record<string, unknown>,
		_skillName: string,
		_filePath: string,
		_contentType: string,
		_rawContent: string,
	): FindingType | null {
		return this._convertApiViolationToFinding(_violation, _skillName, _filePath, _contentType, _rawContent);
	}

	public _mapViolationSeverity(_severityStr: string): Severity {
		throw new Error("Not implemented");
	}

	public _map_violation_severity(_severityStr: string): Severity {
		return this._mapViolationSeverity(_severityStr);
	}

	public _mapClassificationToSeverity(_classification: string): Severity {
		throw new Error("Not implemented");
	}

	public _map_classification_to_severity(_classification: string): Severity {
		return this._mapClassificationToSeverity(_classification);
	}

	public _mapViolationCategory(_violationType: string): ThreatCategory {
		throw new Error("Not implemented");
	}

	public _map_violation_category(_violationType: string): ThreatCategory {
		return this._mapViolationCategory(_violationType);
	}

	public _convertApiThreatToFinding(
		_threat: Record<string, unknown>,
		_skillName: string,
		_filePath: string,
	): FindingType | null {
		void _threat;
		void _skillName;
		void _filePath;
		throw new Error("Not implemented");
	}

	public _convert_api_threat_to_finding(
		_threat: Record<string, unknown>,
		_skillName: string,
		_filePath: string,
	): FindingType | null {
		return this._convertApiThreatToFinding(_threat, _skillName, _filePath);
	}

	public _convertApiVulnerabilityToFinding(
		_vulnerability: Record<string, unknown>,
		_skillName: string,
		_filePath: string,
	): FindingType | null {
		void _vulnerability;
		void _skillName;
		void _filePath;
		throw new Error("Not implemented");
	}

	public _convert_api_vulnerability_to_finding(
		_vulnerability: Record<string, unknown>,
		_skillName: string,
		_filePath: string,
	): FindingType | null {
		return this._convertApiVulnerabilityToFinding(_vulnerability, _skillName, _filePath);
	}

	public _mapThreatTypeToCategory(_threatType: string): ThreatCategory {
		throw new Error("Not implemented");
	}

	public _map_threat_type_to_category(_threatType: string): ThreatCategory {
		return this._mapThreatTypeToCategory(_threatType);
	}

	public _mapVulnTypeToCategory(_vulnType: string): ThreatCategory {
		throw new Error("Not implemented");
	}

	public _map_vuln_type_to_category(_vulnType: string): ThreatCategory {
		return this._mapVulnTypeToCategory(_vulnType);
	}

	public _mapPatternToCategory(_patternType: string | null): ThreatCategory {
		throw new Error("Not implemented");
	}

	public _map_pattern_to_category(_patternType: string | null): ThreatCategory {
		return this._mapPatternToCategory(_patternType);
	}

	public _mapConfidenceToSeverity(_confidence: number): Severity {
		throw new Error("Not implemented");
	}

	public _map_confidence_to_severity(_confidence: number): Severity {
		return this._mapConfidenceToSeverity(_confidence);
	}

	public _generateId(_prefix: string, _context: string): string {
		void createHash;
		throw new Error("Not implemented");
	}

	public _generate_id(_prefix: string, _context: string): string {
		return this._generateId(_prefix, _context);
	}
}

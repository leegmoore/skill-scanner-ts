import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { SkillScannerConstants } from "../../config/constants.js";
import { ScanPolicy } from "../../policy/scan-policy.js";
import { ThreatMapping } from "../../threats/threat-mapping.js";
import { Finding, severityValues, threatCategoryValues, type Finding as FindingType } from "../../types/models.js";
import type { Skill } from "../../types/skill.js";
import { BaseAnalyzer } from "./base.js";

function asRecord(value: unknown): Record<string, unknown> {
	if (value !== null && typeof value === "object" && !Array.isArray(value)) {
		return { ...(value as Record<string, unknown>) };
	}
	return {};
}

function asArrayOfRecords(value: unknown): Array<Record<string, unknown>> {
	if (!Array.isArray(value)) {
		return [];
	}
	return value.filter((item): item is Record<string, unknown> => item !== null && typeof item === "object");
}

function asNumberArray(value: unknown): number[] {
	if (!Array.isArray(value)) {
		return [];
	}
	return value.filter((item): item is number => typeof item === "number");
}

function asSeverity(value: unknown, fallback: FindingType["severity"] = "MEDIUM"): FindingType["severity"] {
	if (typeof value !== "string") {
		return fallback;
	}
	const normalized = value.toUpperCase();
	return severityValues.includes(normalized as FindingType["severity"])
		? (normalized as FindingType["severity"])
		: fallback;
}

function asCategory(value: unknown): FindingType["category"] {
	if (typeof value !== "string") {
		return "policy_violation";
	}
	return threatCategoryValues.includes(value as FindingType["category"])
		? (value as FindingType["category"])
		: "policy_violation";
}

function getExtension(path: string): string {
	const lastDotIndex = path.lastIndexOf(".");
	if (lastDotIndex < 0) {
		return "";
	}
	return path.slice(lastDotIndex).toLowerCase();
}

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
		return {
			validated_findings: this.validatedFindings,
			false_positives: this.falsePositives,
			missed_threats: this.missedThreats,
			priority_order: this.priorityOrder,
			correlations: this.correlations,
			recommendations: this.recommendations,
			overall_risk_assessment: this.overallRiskAssessment,
			summary: {
				total_original: this.validatedFindings.length + this.falsePositives.length,
				validated_count: this.validatedFindings.length,
				false_positive_count: this.falsePositives.length,
				missed_threats_count: this.missedThreats.length,
				recommendations_count: this.recommendations.length,
			},
		};
	}

	public to_dict(): Record<string, unknown> {
		return this.toDict();
	}

	public getValidatedFindings(skill: Skill): FindingType[] {
		const findings: FindingType[] = [];
		for (const findingData of this.validatedFindings) {
			try {
				const metadata = asRecord(findingData.metadata);
				if (typeof findingData.confidence === "string") {
					metadata.meta_confidence = findingData.confidence;
				}
				if (typeof findingData.confidence_reason === "string") {
					metadata.meta_confidence_reason = findingData.confidence_reason;
				}
				if (typeof findingData.exploitability === "string") {
					metadata.meta_exploitability = findingData.exploitability;
				}
				if (typeof findingData.impact === "string") {
					metadata.meta_impact = findingData.impact;
				}
				if (typeof findingData.priority_rank === "number") {
					metadata.meta_priority_rank = findingData.priority_rank;
				}
				metadata.meta_validated = true;

				findings.push(
					new Finding({
						id: typeof findingData.id === "string" ? findingData.id : `meta_${skill.name}_${String(findings.length)}`,
						ruleId: typeof findingData.rule_id === "string" ? findingData.rule_id : "META_VALIDATED",
						category: asCategory(findingData.category),
						severity: asSeverity(findingData.severity),
						title: typeof findingData.title === "string" ? findingData.title : "",
						description: typeof findingData.description === "string" ? findingData.description : "",
						filePath: typeof findingData.file_path === "string" ? findingData.file_path : null,
						lineNumber: typeof findingData.line_number === "number" ? findingData.line_number : null,
						snippet: typeof findingData.snippet === "string" ? findingData.snippet : null,
						remediation: typeof findingData.remediation === "string" ? findingData.remediation : null,
						analyzer: "meta",
						metadata,
					}),
				);
			} catch {}
		}

		return findings;
	}

	public get_validated_findings(_skill: Skill): FindingType[] {
		return this.getValidatedFindings(_skill);
	}

	public getMissedThreats(skill: Skill): FindingType[] {
		const findings: FindingType[] = [];
		for (const [index, threatData] of this.missedThreats.entries()) {
			try {
				const aitechCode = typeof threatData.aitech === "string" ? threatData.aitech : null;
				const category = asCategory(
					aitechCode !== null
						? ThreatMapping.getThreatCategoryFromAitech(aitechCode)
						: (threatData.category ?? "policy_violation"),
				);
				findings.push(
					new Finding({
						id: `meta_missed_${skill.name}_${String(index)}`,
						ruleId: "META_DETECTED",
						category,
						severity: asSeverity(threatData.severity, "HIGH"),
						title: typeof threatData.title === "string" ? threatData.title : "Threat detected by meta-analysis",
						description: typeof threatData.description === "string" ? threatData.description : "",
						filePath: typeof threatData.file_path === "string" ? threatData.file_path : null,
						lineNumber: typeof threatData.line_number === "number" ? threatData.line_number : null,
						snippet: typeof threatData.evidence === "string" ? threatData.evidence : null,
						remediation: typeof threatData.remediation === "string" ? threatData.remediation : null,
						analyzer: "meta",
						metadata: {
							meta_detected: true,
							detection_reason: typeof threatData.detection_reason === "string" ? threatData.detection_reason : "",
							meta_confidence: typeof threatData.confidence === "string" ? threatData.confidence : "MEDIUM",
							aitech: aitechCode,
						},
					}),
				);
			} catch {}
		}
		return findings;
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
	public systemPrompt: string;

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
		this.systemPrompt = "";
		this._loadPrompts();
	}

	public analyze(_skill: Skill): FindingType[] {
		void _skill;
		return [];
	}

	public async analyzeWithFindings(
		_skill: Skill,
		_originalFindings: FindingType[],
		_analyzersUsed: string[] = [],
	): Promise<MetaAnalysisResult> {
		void _skill;
		void _analyzersUsed;
		return new MetaAnalysisResult({
			validatedFindings: _originalFindings.map((finding) => this._findingToDict(finding)),
			overallRiskAssessment: {
				risk_level: "UNKNOWN",
				summary:
					"Meta-analysis request path is not fully implemented yet in the TypeScript port. Original findings were preserved.",
			},
		});
	}

	public async analyze_with_findings(
		_skill: Skill,
		_originalFindings: FindingType[],
		_analyzersUsed: string[] = [],
	): Promise<MetaAnalysisResult> {
		return this.analyzeWithFindings(_skill, _originalFindings, _analyzersUsed);
	}

	public _loadPrompts(): void {
		try {
			const promptPath = resolve(SkillScannerConstants.DATA_DIR, "prompts", "skill_meta_analysis_prompt.md");
			if (existsSync(promptPath)) {
				const prompt = readFileSync(promptPath, "utf-8");
				if (prompt.trim().length > 0) {
					this.systemPrompt = prompt;
					return;
				}
			}
		} catch {
			// Falls through to default prompt.
		}
		this.systemPrompt = this._getDefaultSystemPrompt();
	}

	public _load_prompts(): void {
		this._loadPrompts();
	}

	public _getDefaultSystemPrompt(): string {
		return "You are a senior security analyst performing meta-analysis on Agent Skill security findings. Respond with JSON containing validated_findings, false_positives, missed_threats, priority_order, correlations, recommendations, and overall_risk_assessment.";
	}

	public _get_default_system_prompt(): string {
		return this._getDefaultSystemPrompt();
	}

	public _buildSkillContext(_skill: Skill): [string, Array<Record<string, unknown>>] {
		const maxInstructionChars = this.policy.metaMaxInstructionBodyChars;
		const maxCodeFileChars = this.policy.metaMaxCodeFileChars;
		const maxTotalPromptChars = this.policy.metaMaxTotalPromptChars;
		const skipped: Array<Record<string, unknown>> = [];
		const lines: string[] = [];
		let totalSize = 0;

		lines.push(`## Skill: ${_skill.name}`);
		lines.push(`**Description:** ${String(_skill.description ?? "")}`);
		lines.push(`**Directory:** ${_skill.directory}`);
		lines.push("");

		lines.push("### Manifest");
		lines.push(`- License: ${_skill.manifest.license ?? "Not specified"}`);
		lines.push(`- Compatibility: ${_skill.manifest.compatibility ?? "Not specified"}`);
		const allowedTools = Array.isArray(_skill.manifest.allowedTools)
			? _skill.manifest.allowedTools
			: typeof _skill.manifest.allowedTools === "string"
				? [_skill.manifest.allowedTools]
				: [];
		lines.push(`- Allowed Tools: ${allowedTools.length > 0 ? allowedTools.join(", ") : "Not specified"}`);
		lines.push("");

		lines.push("### SKILL.md Instructions (Full)");
		const instructionSize = _skill.instructionBody.length;
		if (instructionSize > maxInstructionChars) {
			skipped.push({
				path: "SKILL.md (instruction body)",
				size: instructionSize,
				reason: `instruction body (${instructionSize.toLocaleString()} chars) exceeds meta limit (${maxInstructionChars.toLocaleString()} = ${this.llmPolicy.maxInstructionBodyChars.toLocaleString()} x ${this.llmPolicy.metaBudgetMultiplier})`,
				threshold_name: "llm_analysis.max_instruction_body_chars",
			});
			lines.push("*(instruction body excluded - exceeds budget)*");
		} else {
			lines.push(`\`\`\`markdown\n${_skill.instructionBody}\n\`\`\``);
			totalSize += instructionSize;
		}
		lines.push("");

		lines.push("### Files in Skill Package");
		for (const skillFile of _skill.files) {
			lines.push(`- ${skillFile.relativePath} (${skillFile.fileType}, ${skillFile.sizeBytes} bytes)`);
		}
		lines.push("");

		lines.push("### File Contents");
		const codeExtensions = new Set([
			".py",
			".sh",
			".bash",
			".js",
			".ts",
			".rb",
			".pl",
			".yaml",
			".yml",
			".json",
			".toml",
		]);
		for (const skillFile of _skill.files) {
			const extension = getExtension(skillFile.relativePath);
			const isCodeType = skillFile.fileType === "python" || skillFile.fileType === "bash";
			if (!codeExtensions.has(extension) && !isCodeType) {
				continue;
			}

			try {
				const content =
					typeof skillFile.content === "string"
						? skillFile.content
						: existsSync(skillFile.path)
							? readFileSync(skillFile.path, "utf-8")
							: "";
				if (content.length === 0) {
					continue;
				}

				const fileSize = content.length;
				if (fileSize > maxCodeFileChars) {
					skipped.push({
						path: skillFile.relativePath,
						size: fileSize,
						reason: `file size (${fileSize.toLocaleString()} chars) exceeds meta per-file limit (${maxCodeFileChars.toLocaleString()} = ${this.llmPolicy.maxCodeFileChars.toLocaleString()} x ${this.llmPolicy.metaBudgetMultiplier})`,
						threshold_name: "llm_analysis.max_code_file_chars",
					});
					continue;
				}

				if (totalSize + fileSize > maxTotalPromptChars) {
					skipped.push({
						path: skillFile.relativePath,
						size: fileSize,
						reason: `including this file would exceed the meta total prompt budget (${(totalSize + fileSize).toLocaleString()} > ${maxTotalPromptChars.toLocaleString()} = ${this.llmPolicy.maxTotalPromptChars.toLocaleString()} x ${this.llmPolicy.metaBudgetMultiplier})`,
						threshold_name: "llm_analysis.max_total_prompt_chars",
					});
					continue;
				}

				lines.push("");
				lines.push(`#### ${skillFile.relativePath}`);
				lines.push(`\`\`\`${extension.replace(".", "") || "text"}\n${content}\n\`\`\``);
				totalSize += fileSize;
			} catch {}
		}
		lines.push("");

		if (_skill.referencedFiles.length > 0) {
			lines.push("### Referenced Files");
			for (const referencedFile of _skill.referencedFiles) {
				lines.push(`- ${referencedFile}`);
			}
			lines.push("");
		}

		return [lines.join("\n"), skipped];
	}

	public _build_skill_context(_skill: Skill): [string, Array<Record<string, unknown>>] {
		return this._buildSkillContext(_skill);
	}

	public _serializeFindings(_findings: FindingType[]): string {
		const findingsList = _findings.map((finding, index) => ({
			_index: index,
			id: finding.id,
			rule_id: finding.ruleId,
			category: finding.category,
			severity: finding.severity,
			title: finding.title,
			description: finding.description,
			file_path: finding.filePath,
			line_number: finding.lineNumber,
			snippet: finding.snippet ? finding.snippet.slice(0, 200) : null,
			analyzer: finding.analyzer,
		}));
		return JSON.stringify(findingsList, null, 2);
	}

	public _serialize_findings(_findings: FindingType[]): string {
		return this._serializeFindings(_findings);
	}

	public _findingToDict(_finding: FindingType): Record<string, unknown> {
		return {
			id: _finding.id,
			rule_id: _finding.ruleId,
			category: _finding.category,
			severity: _finding.severity,
			title: _finding.title,
			description: _finding.description,
			file_path: _finding.filePath,
			line_number: _finding.lineNumber,
			snippet: _finding.snippet,
			remediation: _finding.remediation,
			analyzer: _finding.analyzer,
			metadata: _finding.metadata,
		};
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
		const numFindings = _serializedFindings.match(/"_index"/gu)?.length ?? 0;
		return `## Meta-Analysis Request

You have ${String(numFindings)} findings from ${String(_analyzersUsed.length)} analyzers.

### Analyzers Used
${_analyzersUsed.join(", ")}

### Skill Context
${_contextSummary}

### Findings
\`\`\`json
${_serializedFindings}
\`\`\`

Respond with a JSON object containing validated_findings, false_positives, missed_threats, priority_order, correlations, recommendations, and overall_risk_assessment.`;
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
		try {
			const jsonData = this._extractJsonFromResponse(_response);
			const result = new MetaAnalysisResult({
				validatedFindings: asArrayOfRecords(jsonData.validated_findings),
				falsePositives: asArrayOfRecords(jsonData.false_positives),
				missedThreats: asArrayOfRecords(jsonData.missed_threats),
				priorityOrder: asNumberArray(jsonData.priority_order),
				correlations: asArrayOfRecords(jsonData.correlations),
				recommendations: asArrayOfRecords(jsonData.recommendations),
				overallRiskAssessment: asRecord(jsonData.overall_risk_assessment),
			});
			this._enrichFindings(result, _originalFindings);
			return result;
		} catch {
			return new MetaAnalysisResult({
				validatedFindings: _originalFindings.map((finding) => this._findingToDict(finding)),
				overallRiskAssessment: {
					risk_level: "UNKNOWN",
					summary: "Failed to parse meta-analysis response",
				},
			});
		}
	}

	public _parse_response(_response: string, _originalFindings: FindingType[]): MetaAnalysisResult {
		return this._parseResponse(_response, _originalFindings);
	}

	public _extractJsonFromResponse(_response: string): Record<string, unknown> {
		const response = _response.trim();
		if (response.length === 0) {
			throw new Error("Empty response from LLM");
		}

		try {
			return asRecord(JSON.parse(response));
		} catch {
			// Continue to fallback strategies.
		}

		const markdownMatch = /```json\s*([\s\S]*?)```/iu.exec(_response);
		if (markdownMatch?.[1]) {
			try {
				return asRecord(JSON.parse(markdownMatch[1].trim()));
			} catch {
				// Continue to brace scanning.
			}
		}

		const startIndex = _response.indexOf("{");
		if (startIndex >= 0) {
			let depth = 0;
			for (let index = startIndex; index < _response.length; index += 1) {
				const char = _response[index];
				if (char === "{") {
					depth += 1;
				} else if (char === "}") {
					depth -= 1;
					if (depth === 0) {
						const candidate = _response.slice(startIndex, index + 1);
						return asRecord(JSON.parse(candidate));
					}
				}
			}
		}

		throw new Error("No valid JSON found in response");
	}

	public _extract_json_from_response(_response: string): Record<string, unknown> {
		return this._extractJsonFromResponse(_response);
	}

	public _enrichFindings(_result: MetaAnalysisResult, _originalFindings: FindingType[]): void {
		const originalLookup = new Map<number, Record<string, unknown>>();
		for (const [index, finding] of _originalFindings.entries()) {
			originalLookup.set(index, this._findingToDict(finding));
		}

		for (const finding of _result.validatedFindings) {
			const index = typeof finding._index === "number" ? finding._index : null;
			if (index === null) {
				continue;
			}
			const original = originalLookup.get(index);
			if (!original) {
				continue;
			}
			for (const [key, value] of Object.entries(original)) {
				if (!(key in finding)) {
					finding[key] = value;
				}
			}
		}

		for (const finding of _result.falsePositives) {
			const index = typeof finding._index === "number" ? finding._index : null;
			if (index === null) {
				continue;
			}
			const original = originalLookup.get(index);
			if (!original) {
				continue;
			}
			for (const [key, value] of Object.entries(original)) {
				if (!(key in finding)) {
					finding[key] = value;
				}
			}
		}
	}

	public _enrich_findings(_result: MetaAnalysisResult, _originalFindings: FindingType[]): void {
		this._enrichFindings(_result, _originalFindings);
	}

	public async _coverRemainingFindings(_result: MetaAnalysisResult, _originalFindings: FindingType[]): Promise<void> {
		void _result;
		void _originalFindings;
	}

	public async _cover_remaining_findings(_result: MetaAnalysisResult, _originalFindings: FindingType[]): Promise<void> {
		return this._coverRemainingFindings(_result, _originalFindings);
	}

	public async _makeLlmRequest(_systemPrompt: string, _userPrompt: string): Promise<string> {
		void _systemPrompt;
		void _userPrompt;
		throw new Error("MetaAnalyzer._makeLlmRequest is not implemented in this phase");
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
	const falsePositiveLookup = new Map<number, { reason: string; confidence?: unknown }>();
	for (const falsePositive of _metaResult.falsePositives) {
		const index = typeof falsePositive._index === "number" ? falsePositive._index : null;
		if (index === null) {
			continue;
		}
		falsePositiveLookup.set(index, {
			reason:
				typeof falsePositive.reason === "string"
					? falsePositive.reason
					: typeof falsePositive.false_positive_reason === "string"
						? falsePositive.false_positive_reason
						: "Identified as likely false positive",
			confidence: falsePositive.confidence,
		});
	}

	const enrichmentLookup = new Map<number, Record<string, unknown>>();
	for (const validatedFinding of _metaResult.validatedFindings) {
		const index = typeof validatedFinding._index === "number" ? validatedFinding._index : null;
		if (index === null) {
			continue;
		}
		enrichmentLookup.set(index, {
			meta_validated: true,
			meta_confidence: validatedFinding.confidence,
			meta_confidence_reason: validatedFinding.confidence_reason,
			meta_exploitability: validatedFinding.exploitability,
			meta_impact: validatedFinding.impact,
		});
	}

	const priorityLookup = new Map<number, number>();
	for (const [rank, findingIndex] of _metaResult.priorityOrder.entries()) {
		priorityLookup.set(findingIndex, rank + 1);
	}

	const resultFindings: FindingType[] = [];
	for (const [index, finding] of _originalFindings.entries()) {
		if (falsePositiveLookup.has(index)) {
			const falsePositiveData = falsePositiveLookup.get(index);
			finding.metadata.meta_false_positive = true;
			finding.metadata.meta_reason = falsePositiveData?.reason;
			if (falsePositiveData?.confidence !== undefined) {
				finding.metadata.meta_confidence = falsePositiveData.confidence;
			}
		} else {
			finding.metadata.meta_false_positive = false;
			const enrichment = enrichmentLookup.get(index);
			if (enrichment) {
				for (const [key, value] of Object.entries(enrichment)) {
					if (value !== undefined) {
						finding.metadata[key] = value;
					}
				}
			} else {
				finding.metadata.meta_reviewed = true;
			}
		}

		if (priorityLookup.has(index)) {
			finding.metadata.meta_priority = priorityLookup.get(index);
		}

		resultFindings.push(finding);
	}

	for (const missedFinding of _metaResult.getMissedThreats(_skill)) {
		missedFinding.metadata.meta_false_positive = false;
		resultFindings.push(missedFinding);
	}

	return resultFindings;
}

export function apply_meta_analysis_to_results(
	_originalFindings: FindingType[],
	_metaResult: MetaAnalysisResult,
	_skill: Skill,
): FindingType[] {
	return applyMetaAnalysisToResults(_originalFindings, _metaResult, _skill);
}

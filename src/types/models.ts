import { z } from "zod";

import { NotImplementedError } from "../errors/index.js";

export const severityValues = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO", "SAFE"] as const;

export const SeveritySchema = z.enum(severityValues);

export type Severity = z.infer<typeof SeveritySchema>;

export const threatCategoryValues = [
	"prompt_injection",
	"command_injection",
	"data_exfiltration",
	"unauthorized_tool_use",
	"obfuscation",
	"hardcoded_secrets",
	"social_engineering",
	"resource_abuse",
	"policy_violation",
	"malware",
	"harmful_content",
	"skill_discovery_abuse",
	"transitive_trust_abuse",
	"autonomy_abuse",
	"tool_chaining_abuse",
	"unicode_steganography",
	"supply_chain_attack",
] as const;

export const ThreatCategorySchema = z.enum(threatCategoryValues);

export type ThreatCategory = z.infer<typeof ThreatCategorySchema>;

export const findingAnalyzerValues = [
	"static",
	"llm",
	"behavioral",
	"aidefense",
	"virustotal",
	"cross_skill",
	"trigger",
	"analyzability",
] as const;

export type FindingAnalyzer = (typeof findingAnalyzerValues)[number] | (string & {});

export interface FindingOptions {
	id: string;
	ruleId: string;
	category: ThreatCategory;
	severity: Severity;
	title: string;
	description: string;
	filePath?: string | null;
	lineNumber?: number | null;
	snippet?: string | null;
	remediation?: string | null;
	analyzer?: FindingAnalyzer | null;
	metadata?: Record<string, unknown>;
}

export interface AnalyzerFailure {
	analyzer: string;
	error: string;
}

export class Finding {
	public id: string;
	public ruleId: string;
	public category: ThreatCategory;
	public severity: Severity;
	public title: string;
	public description: string;
	public filePath: string | null;
	public lineNumber: number | null;
	public snippet: string | null;
	public remediation: string | null;
	public analyzer: FindingAnalyzer | null;
	public metadata: Record<string, unknown>;

	constructor(options: FindingOptions) {
		this.id = options.id;
		this.ruleId = options.ruleId;
		this.category = options.category;
		this.severity = options.severity;
		this.title = options.title;
		this.description = options.description;
		this.filePath = options.filePath ?? null;
		this.lineNumber = options.lineNumber ?? null;
		this.snippet = options.snippet ?? null;
		this.remediation = options.remediation ?? null;
		this.analyzer = options.analyzer ?? null;
		this.metadata = options.metadata ?? {};
	}

	public toDict(): Record<string, unknown> {
		throw new NotImplementedError("Finding.toDict");
	}
}

export interface ScanResultOptions {
	skillName: string;
	skillDirectory: string;
	findings?: Finding[];
	scanDurationSeconds?: number;
	analyzersUsed?: string[];
	analyzersFailed?: AnalyzerFailure[];
	timestamp?: string;
	analyzabilityScore?: number | null;
	analyzabilityDetails?: Record<string, unknown> | null;
	scanMetadata?: Record<string, unknown> | null;
}

export class ScanResult {
	public skillName: string;
	public skillDirectory: string;
	public findings: Finding[];
	public scanDurationSeconds: number;
	public analyzersUsed: string[];
	public analyzersFailed: AnalyzerFailure[];
	public timestamp: string;
	public analyzabilityScore: number | null;
	public analyzabilityDetails: Record<string, unknown> | null;
	public scanMetadata: Record<string, unknown> | null;

	constructor(options: ScanResultOptions) {
		this.skillName = options.skillName;
		this.skillDirectory = options.skillDirectory;
		this.findings = options.findings ?? [];
		this.scanDurationSeconds = options.scanDurationSeconds ?? 0;
		this.analyzersUsed = options.analyzersUsed ?? [];
		this.analyzersFailed = options.analyzersFailed ?? [];
		this.timestamp = options.timestamp ?? new Date().toISOString();
		this.analyzabilityScore = options.analyzabilityScore ?? null;
		this.analyzabilityDetails = options.analyzabilityDetails ?? null;
		this.scanMetadata = options.scanMetadata ?? null;
	}

	public get isSafe(): boolean {
		throw new NotImplementedError("ScanResult.isSafe");
	}

	public get maxSeverity(): Severity {
		throw new NotImplementedError("ScanResult.maxSeverity");
	}

	public getFindingsBySeverity(_severity: Severity): Finding[] {
		throw new NotImplementedError("ScanResult.getFindingsBySeverity");
	}

	public getFindingsByCategory(_category: ThreatCategory): Finding[] {
		throw new NotImplementedError("ScanResult.getFindingsByCategory");
	}

	public toDict(): Record<string, unknown> {
		throw new NotImplementedError("ScanResult.toDict");
	}
}

export interface ReportOptions {
	scanResults?: ScanResult[];
	totalSkillsScanned?: number;
	totalFindings?: number;
	criticalCount?: number;
	highCount?: number;
	mediumCount?: number;
	lowCount?: number;
	infoCount?: number;
	safeCount?: number;
	skillsSkipped?: Array<Record<string, string>>;
	crossSkillFindings?: Finding[];
	timestamp?: string;
}

export class Report {
	public scanResults: ScanResult[];
	public totalSkillsScanned: number;
	public totalFindings: number;
	public criticalCount: number;
	public highCount: number;
	public mediumCount: number;
	public lowCount: number;
	public infoCount: number;
	public safeCount: number;
	public skillsSkipped: Array<Record<string, string>>;
	public crossSkillFindings: Finding[];
	public timestamp: string;

	constructor(options: ReportOptions = {}) {
		this.scanResults = options.scanResults ?? [];
		this.totalSkillsScanned = options.totalSkillsScanned ?? 0;
		this.totalFindings = options.totalFindings ?? 0;
		this.criticalCount = options.criticalCount ?? 0;
		this.highCount = options.highCount ?? 0;
		this.mediumCount = options.mediumCount ?? 0;
		this.lowCount = options.lowCount ?? 0;
		this.infoCount = options.infoCount ?? 0;
		this.safeCount = options.safeCount ?? 0;
		this.skillsSkipped = options.skillsSkipped ?? [];
		this.crossSkillFindings = options.crossSkillFindings ?? [];
		this.timestamp = options.timestamp ?? new Date().toISOString();
	}

	public addScanResult(_result: ScanResult): void {
		throw new NotImplementedError("Report.addScanResult");
	}

	public addCrossSkillFindings(_findings: Finding[]): void {
		throw new NotImplementedError("Report.addCrossSkillFindings");
	}

	public toDict(): Record<string, unknown> {
		throw new NotImplementedError("Report.toDict");
	}
}

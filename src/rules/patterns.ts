import { NotImplementedError } from "../errors/index.js";
import { SkillScannerConstants } from "../config/constants.js";
import type { Severity, ThreatCategory } from "../types/models.js";

export interface RuleMatch {
	lineNumber: number;
	lineContent: string;
	matchedPattern: string;
	matchedText: string;
	filePath: string | null;
}

export interface SecurityRuleData {
	id: string;
	category: ThreatCategory;
	severity: Severity;
	patterns: string[];
	excludePatterns?: string[];
	fileTypes?: string[];
	description: string;
	remediation?: string;
}

export class SecurityRule {
	public id: string;
	public category: ThreatCategory;
	public severity: Severity;
	public patterns: string[];
	public excludePatterns: string[];
	public fileTypes: string[];
	public description: string;
	public remediation: string;
	public compiledPatterns: RegExp[];
	public compiledExcludePatterns: RegExp[];

	constructor(ruleData: SecurityRuleData) {
		this.id = ruleData.id;
		this.category = ruleData.category;
		this.severity = ruleData.severity;
		this.patterns = ruleData.patterns;
		this.excludePatterns = ruleData.excludePatterns ?? [];
		this.fileTypes = ruleData.fileTypes ?? [];
		this.description = ruleData.description;
		this.remediation = ruleData.remediation ?? "";
		this.compiledPatterns = [];
		this.compiledExcludePatterns = [];
	}

	public matchesFileType(_fileType: string): boolean {
		throw new NotImplementedError("SecurityRule.matchesFileType");
	}

	public scanContent(_content: string, _filePath: string | null = null): RuleMatch[] {
		throw new NotImplementedError("SecurityRule.scanContent");
	}
}

export interface RuleLoaderOptions {
	rulesFile?: string;
}

export class RuleLoader {
	public readonly rulesFile: string;
	public rules: SecurityRule[];
	public rulesById: Map<string, SecurityRule>;
	public rulesByCategory: Map<ThreatCategory, SecurityRule[]>;

	constructor(options: RuleLoaderOptions = {}) {
		this.rulesFile = options.rulesFile ?? SkillScannerConstants.SIGNATURES_DIR;
		this.rules = [];
		this.rulesById = new Map();
		this.rulesByCategory = new Map();
	}

	public loadRules(): SecurityRule[] {
		throw new NotImplementedError("RuleLoader.loadRules");
	}

	public getRule(_ruleId: string): SecurityRule | null {
		throw new NotImplementedError("RuleLoader.getRule");
	}

	public getRulesForFileType(_fileType: string): SecurityRule[] {
		throw new NotImplementedError("RuleLoader.getRulesForFileType");
	}

	public getRulesForCategory(_category: ThreatCategory): SecurityRule[] {
		throw new NotImplementedError("RuleLoader.getRulesForCategory");
	}
}

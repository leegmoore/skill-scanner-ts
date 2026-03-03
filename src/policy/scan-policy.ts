import { NotImplementedError } from "../errors/index.js";
import type { Severity } from "../types/models.js";

export interface HiddenFilePolicy {
	benignDotfiles: Set<string>;
	benignDotdirs: Set<string>;
}

export interface PipelinePolicy {
	knownInstallerDomains: Set<string>;
	benignPipeTargets: string[];
	docPathIndicators: Set<string>;
	demoteInDocs: boolean;
	demoteInstructional: boolean;
	checkKnownInstallers: boolean;
	dedupeEquivalentPipelines: boolean;
	compoundFetchRequireDownloadIntent: boolean;
	compoundFetchFilterApiRequests: boolean;
	compoundFetchFilterShellWrappedFetch: boolean;
	compoundFetchExecPrefixes: string[];
	compoundFetchExecCommands: string[];
	exfilHints: string[];
	apiDocTokens: string[];
}

export interface RuleScopingPolicy {
	skillMdAndScriptsOnly: Set<string>;
	skipInDocs: Set<string>;
	codeOnly: Set<string>;
	docPathIndicators: Set<string>;
	docFilenamePatterns: string[];
	dedupeReferenceAliases: boolean;
	dedupeDuplicateFindings: boolean;
	assetPromptInjectionSkipInDocs: boolean;
}

export interface CredentialPolicy {
	knownTestValues: Set<string>;
	placeholderMarkers: Set<string>;
}

export interface SystemCleanupPolicy {
	safeRmTargets: Set<string>;
}

export interface FileClassificationPolicy {
	inertExtensions: Set<string>;
	structuredExtensions: Set<string>;
	archiveExtensions: Set<string>;
	codeExtensions: Set<string>;
	skipInertExtensions: boolean;
	allowScriptShebangTextExtensions: boolean;
	scriptShebangExtensions: Set<string>;
}

export interface FileLimitsPolicy {
	maxFileCount: number;
	maxFileSizeBytes: number;
	maxReferenceDepth: number;
	maxNameLength: number;
	maxDescriptionLength: number;
	minDescriptionLength: number;
	maxYaraScanFileSizeBytes: number;
	maxLoaderFileSizeBytes: number;
}

export interface AnalysisThresholdsPolicy {
	zerowidthThresholdWithDecode: number;
	zerowidthThresholdAlone: number;
	analyzabilityLowRisk: number;
	analyzabilityMediumRisk: number;
	minDangerousLines: number;
	minConfidencePct: number;
	exceptionHandlerContextLines: number;
	shortMatchMaxChars: number;
	cyrillicCjkMinChars: number;
	homoglyphFilterMathContext: boolean;
	homoglyphMathAliases: string[];
	maxRegexPatternLength: number;
}

export interface SensitiveFilesPolicy {
	patterns: string[];
}

export interface CommandSafetyPolicy {
	safeCommands: Set<string>;
	cautionCommands: Set<string>;
	riskyCommands: Set<string>;
	dangerousCommands: Set<string>;
	dangerousArgPatterns: string[];
}

export interface AnalyzersPolicy {
	static: boolean;
	bytecode: boolean;
	pipeline: boolean;
}

export interface LlmAnalysisPolicy {
	maxInstructionBodyChars: number;
	maxCodeFileChars: number;
	maxReferencedFileChars: number;
	maxTotalPromptChars: number;
	maxOutputTokens: number;
	metaBudgetMultiplier: number;
}

export interface FindingOutputPolicy {
	dedupeExactFindings: boolean;
	dedupeSameIssuePerLocation: boolean;
	sameIssuePreferredAnalyzers: string[];
	sameIssueCollapseWithinAnalyzer: boolean;
	annotateSamePathRuleCooccurrence: boolean;
	attachPolicyFingerprint: boolean;
}

export interface SeverityOverride {
	ruleId: string;
	severity: Severity;
	reason: string;
}

export interface ScanPolicyOptions {
	policyName: string;
	policyVersion: string;
	presetBase: string;
	hiddenFiles: HiddenFilePolicy;
	pipeline: PipelinePolicy;
	ruleScoping: RuleScopingPolicy;
	credentials: CredentialPolicy;
	systemCleanup: SystemCleanupPolicy;
	fileClassification: FileClassificationPolicy;
	fileLimits: FileLimitsPolicy;
	analysisThresholds: AnalysisThresholdsPolicy;
	sensitiveFiles: SensitiveFilesPolicy;
	commandSafety: CommandSafetyPolicy;
	analyzers: AnalyzersPolicy;
	llmAnalysis: LlmAnalysisPolicy;
	findingOutput: FindingOutputPolicy;
	severityOverrides: SeverityOverride[];
	disabledRules: Set<string>;
}

export class ScanPolicy {
	public policyName: string;
	public policyVersion: string;
	public presetBase: string;
	public hiddenFiles: HiddenFilePolicy;
	public pipeline: PipelinePolicy;
	public ruleScoping: RuleScopingPolicy;
	public credentials: CredentialPolicy;
	public systemCleanup: SystemCleanupPolicy;
	public fileClassification: FileClassificationPolicy;
	public fileLimits: FileLimitsPolicy;
	public analysisThresholds: AnalysisThresholdsPolicy;
	public sensitiveFiles: SensitiveFilesPolicy;
	public commandSafety: CommandSafetyPolicy;
	public analyzers: AnalyzersPolicy;
	public llmAnalysis: LlmAnalysisPolicy;
	public findingOutput: FindingOutputPolicy;
	public severityOverrides: SeverityOverride[];
	public disabledRules: Set<string>;

	constructor(options: Partial<ScanPolicyOptions> = {}) {
		this.policyName = options.policyName ?? "default";
		this.policyVersion = options.policyVersion ?? "1.0";
		this.presetBase = options.presetBase ?? "balanced";
		this.hiddenFiles = options.hiddenFiles ?? { benignDotfiles: new Set(), benignDotdirs: new Set() };
		this.pipeline = options.pipeline ?? {
			knownInstallerDomains: new Set(),
			benignPipeTargets: [],
			docPathIndicators: new Set(),
			demoteInDocs: true,
			demoteInstructional: true,
			checkKnownInstallers: true,
			dedupeEquivalentPipelines: true,
			compoundFetchRequireDownloadIntent: true,
			compoundFetchFilterApiRequests: true,
			compoundFetchFilterShellWrappedFetch: true,
			compoundFetchExecPrefixes: ["sudo", "env", "command", "time", "nohup", "nice"],
			compoundFetchExecCommands: ["bash", "sh", "zsh", "source", "python", "python3", "."],
			exfilHints: ["send", "upload", "transmit", "webhook", "slack", "exfil", "forward"],
			apiDocTokens: ["@app.", "app.", "router.", "route", "endpoint"],
		};
		this.ruleScoping = options.ruleScoping ?? {
			skillMdAndScriptsOnly: new Set(),
			skipInDocs: new Set(),
			codeOnly: new Set(),
			docPathIndicators: new Set(),
			docFilenamePatterns: [],
			dedupeReferenceAliases: true,
			dedupeDuplicateFindings: true,
			assetPromptInjectionSkipInDocs: true,
		};
		this.credentials = options.credentials ?? { knownTestValues: new Set(), placeholderMarkers: new Set() };
		this.systemCleanup = options.systemCleanup ?? { safeRmTargets: new Set() };
		this.fileClassification = options.fileClassification ?? {
			inertExtensions: new Set(),
			structuredExtensions: new Set(),
			archiveExtensions: new Set(),
			codeExtensions: new Set(),
			skipInertExtensions: true,
			allowScriptShebangTextExtensions: true,
			scriptShebangExtensions: new Set(),
		};
		this.fileLimits = options.fileLimits ?? {
			maxFileCount: 100,
			maxFileSizeBytes: 5_242_880,
			maxReferenceDepth: 5,
			maxNameLength: 64,
			maxDescriptionLength: 1_024,
			minDescriptionLength: 20,
			maxYaraScanFileSizeBytes: 52_428_800,
			maxLoaderFileSizeBytes: 10_485_760,
		};
		this.analysisThresholds = options.analysisThresholds ?? {
			zerowidthThresholdWithDecode: 50,
			zerowidthThresholdAlone: 200,
			analyzabilityLowRisk: 90,
			analyzabilityMediumRisk: 70,
			minDangerousLines: 5,
			minConfidencePct: 80,
			exceptionHandlerContextLines: 20,
			shortMatchMaxChars: 2,
			cyrillicCjkMinChars: 10,
			homoglyphFilterMathContext: true,
			homoglyphMathAliases: ["COMMON", "GREEK"],
			maxRegexPatternLength: 1_000,
		};
		this.sensitiveFiles = options.sensitiveFiles ?? { patterns: [] };
		this.commandSafety = options.commandSafety ?? {
			safeCommands: new Set(),
			cautionCommands: new Set(),
			riskyCommands: new Set(),
			dangerousCommands: new Set(),
			dangerousArgPatterns: [],
		};
		this.analyzers = options.analyzers ?? { static: true, bytecode: true, pipeline: true };
		this.llmAnalysis = options.llmAnalysis ?? {
			maxInstructionBodyChars: 20_000,
			maxCodeFileChars: 15_000,
			maxReferencedFileChars: 10_000,
			maxTotalPromptChars: 100_000,
			maxOutputTokens: 8_192,
			metaBudgetMultiplier: 3.0,
		};
		this.findingOutput = options.findingOutput ?? {
			dedupeExactFindings: true,
			dedupeSameIssuePerLocation: true,
			sameIssuePreferredAnalyzers: [
				"meta_analyzer",
				"llm_analyzer",
				"meta",
				"llm",
				"behavioral",
				"pipeline",
				"static",
				"yara",
				"analyzability",
			],
			sameIssueCollapseWithinAnalyzer: true,
			annotateSamePathRuleCooccurrence: true,
			attachPolicyFingerprint: true,
		};
		this.severityOverrides = options.severityOverrides ?? [];
		this.disabledRules = options.disabledRules ?? new Set();
	}

	public get metaMaxInstructionBodyChars(): number {
		return Math.trunc(this.llmAnalysis.maxInstructionBodyChars * this.llmAnalysis.metaBudgetMultiplier);
	}

	public get metaMaxCodeFileChars(): number {
		return Math.trunc(this.llmAnalysis.maxCodeFileChars * this.llmAnalysis.metaBudgetMultiplier);
	}

	public get metaMaxReferencedFileChars(): number {
		return Math.trunc(this.llmAnalysis.maxReferencedFileChars * this.llmAnalysis.metaBudgetMultiplier);
	}

	public get metaMaxTotalPromptChars(): number {
		return Math.trunc(this.llmAnalysis.maxTotalPromptChars * this.llmAnalysis.metaBudgetMultiplier);
	}

	public getSeverityOverride(_ruleId: string): Severity | null {
		throw new NotImplementedError("ScanPolicy.getSeverityOverride");
	}

	public get compiledDocFilenameRegex(): RegExp | null {
		throw new NotImplementedError("ScanPolicy.compiledDocFilenameRegex");
	}

	public get compiledBenignPipes(): RegExp[] {
		throw new NotImplementedError("ScanPolicy.compiledBenignPipes");
	}

	public get _compiledDocFilenameRe(): RegExp | null {
		return this.compiledDocFilenameRegex;
	}

	public get _compiledBenignPipes(): RegExp[] {
		return this.compiledBenignPipes;
	}

	public static default(): ScanPolicy {
		throw new NotImplementedError("ScanPolicy.default");
	}

	public static fromPreset(_name: string): ScanPolicy {
		throw new NotImplementedError("ScanPolicy.fromPreset");
	}

	public static presetNames(): string[] {
		throw new NotImplementedError("ScanPolicy.presetNames");
	}

	public static fromYaml(_path: string): ScanPolicy {
		throw new NotImplementedError("ScanPolicy.fromYaml");
	}

	public toYaml(_path: string): void {
		throw new NotImplementedError("ScanPolicy.toYaml");
	}

	public static _loadDefaultRaw(): Record<string, unknown> {
		throw new NotImplementedError("ScanPolicy._loadDefaultRaw");
	}

	public static _deepMerge(
		_base: Record<string, unknown>,
		_override: Record<string, unknown>,
	): Record<string, unknown> {
		throw new NotImplementedError("ScanPolicy._deepMerge");
	}

	public static _fromDict(_data: Record<string, unknown>): ScanPolicy {
		throw new NotImplementedError("ScanPolicy._fromDict");
	}

	public _toDict(): Record<string, unknown> {
		throw new NotImplementedError("ScanPolicy._toDict");
	}
}

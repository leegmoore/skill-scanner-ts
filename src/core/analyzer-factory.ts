import type { ScanPolicy } from "../policy/scan-policy.js";
import type { SkillScannerConfig } from "../types/config.js";
import type { BaseAnalyzer } from "./analyzers/base.js";

export interface AnalyzerFactoryOptions {
	policy: ScanPolicy;
	config?: SkillScannerConfig;
}

export interface BuildCoreAnalyzersOptions {
	customYaraRulesPath?: string | null;
}

export interface BuildOptionalAnalyzersOptions {
	useBehavioral?: boolean;
	useLlm?: boolean;
	llmModel?: string | null;
	llmApiKey?: string | null;
	llmBaseUrl?: string | null;
	llmApiVersion?: string | null;
	llmProvider?: string | null;
	useVirustotal?: boolean;
	vtApiKey?: string | null;
	vtUploadFiles?: boolean;
	useAidefense?: boolean;
	aidefenseApiKey?: string | null;
	aidefenseApiUrl?: string | null;
	useTrigger?: boolean;
	llmConsensusRuns?: number;
	llmMaxTokens?: number | null;
}

export interface BuildAnalyzersOptions extends BuildCoreAnalyzersOptions, BuildOptionalAnalyzersOptions {}

export class AnalyzerFactory {
	public readonly policy: ScanPolicy;
	public readonly config: SkillScannerConfig;

	public constructor(options: AnalyzerFactoryOptions) {
		this.policy = options.policy;
		this.config = options.config ?? {};
	}

	public buildCoreAnalyzers(_options: BuildCoreAnalyzersOptions = {}): BaseAnalyzer[] {
		throw new Error("Not implemented");
	}

	public build_core_analyzers(_options: BuildCoreAnalyzersOptions = {}): BaseAnalyzer[] {
		return this.buildCoreAnalyzers(_options);
	}

	public buildOptionalAnalyzers(_options: BuildOptionalAnalyzersOptions = {}): BaseAnalyzer[] {
		throw new Error("Not implemented");
	}

	public build_optional_analyzers(_options: BuildOptionalAnalyzersOptions = {}): BaseAnalyzer[] {
		return this.buildOptionalAnalyzers(_options);
	}

	public buildAnalyzers(_options: BuildAnalyzersOptions = {}): BaseAnalyzer[] {
		throw new Error("Not implemented");
	}

	public build_analyzers(_options: BuildAnalyzersOptions = {}): BaseAnalyzer[] {
		return this.buildAnalyzers(_options);
	}
}

export function buildCoreAnalyzers(
	policy: ScanPolicy,
	options: BuildCoreAnalyzersOptions = {},
	config: SkillScannerConfig = {},
): BaseAnalyzer[] {
	return new AnalyzerFactory({ policy, config }).buildCoreAnalyzers(options);
}

export function build_core_analyzers(
	policy: ScanPolicy,
	options: BuildCoreAnalyzersOptions = {},
	config: SkillScannerConfig = {},
): BaseAnalyzer[] {
	return buildCoreAnalyzers(policy, options, config);
}

export function buildOptionalAnalyzers(
	policy: ScanPolicy,
	options: BuildOptionalAnalyzersOptions = {},
	config: SkillScannerConfig = {},
): BaseAnalyzer[] {
	return new AnalyzerFactory({ policy, config }).buildOptionalAnalyzers(options);
}

export function build_optional_analyzers(
	policy: ScanPolicy,
	options: BuildOptionalAnalyzersOptions = {},
	config: SkillScannerConfig = {},
): BaseAnalyzer[] {
	return buildOptionalAnalyzers(policy, options, config);
}

export function buildAnalyzers(
	policy: ScanPolicy,
	options: BuildAnalyzersOptions = {},
	config: SkillScannerConfig = {},
): BaseAnalyzer[] {
	return new AnalyzerFactory({ policy, config }).buildAnalyzers(options);
}

export function build_analyzers(
	policy: ScanPolicy,
	options: BuildAnalyzersOptions = {},
	config: SkillScannerConfig = {},
): BaseAnalyzer[] {
	return buildAnalyzers(policy, options, config);
}

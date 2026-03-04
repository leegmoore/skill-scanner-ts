import type { ScanDirectoryOptions, ScanSkillOptions, SkillContent, SkillScannerConfig } from "../types/config.js";
import type { Finding, Report, ScanResult } from "../types/models.js";
import type { Skill } from "../types/skill.js";
import { ScanPolicy } from "../policy/scan-policy.js";
import { AnalyzerFactory, type BuildAnalyzersOptions } from "./analyzer-factory.js";
import type { AnalyzabilityReport } from "./analyzability.js";
import type { BaseAnalyzer } from "./analyzers/base.js";
import { ContentExtractor } from "./extractors/content-extractor.js";
import { SkillLoader } from "./loader.js";

export interface SkillScannerOptions {
	analyzers?: BaseAnalyzer[] | null;
	policy?: ScanPolicy | null;
	config?: SkillScannerConfig;
	useVirustotal?: boolean;
	virustotalApiKey?: string | null;
	virustotalUploadFiles?: boolean;
}

export interface ScanSkillFunctionOptions {
	analyzers?: BaseAnalyzer[] | null;
	policy?: ScanPolicy | null;
	config?: SkillScannerConfig;
	scannerOptions?: SkillScannerOptions;
	scanOptions?: ScanSkillOptions;
}

export interface ScanDirectoryFunctionOptions {
	analyzers?: BaseAnalyzer[] | null;
	policy?: ScanPolicy | null;
	config?: SkillScannerConfig;
	scannerOptions?: SkillScannerOptions;
	scanOptions?: ScanDirectoryOptions;
}

export class SkillScanner {
	public readonly policy: ScanPolicy;
	public readonly config: SkillScannerConfig;
	public analyzers: BaseAnalyzer[];
	public readonly loader: SkillLoader;
	public readonly contentExtractor: ContentExtractor;
	public readonly analyzerFactory: AnalyzerFactory;

	public constructor(options: SkillScannerOptions = {}) {
		this.policy = options.policy ?? ScanPolicy.default();
		this.config = options.config ?? {};
		this.analyzers = options.analyzers ?? [];
		this.loader = new SkillLoader({
			maxFileSizeBytes: this.policy.fileLimits.maxLoaderFileSizeBytes,
		});
		this.contentExtractor = new ContentExtractor();
		this.analyzerFactory = new AnalyzerFactory({
			policy: this.policy,
			config: this.config,
		});
	}

	public async scanSkill(
		_skillPathOrContent: string | SkillContent,
		_options: ScanSkillOptions = {},
	): Promise<ScanResult> {
		throw new Error("Not implemented");
	}

	public async scan_skill(
		_skillPathOrContent: string | SkillContent,
		_options: ScanSkillOptions = {},
	): Promise<ScanResult> {
		return this.scanSkill(_skillPathOrContent, _options);
	}

	protected async _scanSingleSkill(_skill: Skill, _skillDirectory: string): Promise<ScanResult> {
		throw new Error("Not implemented");
	}

	protected _scan_single_skill(_skill: Skill, _skillDirectory: string): Promise<ScanResult> {
		return this._scanSingleSkill(_skill, _skillDirectory);
	}

	protected _analyzabilityFindings(_report: AnalyzabilityReport): Finding[] {
		throw new Error("Not implemented");
	}

	protected _analyzability_findings(_report: AnalyzabilityReport): Finding[] {
		return this._analyzabilityFindings(_report);
	}

	protected static _buildEnrichmentContext(
		_skill: Skill,
		_findings: Finding[],
		_unreferencedScripts: string[] | null = null,
	): boolean {
		throw new Error("Not implemented");
	}

	protected static _build_enrichment_context(
		_skill: Skill,
		_findings: Finding[],
		_unreferencedScripts: string[] | null = null,
	): boolean {
		return SkillScanner._buildEnrichmentContext(_skill, _findings, _unreferencedScripts);
	}

	protected _applySeverityOverrides(_findings: Finding[]): void {
		throw new Error("Not implemented");
	}

	protected _apply_severity_overrides(_findings: Finding[]): void {
		this._applySeverityOverrides(_findings);
	}

	protected static _normalizeSnippet(_snippet: string | null): string {
		throw new Error("Not implemented");
	}

	protected static _normalize_snippet(_snippet: string | null): string {
		return SkillScanner._normalizeSnippet(_snippet);
	}

	protected static _severityRank(_severity: Finding["severity"]): number {
		throw new Error("Not implemented");
	}

	protected static _severity_rank(_severity: Finding["severity"]): number {
		return SkillScanner._severityRank(_severity);
	}

	protected _analyzerRank(_name: string | null): number {
		throw new Error("Not implemented");
	}

	protected _analyzer_rank(_name: string | null): number {
		return this._analyzerRank(_name);
	}

	protected _normalizeFindings(_findings: Finding[]): Finding[] {
		throw new Error("Not implemented");
	}

	protected _normalize_findings(_findings: Finding[]): Finding[] {
		return this._normalizeFindings(_findings);
	}

	protected static _findingRuleIds(_finding: Finding): Set<string> {
		throw new Error("Not implemented");
	}

	protected static _finding_rule_ids(_finding: Finding): Set<string> {
		return SkillScanner._findingRuleIds(_finding);
	}

	protected _annotateSamePathRuleCooccurrence(_findings: Finding[]): void {
		throw new Error("Not implemented");
	}

	protected _annotate_same_path_rule_cooccurrence(_findings: Finding[]): void {
		this._annotateSamePathRuleCooccurrence(_findings);
	}

	protected _policyFingerprintMetadata(): Record<string, string> {
		throw new Error("Not implemented");
	}

	protected _policy_fingerprint_metadata(): Record<string, string> {
		return this._policyFingerprintMetadata();
	}

	protected _annotateFindingsWithPolicy(_findings: Finding[], _policyMeta: Record<string, string>): void {
		throw new Error("Not implemented");
	}

	protected _annotate_findings_with_policy(_findings: Finding[], _policyMeta: Record<string, string>): void {
		this._annotateFindingsWithPolicy(_findings, _policyMeta);
	}

	public async scanDirectory(_skillsDirectory: string, _options: ScanDirectoryOptions = {}): Promise<Report> {
		throw new Error("Not implemented");
	}

	public async scan_directory(_skillsDirectory: string, _options: ScanDirectoryOptions = {}): Promise<Report> {
		return this.scanDirectory(_skillsDirectory, _options);
	}

	protected _checkDescriptionOverlap(_skills: Skill[]): Finding[] {
		throw new Error("Not implemented");
	}

	protected _check_description_overlap(_skills: Skill[]): Finding[] {
		return this._checkDescriptionOverlap(_skills);
	}

	protected _jaccardSimilarity(_textA: string, _textB: string): number {
		throw new Error("Not implemented");
	}

	protected _jaccard_similarity(_textA: string, _textB: string): number {
		return this._jaccardSimilarity(_textA, _textB);
	}

	protected _findSkillDirectories(_directory: string, _recursive: boolean): string[] {
		throw new Error("Not implemented");
	}

	protected _find_skill_directories(_directory: string, _recursive: boolean): string[] {
		return this._findSkillDirectories(_directory, _recursive);
	}

	public addAnalyzer(analyzer: BaseAnalyzer): void {
		this.analyzers.push(analyzer);
	}

	public add_analyzer(analyzer: BaseAnalyzer): void {
		this.addAnalyzer(analyzer);
	}

	public listAnalyzers(): string[] {
		return this.analyzers.map((analyzer) => analyzer.getName());
	}

	public list_analyzers(): string[] {
		return this.listAnalyzers();
	}

	public buildAnalyzers(_options: BuildAnalyzersOptions = {}): BaseAnalyzer[] {
		throw new Error("Not implemented");
	}

	public build_analyzers(_options: BuildAnalyzersOptions = {}): BaseAnalyzer[] {
		return this.buildAnalyzers(_options);
	}
}

export async function scanSkill(
	skillPathOrContent: string | SkillContent,
	options: ScanSkillFunctionOptions = {},
): Promise<ScanResult> {
	const scanner = new SkillScanner({
		...options.scannerOptions,
		analyzers: options.analyzers ?? options.scannerOptions?.analyzers,
		policy: options.policy ?? options.scannerOptions?.policy,
		config: options.config ?? options.scannerOptions?.config,
	});
	return scanner.scanSkill(skillPathOrContent, options.scanOptions);
}

export async function scan_skill(
	skillPathOrContent: string | SkillContent,
	options: ScanSkillFunctionOptions = {},
): Promise<ScanResult> {
	return scanSkill(skillPathOrContent, options);
}

export async function scanDirectory(
	skillsDirectory: string,
	options: ScanDirectoryFunctionOptions = {},
): Promise<Report> {
	const scanner = new SkillScanner({
		...options.scannerOptions,
		analyzers: options.analyzers ?? options.scannerOptions?.analyzers,
		policy: options.policy ?? options.scannerOptions?.policy,
		config: options.config ?? options.scannerOptions?.config,
	});
	return scanner.scanDirectory(skillsDirectory, options.scanOptions);
}

export async function scan_directory(
	skillsDirectory: string,
	options: ScanDirectoryFunctionOptions = {},
): Promise<Report> {
	return scanDirectory(skillsDirectory, options);
}

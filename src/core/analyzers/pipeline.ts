import { createHash } from "node:crypto";

import { ScanPolicy } from "../../policy/scan-policy.js";
import type { Severity, ThreatCategory } from "../../types/models.js";
import type { Finding } from "../../types/models.js";
import type { Skill } from "../../types/skill.js";
import { BaseAnalyzer } from "./base.js";

export enum TaintType {
	SENSITIVE_DATA = "SENSITIVE_DATA",
	USER_INPUT = "USER_INPUT",
	NETWORK_DATA = "NETWORK_DATA",
	OBFUSCATION = "OBFUSCATION",
	CODE_EXECUTION = "CODE_EXECUTION",
	FILESYSTEM_WRITE = "FILESYSTEM_WRITE",
	NETWORK_SEND = "NETWORK_SEND",
}

export interface CommandNode {
	raw: string;
	command: string;
	arguments: string[];
	inputTaints: Set<TaintType>;
	outputTaints: Set<TaintType>;
	isSource: boolean;
	isSink: boolean;
}

export interface PipelineChain {
	raw: string;
	nodes: CommandNode[];
	sourceFile: string;
	lineNumber: number;
}

export interface PipelineAnalyzerOptions {
	policy?: ScanPolicy;
}

export class PipelineAnalyzer extends BaseAnalyzer {
	constructor(options: PipelineAnalyzerOptions = {}) {
		super("pipeline", options.policy ?? ScanPolicy.default());
	}

	public analyze(_skill: Skill): Finding[] {
		throw new Error("Not implemented");
	}

	public get _sensitiveFilePatterns(): RegExp[] {
		throw new Error("Not implemented");
	}

	public get _sensitive_file_patterns(): RegExp[] {
		return this._sensitiveFilePatterns;
	}

	public _generateFindingId(ruleId: string, context: string): string {
		const hash = createHash("sha256");
		hash.update(`${ruleId}:${context}`);
		return `${ruleId}_${hash.digest("hex").slice(0, 10)}`;
	}

	public _generate_finding_id(ruleId: string, context: string): string {
		return this._generateFindingId(ruleId, context);
	}

	public _dedupePipelines(_pipelines: PipelineChain[]): PipelineChain[] {
		throw new Error("Not implemented");
	}

	public _dedupe_pipelines(pipelines: PipelineChain[]): PipelineChain[] {
		return this._dedupePipelines(pipelines);
	}

	public _extractPipelines(_content: string, _sourceFile: string): PipelineChain[] {
		throw new Error("Not implemented");
	}

	public _extract_pipelines(content: string, sourceFile: string): PipelineChain[] {
		return this._extractPipelines(content, sourceFile);
	}

	public _parsePipeline(_raw: string, _sourceFile: string, _lineNumber: number): PipelineChain | null {
		throw new Error("Not implemented");
	}

	public _parse_pipeline(raw: string, sourceFile: string, lineNumber: number): PipelineChain | null {
		return this._parsePipeline(raw, sourceFile, lineNumber);
	}

	public _analyzePipeline(_chain: PipelineChain): Finding[] {
		throw new Error("Not implemented");
	}

	public _analyze_pipeline(chain: PipelineChain): Finding[] {
		return this._analyzePipeline(chain);
	}

	public _assessTaintSeverity(
		_sourceTaints: Set<TaintType>,
		_sinkTaints: Set<TaintType>,
		_chain: PipelineChain,
	): [Severity | null, string] {
		throw new Error("Not implemented");
	}

	public _assess_taint_severity(
		sourceTaints: Set<TaintType>,
		sinkTaints: Set<TaintType>,
		chain: PipelineChain,
	): [Severity | null, string] {
		return this._assessTaintSeverity(sourceTaints, sinkTaints, chain);
	}

	public _categorizeTaint(_combinedTaints: Set<TaintType>): ThreatCategory {
		throw new Error("Not implemented");
	}

	public _categorize_taint(combinedTaints: Set<TaintType>): ThreatCategory {
		return this._categorizeTaint(combinedTaints);
	}

	public _isKnownInstaller(_raw: string): boolean {
		throw new Error("Not implemented");
	}

	public _is_known_installer(raw: string): boolean {
		return this._isKnownInstaller(raw);
	}

	public _isInstructionalSkillmdPipeline(_chain: PipelineChain): boolean {
		throw new Error("Not implemented");
	}

	public _is_instructional_skillmd_pipeline(chain: PipelineChain): boolean {
		return this._isInstructionalSkillmdPipeline(chain);
	}

	public static _isLikelyRemoteDownload(_fetchLine: string): boolean {
		throw new Error("Not implemented");
	}

	public static _is_likely_remote_download(fetchLine: string): boolean {
		return PipelineAnalyzer._isLikelyRemoteDownload(fetchLine);
	}

	public static _isApiStyleFetch(_fetchLine: string): boolean {
		throw new Error("Not implemented");
	}

	public static _is_api_style_fetch(fetchLine: string): boolean {
		return PipelineAnalyzer._isApiStyleFetch(fetchLine);
	}

	public static _isShellWrappedFetch(_execLine: string): boolean {
		throw new Error("Not implemented");
	}

	public static _is_shell_wrapped_fetch(execLine: string): boolean {
		return PipelineAnalyzer._isShellWrappedFetch(execLine);
	}

	public _isExecutionStep(_execLine: string): boolean {
		throw new Error("Not implemented");
	}

	public _is_execution_step(execLine: string): boolean {
		return this._isExecutionStep(execLine);
	}

	public _analyzeCompoundSequences(_skill: Skill): Finding[] {
		throw new Error("Not implemented");
	}

	public _analyze_compound_sequences(skill: Skill): Finding[] {
		return this._analyzeCompoundSequences(skill);
	}

	public _extractCodeBlocks(_skill: Skill): Array<[string, string, number]> {
		throw new Error("Not implemented");
	}

	public _extract_code_blocks(skill: Skill): Array<[string, string, number]> {
		return this._extractCodeBlocks(skill);
	}

	public _matchCompoundPattern(_blockText: string, _patterns: RegExp[]): number[] | null {
		throw new Error("Not implemented");
	}

	public _match_compound_pattern(blockText: string, patterns: RegExp[]): number[] | null {
		return this._matchCompoundPattern(blockText, patterns);
	}
}

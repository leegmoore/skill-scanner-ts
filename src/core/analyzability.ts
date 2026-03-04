import type { ScanPolicy } from "../policy/scan-policy.js";
import type { Skill, SkillFile } from "../types/skill.js";

export interface FileAnalyzabilityOptions {
	relativePath: string;
	fileType: string;
	sizeBytes: number;
	isAnalyzable: boolean;
	analysisMethods?: string[];
	skipReason?: string | null;
	weight?: number;
}

export class FileAnalyzability {
	public relativePath: string;
	public fileType: string;
	public sizeBytes: number;
	public isAnalyzable: boolean;
	public analysisMethods: string[];
	public skipReason: string | null;
	public weight: number;

	constructor(options: FileAnalyzabilityOptions) {
		this.relativePath = options.relativePath;
		this.fileType = options.fileType;
		this.sizeBytes = options.sizeBytes;
		this.isAnalyzable = options.isAnalyzable;
		this.analysisMethods = options.analysisMethods ?? [];
		this.skipReason = options.skipReason ?? null;
		this.weight = options.weight ?? 1.0;
	}
}

export interface AnalyzabilityReportOptions {
	score?: number;
	totalFiles?: number;
	analyzedFiles?: number;
	unanalyzableFiles?: number;
	totalWeight?: number;
	analyzedWeight?: number;
	fileDetails?: FileAnalyzability[];
	riskLevel?: string;
}

export class AnalyzabilityReport {
	public score: number;
	public totalFiles: number;
	public analyzedFiles: number;
	public unanalyzableFiles: number;
	public totalWeight: number;
	public analyzedWeight: number;
	public fileDetails: FileAnalyzability[];
	public riskLevel: string;

	constructor(options: AnalyzabilityReportOptions = {}) {
		this.score = options.score ?? 100.0;
		this.totalFiles = options.totalFiles ?? 0;
		this.analyzedFiles = options.analyzedFiles ?? 0;
		this.unanalyzableFiles = options.unanalyzableFiles ?? 0;
		this.totalWeight = options.totalWeight ?? 0.0;
		this.analyzedWeight = options.analyzedWeight ?? 0.0;
		this.fileDetails = options.fileDetails ?? [];
		this.riskLevel = options.riskLevel ?? "LOW";
	}

	public toDict(): Record<string, unknown> {
		throw new Error("Not implemented");
	}

	public to_dict(): Record<string, unknown> {
		return this.toDict();
	}
}

export function computeAnalyzability(_skill: Skill, _policy: ScanPolicy | null = null): AnalyzabilityReport {
	throw new Error("Not implemented");
}

export function _getAnalysisMethods(_skillFile: SkillFile): string[] {
	throw new Error("Not implemented");
}

export const compute_analyzability = computeAnalyzability;
export const _get_analysis_methods = _getAnalysisMethods;

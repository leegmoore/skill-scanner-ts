import type { Finding } from "../../types/models.js";
import type { SkillFile } from "../../types/skill.js";

export interface ExtractionLimitsOptions {
	maxDepth?: number;
	maxTotalSizeBytes?: number;
	maxFileCount?: number;
	maxCompressionRatio?: number;
}

export class ExtractionLimits {
	public maxDepth: number;
	public maxTotalSizeBytes: number;
	public maxFileCount: number;
	public maxCompressionRatio: number;

	constructor(options: ExtractionLimitsOptions = {}) {
		this.maxDepth = options.maxDepth ?? 3;
		this.maxTotalSizeBytes = options.maxTotalSizeBytes ?? 50 * 1024 * 1024;
		this.maxFileCount = options.maxFileCount ?? 500;
		this.maxCompressionRatio = options.maxCompressionRatio ?? 100.0;
	}
}

export interface ExtractionResultOptions {
	extractedFiles?: SkillFile[];
	findings?: Finding[];
	totalExtractedSize?: number;
	totalExtractedCount?: number;
}

export class ExtractionResult {
	public extractedFiles: SkillFile[];
	public findings: Finding[];
	public totalExtractedSize: number;
	public totalExtractedCount: number;

	constructor(options: ExtractionResultOptions = {}) {
		this.extractedFiles = options.extractedFiles ?? [];
		this.findings = options.findings ?? [];
		this.totalExtractedSize = options.totalExtractedSize ?? 0;
		this.totalExtractedCount = options.totalExtractedCount ?? 0;
	}
}

export class ContentExtractor {
	public static readonly ZIP_EXTENSIONS = new Set([
		".zip",
		".jar",
		".war",
		".apk",
		".docx",
		".xlsx",
		".pptx",
		".odt",
		".ods",
		".odp",
	]);

	public static readonly TAR_EXTENSIONS = new Set([".tar", ".tar.gz", ".tgz", ".tar.bz2", ".tar.xz"]);

	public static readonly OFFICE_EXTENSIONS = new Set([".docx", ".xlsx", ".pptx"]);

	public readonly limits: ExtractionLimits;

	constructor(limits: ExtractionLimits | null = null) {
		this.limits = limits ?? new ExtractionLimits();
	}

	public extractSkillArchives(_skillFiles: SkillFile[]): ExtractionResult {
		throw new Error("Not implemented");
	}

	public cleanup(): void {
		throw new Error("Not implemented");
	}
}

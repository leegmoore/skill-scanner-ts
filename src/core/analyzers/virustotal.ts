import type { Finding as FindingType } from "../../types/models.js";
import type { Skill, SkillFile } from "../../types/skill.js";
import { BaseAnalyzer } from "./base.js";

export interface VirusTotalAnalyzerOptions {
	apiKey?: string | null;
	enabled?: boolean;
	uploadFiles?: boolean;
}

export class VirusTotalAnalyzer extends BaseAnalyzer {
	public static readonly BINARY_EXTENSIONS = new Set<string>([
		".png",
		".jpg",
		".jpeg",
		".gif",
		".bmp",
		".ico",
		".svg",
		".webp",
		".tiff",
		".pdf",
		".doc",
		".docx",
		".xls",
		".xlsx",
		".ppt",
		".pptx",
		".zip",
		".tar",
		".gz",
		".bz2",
		".7z",
		".rar",
		".tgz",
		".exe",
		".dll",
		".so",
		".dylib",
		".bin",
		".com",
		".wasm",
		".class",
		".jar",
		".war",
	]);

	public static readonly EXCLUDED_EXTENSIONS = new Set<string>([
		".py",
		".js",
		".ts",
		".jsx",
		".tsx",
		".java",
		".c",
		".cpp",
		".h",
		".hpp",
		".go",
		".rs",
		".rb",
		".php",
		".swift",
		".kt",
		".cs",
		".vb",
		".md",
		".txt",
		".json",
		".yaml",
		".yml",
		".toml",
		".ini",
		".conf",
		".cfg",
		".xml",
		".html",
		".css",
		".scss",
		".sass",
		".less",
		".sh",
		".bash",
		".zsh",
		".fish",
		".ps1",
		".bat",
		".cmd",
		".sql",
		".graphql",
		".proto",
		".thrift",
		".rst",
		".org",
		".adoc",
		".tex",
	]);

	public readonly apiKey: string | null;
	public readonly enabled: boolean;
	public readonly uploadFiles: boolean;
	public validatedBinaryFiles: string[];
	public readonly baseUrl: string;
	public session: unknown;

	public constructor(options: VirusTotalAnalyzerOptions = {}) {
		super("virustotal_analyzer");
		this.apiKey = options.apiKey ?? null;
		this.enabled = options.enabled ?? this.apiKey !== null;
		this.uploadFiles = options.uploadFiles ?? false;
		this.validatedBinaryFiles = [];
		this.baseUrl = "https://www.virustotal.com/api/v3";
		this.session = null;
	}

	public analyze(_skill: Skill): FindingType[] {
		throw new Error("Not implemented");
	}

	public _isBinaryFile(_filePath: string): boolean {
		throw new Error("Not implemented");
	}

	public _is_binary_file(_filePath: string): boolean {
		return this._isBinaryFile(_filePath);
	}

	public _calculateSha256(_filePath: string): string {
		throw new Error("Not implemented");
	}

	public _calculate_sha256(_filePath: string): string {
		return this._calculateSha256(_filePath);
	}

	public _queryVirustotal(_fileHash: string): [Record<string, unknown> | null, boolean] {
		throw new Error("Not implemented");
	}

	public _query_virustotal(_fileHash: string): [Record<string, unknown> | null, boolean] {
		return this._queryVirustotal(_fileHash);
	}

	public _uploadAndScan(_filePath: string, _fileHash: string): Record<string, unknown> | null {
		throw new Error("Not implemented");
	}

	public _upload_and_scan(_filePath: string, _fileHash: string): Record<string, unknown> | null {
		return this._uploadAndScan(_filePath, _fileHash);
	}

	public _createFinding(_skillFile: SkillFile, _fileHash: string, _vtResult: Record<string, unknown>): FindingType {
		throw new Error("Not implemented");
	}

	public _create_finding(_skillFile: SkillFile, _fileHash: string, _vtResult: Record<string, unknown>): FindingType {
		return this._createFinding(_skillFile, _fileHash, _vtResult);
	}
}

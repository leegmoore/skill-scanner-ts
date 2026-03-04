import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { extname } from "node:path";

import { Finding } from "../../types/models.js";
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
		if (!this.enabled) {
			return [];
		}

		const findings: FindingType[] = [];
		const validatedFiles: string[] = [];
		const binaryFiles = _skill.files.filter((skillFile) => this._isBinaryFile(skillFile.relativePath));

		for (const skillFile of binaryFiles) {
			try {
				const fileHash = this._calculateSha256(skillFile.path);
				const [vtResult, hashFound] = this._queryVirustotal(fileHash);

				if (hashFound && vtResult !== null) {
					const total = this.asNumber(vtResult.total_engines);
					const malicious = this.asNumber(vtResult.malicious);
					const suspicious = this.asNumber(vtResult.suspicious);

					if (malicious > 0) {
						findings.push(this._createFinding(skillFile, fileHash, vtResult));
					} else if (malicious === 0 && suspicious === 0 && total >= 0) {
						validatedFiles.push(skillFile.relativePath);
					}
				} else if (this.uploadFiles) {
					const uploadedResult = this._uploadAndScan(skillFile.path, fileHash);
					if (uploadedResult) {
						if (this.asNumber(uploadedResult.malicious) > 0) {
							findings.push(this._createFinding(skillFile, fileHash, uploadedResult));
						} else {
							validatedFiles.push(skillFile.relativePath);
						}
					}
				}
			} catch {}
		}

		this.validatedBinaryFiles = validatedFiles;
		return findings;
	}

	public _isBinaryFile(_filePath: string): boolean {
		const extension = extname(_filePath).toLowerCase();
		if (VirusTotalAnalyzer.EXCLUDED_EXTENSIONS.has(extension)) {
			return false;
		}
		if (VirusTotalAnalyzer.BINARY_EXTENSIONS.has(extension)) {
			return true;
		}
		return false;
	}

	public _is_binary_file(_filePath: string): boolean {
		return this._isBinaryFile(_filePath);
	}

	public _calculateSha256(_filePath: string): string {
		const fileBytes = readFileSync(_filePath);
		return createHash("sha256").update(fileBytes).digest("hex");
	}

	public _calculate_sha256(_filePath: string): string {
		return this._calculateSha256(_filePath);
	}

	public _queryVirustotal(_fileHash: string): [Record<string, unknown> | null, boolean] {
		const session = this.session as {
			get?: (
				url: string,
				options?: Record<string, unknown>,
			) => {
				status?: number;
				statusCode?: number;
				json?: () => Record<string, unknown>;
			};
		} | null;

		if (!session?.get) {
			return [null, false];
		}

		try {
			const response = session.get(`${this.baseUrl}/files/${_fileHash}`, { timeout: 10 });
			const statusCode = response.status ?? response.statusCode ?? 0;
			if (statusCode === 404) {
				return [null, false];
			}

			if (statusCode !== 200) {
				return [null, false];
			}

			const payload = response.json?.() ?? {};
			const data = this.asRecord(payload.data);
			const attributes = this.asRecord(data.attributes);
			const stats = this.asRecord(attributes.last_analysis_stats);

			let totalEngines = 0;
			for (const value of Object.values(stats)) {
				if (typeof value === "number") {
					totalEngines += value;
				}
			}

			return [
				{
					malicious: this.asNumber(stats.malicious),
					suspicious: this.asNumber(stats.suspicious),
					undetected: this.asNumber(stats.undetected),
					harmless: this.asNumber(stats.harmless),
					total_engines: totalEngines,
					scan_date: attributes.last_analysis_date,
					permalink: `https://www.virustotal.com/gui/file/${_fileHash}`,
				},
				true,
			];
		} catch {
			return [null, false];
		}
	}

	public _query_virustotal(_fileHash: string): [Record<string, unknown> | null, boolean] {
		return this._queryVirustotal(_fileHash);
	}

	public _uploadAndScan(_filePath: string, _fileHash: string): Record<string, unknown> | null {
		void _filePath;
		void _fileHash;
		return null;
	}

	public _upload_and_scan(_filePath: string, _fileHash: string): Record<string, unknown> | null {
		return this._uploadAndScan(_filePath, _fileHash);
	}

	public _createFinding(_skillFile: SkillFile, _fileHash: string, _vtResult: Record<string, unknown>): FindingType {
		const maliciousCount = this.asNumber(_vtResult.malicious);
		const totalEngines = this.asNumber(_vtResult.total_engines);

		let severity: "CRITICAL" | "HIGH" | "MEDIUM" = "MEDIUM";
		if (totalEngines > 0) {
			const detectionRatio = maliciousCount / totalEngines;
			if (detectionRatio >= 0.3) {
				severity = "CRITICAL";
			} else if (detectionRatio >= 0.1) {
				severity = "HIGH";
			}
		}

		return new Finding({
			id: `VT_${_fileHash.slice(0, 8)}`,
			ruleId: "VIRUSTOTAL_MALICIOUS_FILE",
			category: "malware",
			severity,
			title: `Malicious file detected: ${_skillFile.relativePath}`,
			description: `VirusTotal detected this file as malicious. ${maliciousCount}/${totalEngines} security vendors flagged this file. SHA256: ${_fileHash}`,
			filePath: _skillFile.relativePath,
			snippet: `File hash: ${_fileHash}`,
			remediation:
				"Remove this file from the skill package. Binary files flagged by multiple antivirus engines should not be included.",
			analyzer: "virustotal",
			metadata: {
				confidence: maliciousCount >= 5 ? 0.95 : 0.8,
				references: [String(_vtResult.permalink ?? `https://www.virustotal.com/gui/file/${_fileHash}`)],
				file_hash: _fileHash,
			},
		});
	}

	public _create_finding(_skillFile: SkillFile, _fileHash: string, _vtResult: Record<string, unknown>): FindingType {
		return this._createFinding(_skillFile, _fileHash, _vtResult);
	}

	private asRecord(value: unknown): Record<string, unknown> {
		if (value && typeof value === "object" && !Array.isArray(value)) {
			return value as Record<string, unknown>;
		}
		return {};
	}

	private asNumber(value: unknown): number {
		return typeof value === "number" ? value : 0;
	}
}

import type { Severity } from "../types/models.js";

export class MagicMatch {
	public contentType: string;
	public contentFamily: string;
	public description: string;
	public score: number;
	public mimeType: string;

	constructor(contentType: string, contentFamily: string, description: string, score = 1.0, mimeType = "") {
		this.contentType = contentType;
		this.contentFamily = contentFamily;
		this.description = description;
		this.score = score;
		this.mimeType = mimeType;
	}
}

export type ExtensionMismatchResult = [Severity, string, MagicMatch];

export function detectMagic(_filePath: string): MagicMatch | null {
	throw new Error("Not implemented");
}

export function detectMagicFromBytes(_data: Uint8Array): MagicMatch | null {
	throw new Error("Not implemented");
}

export function getExtensionFamily(_extension: string): string | null {
	throw new Error("Not implemented");
}

export function checkExtensionMismatch(
	_filePath: string,
	_minConfidence = 0.8,
	_allowScriptShebangTextExtensions = true,
	_shebangCompatibleExtensions: Set<string> | ReadonlySet<string> | string[] | null = null,
): ExtensionMismatchResult | null {
	throw new Error("Not implemented");
}

export const detect_magic = detectMagic;
export const detect_magic_from_bytes = detectMagicFromBytes;
export const get_extension_family = getExtensionFamily;
export const check_extension_mismatch = checkExtensionMismatch;

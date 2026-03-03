import { NotImplementedError } from "../errors/index.js";

export function readFileSafe(_filePath: string, _maxSizeMb = 10): string | null {
	throw new NotImplementedError("readFileSafe");
}

export function getFileType(_filePath: string): string {
	throw new NotImplementedError("getFileType");
}

export function isBinaryFile(_filePath: string): boolean {
	throw new NotImplementedError("isBinaryFile");
}

import type { ScanPolicy } from "../policy/scan-policy.js";
import type { Finding } from "../types/models.js";
import type { Skill } from "../types/skill.js";

export function codeReadsFiles(_skill: Skill): boolean {
	throw new Error("Not implemented");
}

export function codeWritesFiles(_skill: Skill): boolean {
	throw new Error("Not implemented");
}

export function codeExecutesBash(_skill: Skill): boolean {
	throw new Error("Not implemented");
}

export function codeUsesGrep(_skill: Skill): boolean {
	throw new Error("Not implemented");
}

export function codeUsesGlob(_skill: Skill): boolean {
	throw new Error("Not implemented");
}

export function codeUsesNetwork(_skill: Skill): boolean {
	throw new Error("Not implemented");
}

export function checkAllowedTools(_skill: Skill, _policy: ScanPolicy | null = null): Finding[] {
	throw new Error("Not implemented");
}

export const checkAllowedToolsViolations = checkAllowedTools;

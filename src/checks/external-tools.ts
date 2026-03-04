import type { ScanPolicy } from "../policy/scan-policy.js";
import type { Finding } from "../types/models.js";
import type { Skill } from "../types/skill.js";

export function checkPdfDocuments(_skill: Skill, _policy: ScanPolicy): Finding[] {
	throw new Error("Not implemented");
}

export function checkOfficeDocuments(_skill: Skill, _policy: ScanPolicy): Finding[] {
	throw new Error("Not implemented");
}

export function checkHomoglyphAttacks(_skill: Skill, _policy: ScanPolicy): Finding[] {
	throw new Error("Not implemented");
}

export function checkExternalTools(_skill: Skill, _policy: ScanPolicy): Finding[] {
	throw new Error("Not implemented");
}

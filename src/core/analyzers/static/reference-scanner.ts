import { NotImplementedError } from "../../../errors/index.js";
import type { ScanPolicy } from "../../../policy/scan-policy.js";
import type { RuleLoader } from "../../../rules/patterns.js";
import type { Finding } from "../../../types/models.js";
import type { Skill } from "../../../types/skill.js";

export interface ReferenceScanOptions {
	maxDepth?: number;
}

export function extractReferencesFromContent(filePath: string, content: string): string[] {
	void filePath;
	void content;
	throw new NotImplementedError("extractReferencesFromContent");
}

export function scanReferencedFiles(
	skill: Skill,
	ruleLoader: RuleLoader,
	policy: ScanPolicy,
	options: ReferenceScanOptions = {},
): Finding[] {
	void skill;
	void ruleLoader;
	void policy;
	void options;
	throw new NotImplementedError("scanReferencedFiles");
}

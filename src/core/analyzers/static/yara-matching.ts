import { NotImplementedError } from "../../../errors/index.js";
import type { ScanPolicy } from "../../../policy/scan-policy.js";
import type { YaraModeConfig } from "../../../policy/yara-modes.js";
import type { YaraRuleMatch, YaraScanner } from "../../../rules/yara-scanner.js";
import type { Finding } from "../../../types/models.js";
import type { Skill } from "../../../types/skill.js";

export interface YaraMatchingOptions {
	yaraMode: YaraModeConfig;
	disabledRules: Set<string>;
}

export function runYaraMatching(
	skill: Skill,
	scanner: YaraScanner | null,
	policy: ScanPolicy,
	options: YaraMatchingOptions,
): Finding[] {
	void skill;
	void scanner;
	void policy;
	void options;
	throw new NotImplementedError("runYaraMatching");
}

export function createFindingsFromYaraMatch(
	match: YaraRuleMatch,
	policy: ScanPolicy,
	options: YaraMatchingOptions,
): Finding[] {
	void match;
	void policy;
	void options;
	throw new NotImplementedError("createFindingsFromYaraMatch");
}

import { NotImplementedError } from "../../../errors/index.js";
import type { ScanPolicy } from "../../../policy/scan-policy.js";
import type { RuleLoader, RuleMatch, SecurityRule } from "../../../rules/patterns.js";
import type { Finding } from "../../../types/models.js";
import type { Skill } from "../../../types/skill.js";

export function runSignatureMatching(skill: Skill, ruleLoader: RuleLoader, policy: ScanPolicy): Finding[] {
	void skill;
	void ruleLoader;
	void policy;
	throw new NotImplementedError("runSignatureMatching");
}

export function createFindingFromRuleMatch(rule: SecurityRule, match: RuleMatch, analyzer = "static"): Finding {
	void rule;
	void match;
	void analyzer;
	throw new NotImplementedError("createFindingFromRuleMatch");
}

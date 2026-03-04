import type { ScanPolicy } from "../policy/scan-policy.js";
import type { Finding } from "../types/models.js";
import type { Skill } from "../types/skill.js";

export const BYTECODE_RULE_IDS = ["BYTECODE_NO_SOURCE", "BYTECODE_SOURCE_MISMATCH"] as const;

export function checkBytecode(_skill: Skill, _policy: ScanPolicy): Finding[] {
	throw new Error("Not implemented");
}

import { NotImplementedError } from "../errors/index.js";
import type { ScanPolicy } from "../policy/scan-policy.js";
import type { Finding } from "../types/models.js";
import type { Skill } from "../types/skill.js";

export function checkFileInventory(skill: Skill, policy: ScanPolicy): Finding[] {
	void skill;
	void policy;
	throw new NotImplementedError("checkFileInventory");
}

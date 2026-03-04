import type { ScanPolicy } from "../policy/scan-policy.js";
import type { Finding } from "../types/models.js";
import type { Skill } from "../types/skill.js";

export function checkAssets(_skill: Skill, _policy: ScanPolicy): Finding[] {
	throw new Error("Not implemented");
}

export const checkAssetFiles = checkAssets;

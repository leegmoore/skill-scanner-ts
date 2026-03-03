import { NotImplementedError } from "../errors/index.js";
import type { ScanPolicy } from "../policy/scan-policy.js";
import type { Finding } from "../types/models.js";
import type { SkillManifest } from "../types/skill.js";

export function checkManifest(manifest: SkillManifest, policy: ScanPolicy): Finding[] {
	void manifest;
	void policy;
	throw new NotImplementedError("checkManifest");
}

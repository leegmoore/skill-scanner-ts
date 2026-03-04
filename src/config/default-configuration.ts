import type { SkillScannerConfiguration } from "./configuration-schema.js";

export const SKILL_SCANNER_ENV_PREFIX = "SKILL_SCANNER_";

export function getDefaultConfiguration(): SkillScannerConfiguration {
	return {
		policy: "balanced",
		format: "human",
		useLlm: false,
		useBehavioral: false,
		useTrigger: false,
		useVirustotal: false,
		recursive: false,
		checkOverlap: false,
		lenient: false,
		verbose: false,
	};
}

export function readEnvironmentConfiguration(env: NodeJS.ProcessEnv = process.env): Partial<SkillScannerConfiguration> {
	void env;
	throw new Error("Not implemented");
}

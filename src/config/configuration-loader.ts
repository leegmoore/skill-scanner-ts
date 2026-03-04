import type { SkillScannerConfiguration } from "./configuration-schema.js";

export interface CliConfigurationOverrides extends Partial<SkillScannerConfiguration> {}

export async function loadConfiguration(
	_cliConfig: CliConfigurationOverrides = {},
): Promise<SkillScannerConfiguration> {
	throw new Error("Not implemented");
}

export function loadConfigurationSync(_cliConfig: CliConfigurationOverrides = {}): SkillScannerConfiguration {
	throw new Error("Not implemented");
}

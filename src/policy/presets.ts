import { NotImplementedError } from "../errors/index.js";
import type { PolicyPresetName } from "../types/config.js";
import type { ScanPolicy } from "./scan-policy.js";

export function loadPresetPolicy(_preset: PolicyPresetName): ScanPolicy {
	throw new NotImplementedError("loadPresetPolicy");
}

export function listPresetPolicies(): PolicyPresetName[] {
	throw new NotImplementedError("listPresetPolicies");
}

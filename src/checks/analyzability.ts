import type { AnalyzabilityReport } from "../core/analyzability.js";
import type { ScanPolicy } from "../policy/scan-policy.js";
import type { Finding } from "../types/models.js";

export function checkAnalyzability(_report: AnalyzabilityReport, _policy: ScanPolicy): Finding[] {
	throw new Error("Not implemented");
}

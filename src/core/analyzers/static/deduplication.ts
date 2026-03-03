import { NotImplementedError } from "../../../errors/index.js";
import type { ScanPolicy } from "../../../policy/scan-policy.js";
import type { Finding } from "../../../types/models.js";

export function dedupeFindings(findings: Finding[], policy: ScanPolicy): Finding[] {
	void findings;
	void policy;
	throw new NotImplementedError("dedupeFindings");
}

export function applySeverityOverrides(findings: Finding[], policy: ScanPolicy): Finding[] {
	void findings;
	void policy;
	throw new NotImplementedError("applySeverityOverrides");
}

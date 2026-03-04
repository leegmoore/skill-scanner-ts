import { generateFindingId } from "../../../checks/helpers.js";
import type { ScanPolicy } from "../../../policy/scan-policy.js";
import type { YaraModeConfig } from "../../../policy/yara-modes.js";
import type { YaraRuleMatch, YaraScanner } from "../../../rules/yara-scanner.js";
import type { Finding } from "../../../types/models.js";
import { Finding as FindingModel } from "../../../types/models.js";
import type { Skill } from "../../../types/skill.js";

export interface YaraMatchingOptions {
	yaraMode: YaraModeConfig;
	disabledRules: Set<string>;
}

export function runYaraMatching(
	skill: Skill,
	scanner: YaraScanner | null,
	policy: ScanPolicy,
	options: YaraMatchingOptions,
): Finding[] {
	void policy;

	if (scanner === null) {
		return [];
	}

	const findings: Finding[] = [];
	for (const file of skill.files) {
		let matches: YaraRuleMatch[] = [];
		if (file.fileType === "binary") {
			matches = scanner.scanFile(file.path, file.relativePath);
		} else {
			const content = file.readContent();
			if (content.length === 0) {
				continue;
			}
			matches = scanner.scanContent(content, file.relativePath);
		}

		for (const match of matches) {
			findings.push(...createFindingsFromYaraMatch(match, policy, options));
		}
	}

	return findings;
}

export function createFindingsFromYaraMatch(
	match: YaraRuleMatch,
	policy: ScanPolicy,
	options: YaraMatchingOptions,
): Finding[] {
	void policy;

	const ruleId = `YARA_${match.ruleName}`;
	if (
		!options.yaraMode.isRuleEnabled(ruleId) ||
		options.disabledRules.has(ruleId) ||
		options.disabledRules.has(match.ruleName)
	) {
		return [];
	}

	const threatTypeRaw = String(match.meta.meta.threat_type ?? "SECURITY THREAT").toUpperCase();
	let category: Finding["category"] = "policy_violation";
	if (threatTypeRaw.includes("PROMPT INJECTION")) {
		category = "prompt_injection";
	} else if (threatTypeRaw.includes("COMMAND INJECTION") || threatTypeRaw.includes("INJECTION ATTACK")) {
		category = "command_injection";
	} else if (threatTypeRaw.includes("CREDENTIAL")) {
		category = "hardcoded_secrets";
	} else if (threatTypeRaw.includes("DATA EXFILTRATION")) {
		category = "data_exfiltration";
	} else if (threatTypeRaw.includes("OBFUSCATION") || threatTypeRaw.includes("UNICODE STEGANOGRAPHY")) {
		category = "obfuscation";
	} else if (threatTypeRaw.includes("AUTONOMY ABUSE")) {
		category = "autonomy_abuse";
	} else if (threatTypeRaw.includes("TOOL CHAINING ABUSE")) {
		category = "tool_chaining_abuse";
	}

	const findings: Finding[] = [];
	for (const stringMatch of match.strings) {
		if (stringMatch.identifier.startsWith("$documentation") || stringMatch.identifier.startsWith("$safe")) {
			continue;
		}

		findings.push(
			new FindingModel({
				id: generateFindingId(ruleId, `${match.filePath ?? "unknown"}:${stringMatch.lineNumber}`),
				ruleId,
				category,
				severity: threatTypeRaw.includes("INJECTION") || threatTypeRaw.includes("CREDENTIAL") ? "CRITICAL" : "HIGH",
				title: `${String(match.meta.meta.threat_type ?? "Security threat")} detected by YARA`,
				description: `${String(match.meta.meta.description ?? `YARA rule ${match.ruleName} matched`)}: ${stringMatch.matchedData.slice(0, 100)}`,
				filePath: match.filePath,
				lineNumber: stringMatch.lineNumber,
				snippet: stringMatch.lineContent,
				remediation: `Review and remove ${String(match.meta.meta.threat_type ?? "security threat").toLowerCase()} pattern`,
				analyzer: "static",
				metadata: {
					yara_rule: match.ruleName,
					yara_namespace: match.namespace,
					matched_string: stringMatch.identifier,
					threat_type: match.meta.meta.threat_type,
				},
			}),
		);
	}

	return findings;
}

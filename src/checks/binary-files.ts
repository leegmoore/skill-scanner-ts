import { extname } from "pathe";
import { generateFindingId } from "./helpers.js";
import type { ScanPolicy } from "../policy/scan-policy.js";
import type { Finding } from "../types/models.js";
import { Finding as FindingModel } from "../types/models.js";
import type { Skill } from "../types/skill.js";

export function checkBinaryFiles(skill: Skill, policy: ScanPolicy): Finding[] {
	const findings: Finding[] = [];
	const inertExtensions = policy.fileClassification.inertExtensions;
	const structuredExtensions = policy.fileClassification.structuredExtensions;
	const archiveExtensions = policy.fileClassification.archiveExtensions;

	for (const skillFile of skill.files) {
		let extension = extname(skillFile.relativePath).toLowerCase();
		if (skillFile.relativePath.toLowerCase().endsWith(".tar.gz")) {
			extension = ".tar.gz";
		}

		if (skillFile.fileType !== "binary") {
			continue;
		}

		if (inertExtensions.has(extension) || structuredExtensions.has(extension)) {
			continue;
		}

		if (archiveExtensions.has(extension)) {
			findings.push(
				new FindingModel({
					id: generateFindingId("ARCHIVE_FILE_DETECTED", skillFile.relativePath),
					ruleId: "ARCHIVE_FILE_DETECTED",
					category: "policy_violation",
					severity: "MEDIUM",
					title: "Archive file detected in skill package",
					description: `Archive file found: ${skillFile.relativePath}. Archives can contain hidden executables, scripts, or other malicious content that is not visible without extraction.`,
					filePath: skillFile.relativePath,
					remediation: "Extract archive contents and include files directly, or document the archive's purpose.",
					analyzer: "static",
				}),
			);
			continue;
		}

		findings.push(
			new FindingModel({
				id: generateFindingId("BINARY_FILE_DETECTED", skillFile.relativePath),
				ruleId: "BINARY_FILE_DETECTED",
				category: "policy_violation",
				severity: "INFO",
				title: "Binary file detected in skill package",
				description: `Binary file found: ${skillFile.relativePath}. Binary files cannot be inspected by static analysis. Consider using Python or Bash scripts for transparency.`,
				filePath: skillFile.relativePath,
				remediation: "Review binary file necessity. Replace with auditable scripts if possible.",
				analyzer: "static",
			}),
		);
	}

	return findings;
}

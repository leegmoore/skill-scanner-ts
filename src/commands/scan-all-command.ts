import { defineCommand } from "citty";

export const scanAllCommand = defineCommand({
	meta: {
		name: "scan-all",
		description: "Scan all skills in a directory",
	},

	args: {
		dir: {
			type: "positional",
			description: "Path to directory containing skills",
			required: true,
		},
		json: {
			type: "boolean",
			description: "Output JSON report",
		},
		sarif: {
			type: "boolean",
			description: "Output SARIF report",
		},
		markdown: {
			type: "boolean",
			description: "Output Markdown report",
		},
		"fail-on": {
			type: "string",
			description: "Fail on findings at or above severity (critical/high/medium/low/info)",
		},
		policy: {
			type: "string",
			description: "Policy preset (strict/balanced/permissive)",
		},
		"policy-file": {
			type: "string",
			description: "Path to custom policy YAML file",
		},
		"custom-rules": {
			type: "string",
			description: "Path to custom rules directory",
		},
		recursive: {
			type: "boolean",
			alias: "r",
			description: "Recursively discover skills",
		},
		"check-overlap": {
			type: "boolean",
			description: "Check for cross-skill overlap findings",
		},
		"use-llm": {
			type: "boolean",
			description: "Enable LLM analyzer",
		},
		"use-behavioral": {
			type: "boolean",
			description: "Enable behavioral analyzer",
		},
		"use-trigger": {
			type: "boolean",
			description: "Enable trigger analyzer",
		},
		"use-virustotal": {
			type: "boolean",
			description: "Enable VirusTotal analyzer",
		},
		"llm-provider": {
			type: "string",
			description: "LLM provider (openai/anthropic/ollama)",
		},
		"llm-api-key": {
			type: "string",
			description: "LLM API key",
		},
		"llm-model": {
			type: "string",
			description: "LLM model",
		},
		"virustotal-api-key": {
			type: "string",
			description: "VirusTotal API key",
		},
		lenient: {
			type: "boolean",
			description: "Enable lenient SKILL.md parsing",
		},
		verbose: {
			type: "boolean",
			alias: "v",
			description: "Enable verbose output",
		},
	},

	async run() {
		throw new Error("Not implemented");
	},
});

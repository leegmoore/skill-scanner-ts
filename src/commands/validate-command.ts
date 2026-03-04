import { defineCommand } from "citty";

export const validateCommand = defineCommand({
	meta: {
		name: "validate",
		description: "Validate skill structure only",
	},

	args: {
		path: {
			type: "positional",
			description: "Path to skill directory",
			required: true,
		},
		json: {
			type: "boolean",
			description: "Output JSON report",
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

import { defineCommand } from "citty";
import { scanAllCommand } from "./scan-all-command.js";
import { scanCommand } from "./scan-command.js";
import { validateCommand } from "./validate-command.js";

const VERSION = "0.1.0";

export function showHelp(): void {
	console.log(`skill-scanner-ts v${VERSION} - Security scanner for AI agent skill packages

USAGE
  skill-scanner-ts <command> [options]

COMMANDS
  scan <path>       Scan a single skill
  scan-all <dir>    Scan all skills in a directory
  validate <path>   Validate skill structure only

GLOBAL OPTIONS
  --help, -h        Show help
  --quickstart      Show short quickstart
  --version         Show version

Run "skill-scanner-ts <command> --help" for command-specific options.`);
}

export const mainCommand = defineCommand({
	meta: {
		name: "skill-scanner-ts",
		version: VERSION,
		description: "Security scanner for AI agent skill packages",
	},

	args: {
		help: {
			type: "boolean",
			alias: "h",
			description: "Show help",
		},
		quickstart: {
			type: "boolean",
			description: "Show quickstart guide",
		},
		version: {
			type: "boolean",
			description: "Show version",
		},
	},

	subCommands: {
		scan: scanCommand,
		"scan-all": scanAllCommand,
		validate: validateCommand,
	},

	async run({ args }) {
		if (args.version) {
			console.log(`skill-scanner-ts v${VERSION}`);
			process.exit(0);
		}

		if (args.help) {
			showHelp();
			process.exit(0);
		}

		if (args.quickstart) {
			console.log(`skill-scanner-ts quickstart

1) Scan one skill:
   skill-scanner-ts scan ./my-skill
2) Gate CI by severity:
   skill-scanner-ts scan ./my-skill --fail-on high
3) Export machine output:
   skill-scanner-ts scan ./my-skill --json`);
			process.exit(0);
		}

		showHelp();
		process.exit(0);
	},
});

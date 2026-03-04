import type { ScanPolicy } from "../policy/scan-policy.js";

export enum CommandRisk {
	SAFE = "safe",
	CAUTION = "caution",
	RISKY = "risky",
	DANGEROUS = "dangerous",
}

export interface CommandVerdict {
	risk: CommandRisk;
	reason: string;
	shouldSuppressYara: boolean;
}

export interface CommandContext {
	rawCommand: string;
	baseCommand: string;
	arguments: string[];
	hasPipeline: boolean;
	hasRedirect: boolean;
	hasSubshell: boolean;
	hasBackground: boolean;
	chainedCommands: string[];
	pipeTargets: string[];
}

export function parseCommand(_raw: string): CommandContext {
	throw new Error("Not implemented");
}

export function parse_command(raw: string): CommandContext {
	return parseCommand(raw);
}

export function evaluateCommand(_rawCommand: string, _policy: ScanPolicy | null = null): CommandVerdict {
	throw new Error("Not implemented");
}

export function evaluate_command(rawCommand: string, policy: ScanPolicy | null = null): CommandVerdict {
	return evaluateCommand(rawCommand, policy);
}

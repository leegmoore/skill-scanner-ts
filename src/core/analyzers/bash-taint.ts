export enum BashTaintType {
	CREDENTIAL = "CREDENTIAL",
	SENSITIVE_FILE = "SENSITIVE_FILE",
	ENV_VAR = "ENV_VAR",
	NETWORK_INPUT = "NETWORK_INPUT",
	USER_INPUT = "USER_INPUT",
	COMMAND_OUTPUT = "COMMAND_OUTPUT",
}

export interface TaintedVariable {
	name: string;
	taints: Set<BashTaintType>;
	sourceLine: number;
	sourceSnippet: string;
}

export interface BashTaintFlow {
	sourceVar: string;
	sourceLine: number;
	sourceSnippet: string;
	sinkCommand: string;
	sinkLine: number;
	sinkSnippet: string;
	taints: Set<BashTaintType>;
	severity: "CRITICAL" | "HIGH" | "MEDIUM";
}

export function analyzeBashScript(_content: string, _filePath: string): BashTaintFlow[] {
	throw new Error("Not implemented");
}

export function analyze_bash_script(content: string, filePath: string): BashTaintFlow[] {
	return analyzeBashScript(content, filePath);
}

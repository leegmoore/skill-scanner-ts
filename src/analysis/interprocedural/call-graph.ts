import type { FunctionContext } from "../ir.js";

export interface ParameterFlowAcrossFiles {
	reachableFunctions: string[];
	paramInfluencedFunctions: string[];
	crossFileFlows: Array<Record<string, string>>;
	totalFilesInvolved: number;
}

export class CallGraph {
	public functions: Map<string, FunctionContext | unknown>;
	public calls: Array<[string, string]>;
	public entryPoints: Set<string>;

	constructor() {
		this.functions = new Map();
		this.calls = [];
		this.entryPoints = new Set();
	}

	public addFunction(_name: string, _node: unknown, _filePath: string, _isEntryPoint = false): void {
		throw new Error("Not implemented");
	}

	public addCall(_caller: string, _callee: string): void {
		throw new Error("Not implemented");
	}

	public getCallees(_funcName: string): string[] {
		throw new Error("Not implemented");
	}

	public getEntryPoints(): Set<string> {
		throw new Error("Not implemented");
	}
}

export class CallGraphAnalyzer {
	public readonly callGraph: CallGraph;

	public readonly files: Map<string, string>;
	public readonly importMap: Map<string, string[]>;

	constructor() {
		this.callGraph = new CallGraph();
		this.files = new Map();
		this.importMap = new Map();
	}

	public async addFile(_filePath: string, _sourceCode: string): Promise<void> {
		throw new Error("Not implemented");
	}

	protected extractFunctions(_filePath: string, _sourceCode: string): void {
		throw new Error("Not implemented");
	}

	protected isEntryPoint(_functionName: string, _decorators: string[] = []): boolean {
		throw new Error("Not implemented");
	}

	protected extractImports(_filePath: string, _sourceCode: string): void {
		throw new Error("Not implemented");
	}

	protected resolveImport(_fromFile: string, _moduleName: string): string | null {
		throw new Error("Not implemented");
	}

	public buildCallGraph(): CallGraph {
		throw new Error("Not implemented");
	}

	protected extractCalls(_filePath: string, _sourceCode: string): void {
		throw new Error("Not implemented");
	}

	protected extractCallsFromFunction(_filePath: string, _sourceCode: string, _callerName: string): void {
		throw new Error("Not implemented");
	}

	protected getCallName(_rawCall: string): string {
		throw new Error("Not implemented");
	}

	protected resolveCallTarget(_filePath: string, _callName: string): string | null {
		throw new Error("Not implemented");
	}

	public getReachableFunctions(_startFunc: string): string[] {
		throw new Error("Not implemented");
	}

	public analyzeParameterFlowAcrossFiles(_entryPoint: string, _paramNames: string[]): ParameterFlowAcrossFiles {
		throw new Error("Not implemented");
	}

	public getAllFiles(): string[] {
		throw new Error("Not implemented");
	}
}

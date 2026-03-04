import { CFGNode, DataFlowAnalyzer } from "../cfg/builder.js";
import { PythonParser } from "../parser/python-parser.js";
import { ShapeEnvironment, Taint } from "../taint/tracker.js";
import type { FlowOperation } from "../ir.js";

export interface FlowPathOptions {
	parameterName: string;
	operations?: FlowOperation[];
	reachesCalls?: string[];
	reachesAssignments?: string[];
	reachesReturns?: boolean;
	reachesExternal?: boolean;
}

export class FlowPath {
	public readonly parameterName: string;
	public operations: FlowOperation[];
	public reachesCalls: string[];
	public reachesAssignments: string[];
	public reachesReturns: boolean;
	public reachesExternal: boolean;

	constructor(options: FlowPathOptions) {
		this.parameterName = options.parameterName;
		this.operations = options.operations ?? [];
		this.reachesCalls = options.reachesCalls ?? [];
		this.reachesAssignments = options.reachesAssignments ?? [];
		this.reachesReturns = options.reachesReturns ?? false;
		this.reachesExternal = options.reachesExternal ?? false;
	}

	public copy(): FlowPath {
		throw new Error("Not implemented");
	}
}

export interface ForwardFlowFactOptions {
	shapeEnv?: ShapeEnvironment;
	parameterFlows?: Record<string, FlowPath>;
}

export class ForwardFlowFact {
	public shapeEnv: ShapeEnvironment;
	public parameterFlows: Record<string, FlowPath>;

	constructor(options: ForwardFlowFactOptions = {}) {
		this.shapeEnv = options.shapeEnv ?? new ShapeEnvironment();
		this.parameterFlows = options.parameterFlows ?? {};
	}

	public copy(): ForwardFlowFact {
		throw new Error("Not implemented");
	}

	public equals(_other: unknown): boolean {
		throw new Error("Not implemented");
	}
}

export class ForwardDataflowAnalysis extends DataFlowAnalyzer<ForwardFlowFact> {
	public readonly parameterNames: string[];
	public readonly detectSources: boolean;
	public allFlows: FlowPath[];
	public scriptSources: string[];

	constructor(parser: PythonParser, parameterNames: string[] = [], detectSources = true) {
		super(parser);
		this.parameterNames = parameterNames;
		this.detectSources = detectSources;
		this.allFlows = [];
		this.scriptSources = [];
	}

	public analyzeForwardFlows(): FlowPath[] {
		throw new Error("Not implemented");
	}

	protected detectScriptSources(): void {
		throw new Error("Not implemented");
	}

	protected getSourceType(_sourceName: string): string {
		throw new Error("Not implemented");
	}

	protected getAttributeName(_node: unknown): string {
		throw new Error("Not implemented");
	}

	public override transfer(_node: CFGNode, _inFact: ForwardFlowFact): ForwardFlowFact {
		throw new Error("Not implemented");
	}

	protected transferPython(_node: unknown, _fact: ForwardFlowFact): void {
		throw new Error("Not implemented");
	}

	protected evalExprTaint(_expr: unknown, _fact: ForwardFlowFact): Taint {
		throw new Error("Not implemented");
	}

	protected exprUsesVar(_expr: unknown, _varName: string, _fact: ForwardFlowFact): boolean {
		throw new Error("Not implemented");
	}

	protected getCallName(_node: unknown): string {
		throw new Error("Not implemented");
	}

	protected unparseSafe(_node: unknown): string {
		throw new Error("Not implemented");
	}

	protected isExternalOperation(_callName: string): boolean {
		throw new Error("Not implemented");
	}

	protected checkSourceCall(_callNode: unknown): [string, string] | null {
		throw new Error("Not implemented");
	}

	protected isSourceAssignment(_expr: unknown, _sourceName: string): boolean {
		throw new Error("Not implemented");
	}

	protected collectFlows(): void {
		throw new Error("Not implemented");
	}

	public override merge(_facts: ForwardFlowFact[]): ForwardFlowFact {
		throw new Error("Not implemented");
	}
}

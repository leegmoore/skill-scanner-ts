import { PythonParser } from "../parser/python-parser.js";

export class CFGNode {
	public readonly id: number;
	public readonly astNode: unknown;
	public readonly label: string;
	public readonly predecessors: CFGNode[];
	public readonly successors: CFGNode[];

	constructor(nodeId: number, astNode: unknown, label = "") {
		this.id = nodeId;
		this.astNode = astNode;
		this.label = label;
		this.predecessors = [];
		this.successors = [];
	}

	public toString(): string {
		throw new Error("Not implemented");
	}
}

export class ControlFlowGraph {
	public nodes: CFGNode[];
	public entry: CFGNode | null;
	public exit: CFGNode | null;

	public nodeCounter: number;

	constructor() {
		this.nodes = [];
		this.entry = null;
		this.exit = null;
		this.nodeCounter = 0;
	}

	public createNode(_astNode: unknown, _label = ""): CFGNode {
		throw new Error("Not implemented");
	}

	public addEdge(_fromNode: CFGNode, _toNode: CFGNode): void {
		throw new Error("Not implemented");
	}

	public getSuccessors(_node: CFGNode): CFGNode[] {
		throw new Error("Not implemented");
	}

	public getPredecessors(_node: CFGNode): CFGNode[] {
		throw new Error("Not implemented");
	}
}

export abstract class DataFlowAnalyzer<T> {
	public readonly parser: PythonParser;
	public cfg: ControlFlowGraph | null;
	public inFacts: Map<number, T>;
	public outFacts: Map<number, T>;

	constructor(parser: PythonParser) {
		this.parser = parser;
		this.cfg = null;
		this.inFacts = new Map();
		this.outFacts = new Map();
	}

	public buildCfg(): ControlFlowGraph {
		throw new Error("Not implemented");
	}

	protected buildPythonCfg(_node: unknown, _cfg: ControlFlowGraph): CFGNode {
		throw new Error("Not implemented");
	}

	public analyze(_initialFact: T, _forward = true, _maxIterationMultiplier = 1000): void {
		throw new Error("Not implemented");
	}

	public transfer(_node: CFGNode, _inFact: T): T {
		throw new Error("Not implemented");
	}

	public merge(_facts: T[]): T {
		throw new Error("Not implemented");
	}

	public getReachingDefinitions(_node: CFGNode): T | undefined {
		throw new Error("Not implemented");
	}
}

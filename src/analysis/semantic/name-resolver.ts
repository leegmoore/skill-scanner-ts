export class Scope {
	public readonly parent: Scope | null;
	public readonly symbols: Map<string, unknown>;
	public readonly children: Scope[];

	constructor(parent: Scope | null = null) {
		this.parent = parent;
		this.symbols = new Map<string, unknown>();
		this.children = [];
	}

	public define(name: string, node: unknown): void {
		this.symbols.set(name, node);
	}

	public lookup(name: string): unknown | null {
		if (this.symbols.has(name)) {
			return this.symbols.get(name) ?? null;
		}

		if (this.parent !== null) {
			return this.parent.lookup(name);
		}

		return null;
	}
}

export class NameResolver {
	public astRoot: unknown;
	public readonly globalScope: Scope;
	public currentScope: Scope;
	public readonly nameToDefinition: Map<unknown, unknown>;

	constructor(astRoot: unknown) {
		this.astRoot = astRoot;
		this.globalScope = new Scope();
		this.currentScope = this.globalScope;
		this.nameToDefinition = new Map<unknown, unknown>();
	}

	public resolve(astRoot?: unknown): void {
		if (astRoot !== undefined) {
			this.astRoot = astRoot;
		}
		throw new Error("Not implemented");
	}

	public getDefinition(node: unknown): unknown | null {
		void node;
		throw new Error("Not implemented");
	}
}

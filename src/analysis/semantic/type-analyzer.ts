export enum TypeKind {
	UNKNOWN = "unknown",
	INT = "int",
	FLOAT = "float",
	STR = "str",
	BOOL = "bool",
	LIST = "list",
	DICT = "dict",
	TUPLE = "tuple",
	SET = "set",
	NONE = "none",
	FUNCTION = "function",
	CLASS = "class",
	ANY = "any",
}

export class Type {
	public readonly kind: TypeKind;
	public readonly params: Type[];

	constructor(kind: TypeKind, params: Type[] = []) {
		this.kind = kind;
		this.params = params;
	}

	public toString(): string {
		if (this.params.length === 0) {
			return this.kind;
		}

		return `${this.kind}[${this.params.map((param) => param.toString()).join(", ")}]`;
	}

	public equals(other: unknown): boolean {
		if (!(other instanceof Type)) {
			return false;
		}

		if (this.kind !== other.kind || this.params.length !== other.params.length) {
			return false;
		}

		return this.params.every((param, index) => param.equals(other.params[index]));
	}
}

export class TypeAnalyzer {
	public astRoot: unknown;
	public readonly nodeTypes: Map<unknown, Type>;
	public readonly varTypes: Map<string, Type>;

	constructor(astRoot: unknown) {
		this.astRoot = astRoot;
		this.nodeTypes = new Map<unknown, Type>();
		this.varTypes = new Map<string, Type>();
	}

	public analyze(astRoot?: unknown): void {
		if (astRoot !== undefined) {
			this.astRoot = astRoot;
		}
		throw new Error("Not implemented");
	}

	public getType(varName: string): Type {
		void varName;
		throw new Error("Not implemented");
	}
}

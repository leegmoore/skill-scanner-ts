export enum TaintStatus {
	TAINTED = "tainted",
	UNTAINTED = "untainted",
	UNKNOWN = "unknown",
}

export interface TaintOptions {
	status?: TaintStatus;
	labels?: Iterable<string>;
}

export class Taint {
	public status: TaintStatus;
	public labels: Set<string>;

	constructor(options: TaintOptions = {}) {
		this.status = options.status ?? TaintStatus.UNTAINTED;
		this.labels = new Set(options.labels ?? []);
	}

	public isTainted(): boolean {
		throw new Error("Not implemented");
	}

	public addLabel(_label: string): void {
		throw new Error("Not implemented");
	}

	public hasLabel(_label: string): boolean {
		throw new Error("Not implemented");
	}

	public merge(_other: Taint): Taint {
		throw new Error("Not implemented");
	}

	public copy(): Taint {
		throw new Error("Not implemented");
	}
}

export class ShapeEnvironment {
	public readonly shapes: Map<string, TaintShape>;

	constructor() {
		this.shapes = new Map();
	}

	public get(_varName: string): TaintShape {
		throw new Error("Not implemented");
	}

	public setTaint(_varName: string, _taint: Taint): void {
		throw new Error("Not implemented");
	}

	public getTaint(_varName: string): Taint {
		throw new Error("Not implemented");
	}

	public copy(): ShapeEnvironment {
		throw new Error("Not implemented");
	}

	public merge(_other: ShapeEnvironment): ShapeEnvironment {
		throw new Error("Not implemented");
	}
}

export interface TaintShapeOptions {
	taint?: Taint;
	depth?: number;
}

export class TaintShape {
	public static readonly MAX_DEPTH = 3;

	public scalarTaint: Taint;
	public fields: Map<string, TaintShape>;
	public elementShape: TaintShape | null;
	public isObject: boolean;
	public isArray: boolean;
	public depth: number;
	public collapsed: boolean;

	constructor(options: TaintShapeOptions = {}) {
		this.scalarTaint = options.taint ?? new Taint();
		this.fields = new Map();
		this.elementShape = null;
		this.isObject = false;
		this.isArray = false;
		this.depth = options.depth ?? 0;
		this.collapsed = this.depth >= TaintShape.MAX_DEPTH;
	}

	public getTaint(): Taint {
		throw new Error("Not implemented");
	}

	public setTaint(_taint: Taint): void {
		throw new Error("Not implemented");
	}

	public getField(_field: string): Taint {
		throw new Error("Not implemented");
	}

	public setField(_field: string, _taint: Taint): void {
		throw new Error("Not implemented");
	}

	public getElement(): Taint {
		throw new Error("Not implemented");
	}

	public setElement(_taint: Taint): void {
		throw new Error("Not implemented");
	}

	public copy(): TaintShape {
		throw new Error("Not implemented");
	}
}

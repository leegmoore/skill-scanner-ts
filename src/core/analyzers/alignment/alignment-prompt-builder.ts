import type { SkillFunctionContext } from "../../../analysis/context-extractor.js";

export interface AlignmentPromptBuilderOptions {
	maxOperations?: number;
	maxCalls?: number;
	maxAssignments?: number;
	maxCrossFileCalls?: number;
	maxReachableFiles?: number;
	maxConstants?: number;
	maxStringLiterals?: number;
	maxReachesCalls?: number;
}

export class AlignmentPromptBuilder {
	public maxOperationsPerParam: number;
	public maxFunctionCalls: number;
	public maxAssignments: number;
	public maxCrossFileCalls: number;
	public maxReachableFiles: number;
	public maxConstants: number;
	public maxStringLiterals: number;
	public maxReachesCalls: number;
	public template: string;

	public constructor(options: AlignmentPromptBuilderOptions = {}) {
		this.maxOperationsPerParam = options.maxOperations ?? 10;
		this.maxFunctionCalls = options.maxCalls ?? 20;
		this.maxAssignments = options.maxAssignments ?? 15;
		this.maxCrossFileCalls = options.maxCrossFileCalls ?? 10;
		this.maxReachableFiles = options.maxReachableFiles ?? 5;
		this.maxConstants = options.maxConstants ?? 10;
		this.maxStringLiterals = options.maxStringLiterals ?? 15;
		this.maxReachesCalls = options.maxReachesCalls ?? 10;
		this.template = this._loadTemplate();
	}

	public buildPrompt(_funcContext: SkillFunctionContext, _skillDescription: string | null = null): string {
		void _funcContext;
		void _skillDescription;
		throw new Error("Not implemented");
	}

	public build_prompt(_funcContext: SkillFunctionContext, _skillDescription: string | null = null): string {
		return this.buildPrompt(_funcContext, _skillDescription);
	}

	public _loadTemplate(): string {
		throw new Error("Not implemented");
	}

	public _load_template(): string {
		return this._loadTemplate();
	}

	public _getEmbeddedPrompt(): string {
		throw new Error("Not implemented");
	}

	public _get_embedded_prompt(): string {
		return this._getEmbeddedPrompt();
	}
}

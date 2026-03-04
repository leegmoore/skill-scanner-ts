import type { Skill, SkillManifest } from "../../../types/skill.js";

export interface PromptBudgetSkip {
	path: string;
	size: number;
	reason: string;
	thresholdName: string;
}

export interface BuildThreatAnalysisPromptOptions {
	enrichmentContext?: string | null;
}

export class PromptBuilder {
	public protectionRules: string;
	public threatAnalysisPrompt: string;

	constructor() {
		this.protectionRules = "";
		this.threatAnalysisPrompt = "";
	}

	public buildThreatAnalysisPrompt(
		_skillName: string,
		_description: string,
		_manifestDetails: string,
		_instructionBody: string,
		_codeFiles: string,
		_referencedFiles: string,
		_options: BuildThreatAnalysisPromptOptions = {},
	): [string, boolean] {
		throw new Error("Not implemented");
	}

	public formatManifest(_manifest: SkillManifest): string {
		throw new Error("Not implemented");
	}

	public formatCodeFiles(
		_skill: Skill,
		_maxFileChars = 15_000,
		_maxTotalChars = 100_000,
	): [string, PromptBudgetSkip[]] {
		throw new Error("Not implemented");
	}

	public formatReferencedFiles(
		_skill: Skill,
		_maxFileChars = 10_000,
		_remainingBudget = 100_000,
	): [string, PromptBudgetSkip[]] {
		throw new Error("Not implemented");
	}
}

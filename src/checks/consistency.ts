import type { Finding } from "../types/models.js";
import type { Skill } from "../types/skill.js";

export function skillUsesNetwork(_skill: Skill): boolean {
	throw new Error("Not implemented");
}

export function manifestDeclaresNetwork(_skill: Skill): boolean {
	throw new Error("Not implemented");
}

export function checkDescriptionMismatch(_skill: Skill): boolean {
	throw new Error("Not implemented");
}

export function checkConsistency(_skill: Skill): Finding[] {
	throw new Error("Not implemented");
}

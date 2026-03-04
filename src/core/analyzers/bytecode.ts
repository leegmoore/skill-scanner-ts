import { ScanPolicy } from "../../policy/scan-policy.js";
import type { Finding } from "../../types/models.js";
import type { Skill, SkillFile } from "../../types/skill.js";
import { BaseAnalyzer } from "./base.js";

export interface BytecodeAnalyzerOptions {
	policy?: ScanPolicy;
}

export class BytecodeAnalyzer extends BaseAnalyzer {
	constructor(options: BytecodeAnalyzerOptions = {}) {
		super("bytecode", options.policy ?? ScanPolicy.default());
	}

	public analyze(_skill: Skill): Finding[] {
		throw new Error("Not implemented");
	}

	public _generateFindingId(_ruleId: string, _context: string): string {
		throw new Error("Not implemented");
	}

	public _generate_finding_id(_ruleId: string, _context: string): string {
		return this._generateFindingId(_ruleId, _context);
	}

	public _findMatchingSource(
		_pycFile: SkillFile,
		_stem: string,
		_byPath: Record<string, SkillFile>,
		_byStem: Record<string, SkillFile[]>,
	): SkillFile | null {
		throw new Error("Not implemented");
	}

	public _find_matching_source(
		_pycFile: SkillFile,
		_stem: string,
		_byPath: Record<string, SkillFile>,
		_byStem: Record<string, SkillFile[]>,
	): SkillFile | null {
		return this._findMatchingSource(_pycFile, _stem, _byPath, _byStem);
	}

	public _compareBytecodeToSource(_pycFile: SkillFile, _pyFile: SkillFile): Finding[] {
		throw new Error("Not implemented");
	}

	public _compare_bytecode_to_source(_pycFile: SkillFile, _pyFile: SkillFile): Finding[] {
		return this._compareBytecodeToSource(_pycFile, _pyFile);
	}

	public _loadPycAst(_pycPath: string): unknown | null {
		throw new Error("Not implemented");
	}

	public _load_pyc_ast(_pycPath: string): unknown | null {
		return this._loadPycAst(_pycPath);
	}
}

import { NotImplementedError } from "../../errors/index.js";
import { ScanPolicy } from "../../policy/scan-policy.js";
import { YaraModeConfig } from "../../policy/yara-modes.js";
import { RuleLoader } from "../../rules/patterns.js";
import type { YaraScanner } from "../../rules/yara-scanner.js";
import type { Finding } from "../../types/models.js";
import type { Skill } from "../../types/skill.js";
import { BaseAnalyzer } from "./base.js";

const PRESET_TO_YARA_MODE: Record<string, string> = {
	strict: "strict",
	permissive: "permissive",
};

export interface StaticAnalyzerOptions {
	rulesFile?: string;
	useYara?: boolean;
	yaraMode?: YaraModeConfig | string | null;
	customYaraRulesPath?: string | null;
	disabledRules?: Set<string>;
	policy?: ScanPolicy;
}

export class StaticAnalyzer extends BaseAnalyzer {
	public _unreferencedScripts: string[];
	public readonly ruleLoader: RuleLoader;
	public readonly yaraMode: YaraModeConfig;
	public readonly disabledRules: Set<string>;
	public readonly customYaraRulesPath: string | null;
	public readonly useYara: boolean;
	public readonly yaraScanner: YaraScanner | null;

	constructor(options: StaticAnalyzerOptions = {}) {
		super("static_analyzer", options.policy ?? ScanPolicy.default());
		this._unreferencedScripts = [];
		this.ruleLoader = new RuleLoader(options.rulesFile ? { rulesFile: options.rulesFile } : {});
		this.yaraMode = this.resolveYaraMode(options.yaraMode);
		this.disabledRules = new Set([
			...this.yaraMode.disabledRules,
			...this.policy.disabledRules,
			...(options.disabledRules ?? []),
		]);
		this.customYaraRulesPath = options.customYaraRulesPath ?? null;
		this.useYara = options.useYara ?? true;
		this.yaraScanner = null;
	}

	public analyze(skill: Skill): Finding[] {
		void skill;
		throw new NotImplementedError("StaticAnalyzer.analyze");
	}

	public getUnreferencedScripts(): string[] {
		throw new NotImplementedError("StaticAnalyzer.getUnreferencedScripts");
	}

	public get_unreferenced_scripts(): string[] {
		return this.getUnreferencedScripts();
	}

	public _isRuleEnabled(ruleName: string): boolean {
		void ruleName;
		throw new NotImplementedError("StaticAnalyzer._isRuleEnabled");
	}

	public _is_rule_enabled(ruleName: string): boolean {
		return this._isRuleEnabled(ruleName);
	}

	public _scanReferencedFiles(skill: Skill): Finding[] {
		void skill;
		throw new NotImplementedError("StaticAnalyzer._scanReferencedFiles");
	}

	public _scan_referenced_files(skill: Skill): Finding[] {
		return this._scanReferencedFiles(skill);
	}

	private resolveYaraMode(yaraMode: YaraModeConfig | string | null | undefined): YaraModeConfig {
		if (yaraMode instanceof YaraModeConfig) {
			return yaraMode;
		}

		if (typeof yaraMode === "string") {
			return YaraModeConfig.fromModeName(yaraMode);
		}

		const policyPreset = this.policy.presetBase.toLowerCase();
		const defaultModeName = PRESET_TO_YARA_MODE[policyPreset] ?? "balanced";
		return YaraModeConfig.fromModeName(defaultModeName);
	}
}

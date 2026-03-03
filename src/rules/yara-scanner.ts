import { NotImplementedError } from "../errors/index.js";
import { SkillScannerConstants } from "../config/constants.js";

export interface YaraStringMatch {
	identifier: string;
	offset: number;
	matchedData: string;
	lineNumber: number;
	lineContent: string;
}

export interface YaraRuleMetadata {
	ruleName: string;
	namespace: string;
	tags: string[];
	meta: Record<string, unknown>;
}

export interface YaraRuleMatch {
	ruleName: string;
	namespace: string;
	filePath: string | null;
	meta: YaraRuleMetadata;
	strings: YaraStringMatch[];
}

export interface YaraScannerOptions {
	rulesDirectory?: string;
	maxScanFileSize?: number;
}

export class YaraScanner {
	public readonly rulesDirectory: string;
	public readonly maxScanFileSize: number;
	private rules: unknown;

	constructor(options: YaraScannerOptions = {}) {
		this.rulesDirectory = options.rulesDirectory ?? SkillScannerConstants.YARA_RULES_DIR;
		this.maxScanFileSize = options.maxScanFileSize ?? 50 * 1024 * 1024;
		this.rules = null;
	}

	public scanContent(_content: string, _filePath: string | null = null): YaraRuleMatch[] {
		void this.rules;
		throw new NotImplementedError("YaraScanner.scanContent");
	}

	public scanFile(_filePath: string, _displayPath: string | null = null): YaraRuleMatch[] {
		void this.rules;
		throw new NotImplementedError("YaraScanner.scanFile");
	}

	public getLoadedRules(): string[] {
		void this.rules;
		throw new NotImplementedError("YaraScanner.getLoadedRules");
	}

	public _loadRules(): void {
		void this.rules;
		throw new NotImplementedError("YaraScanner._loadRules");
	}

	public _scanFileBinary(_filePath: string, _displayPath: string): YaraRuleMatch[] {
		void this.rules;
		throw new NotImplementedError("YaraScanner._scanFileBinary");
	}
}

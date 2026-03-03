import { NotImplementedError } from "../errors/index.js";
import { SkillScannerConstants } from "../config/constants.js";

export interface RuleDefinitionOptions {
	id: string;
	sourceType: "signature" | "yara" | "python" | (string & {});
	packName: string;
	knobs?: Record<string, unknown>;
	description?: string;
	category?: string;
	defaultSeverity?: string;
	analyzer?: string;
	fileTypes?: string[];
	remediation?: string;
}

export class RuleDefinition {
	public readonly id: string;
	public readonly sourceType: string;
	public readonly packName: string;
	public readonly knobs: Record<string, unknown>;
	public readonly description: string;
	public readonly category: string;
	public readonly defaultSeverity: string;
	public readonly analyzer: string;
	public readonly fileTypes: string[];
	public readonly remediation: string;

	constructor(options: RuleDefinitionOptions) {
		this.id = options.id;
		this.sourceType = options.sourceType;
		this.packName = options.packName;
		this.knobs = { enabled: true, ...(options.knobs ?? {}) };
		this.description = options.description ?? "";
		this.category = options.category ?? "";
		this.defaultSeverity = options.defaultSeverity ?? "";
		this.analyzer = options.analyzer ?? "";
		this.fileTypes = options.fileTypes ?? [];
		this.remediation = options.remediation ?? "";
	}
}

export interface RulePackOptions {
	name: string;
	version: string;
	description: string;
	path: string;
	rules?: Record<string, RuleDefinition>;
	signaturesFile?: string | null;
	signaturesDir?: string | null;
	yaraDirs?: string[];
}

export class RulePack {
	public readonly name: string;
	public readonly version: string;
	public readonly description: string;
	public readonly path: string;
	public readonly rules: Record<string, RuleDefinition>;
	public readonly signaturesFile: string | null;
	public readonly signaturesDir: string | null;
	public readonly yaraDirs: string[];

	constructor(options: RulePackOptions) {
		this.name = options.name;
		this.version = options.version;
		this.description = options.description;
		this.path = options.path;
		this.rules = options.rules ?? {};
		this.signaturesFile = options.signaturesFile ?? null;
		this.signaturesDir = options.signaturesDir ?? null;
		this.yaraDirs = options.yaraDirs ?? [];
	}
}

export class RuleRegistry {
	private readonly rules: Map<string, RuleDefinition>;
	private readonly packs: Map<string, RulePack>;

	constructor() {
		this.rules = new Map();
		this.packs = new Map();
	}

	public registerPack(_pack: RulePack): void {
		void this.rules;
		void this.packs;
		throw new NotImplementedError("RuleRegistry.registerPack");
	}

	public register(_rule: RuleDefinition): void {
		void this.rules;
		throw new NotImplementedError("RuleRegistry.register");
	}

	public get(_ruleId: string): RuleDefinition | null {
		void this.rules;
		throw new NotImplementedError("RuleRegistry.get");
	}

	public allRules(): Record<string, RuleDefinition> {
		void this.rules;
		throw new NotImplementedError("RuleRegistry.allRules");
	}

	public allPacks(): Record<string, RulePack> {
		void this.packs;
		throw new NotImplementedError("RuleRegistry.allPacks");
	}

	public getDefaultKnobs(): Record<string, Record<string, unknown>> {
		void this.rules;
		throw new NotImplementedError("RuleRegistry.getDefaultKnobs");
	}

	public ruleIds(): Set<string> {
		void this.rules;
		throw new NotImplementedError("RuleRegistry.ruleIds");
	}

	public size(): number {
		void this.rules;
		throw new NotImplementedError("RuleRegistry.size");
	}

	public has(_ruleId: string): boolean {
		void this.rules;
		throw new NotImplementedError("RuleRegistry.has");
	}
}

export interface DiscoverPacksOptions {
	builtInDirectory?: string;
	extraDirectories?: string[];
}

export class PackLoader {
	public static readonly BUILT_IN_PACKS_DIR = `${SkillScannerConstants.DATA_DIR}/packs`;

	public loadPack(_path: string): RulePack {
		throw new NotImplementedError("PackLoader.loadPack");
	}

	public discoverPacks(_options: DiscoverPacksOptions = {}): RulePack[] {
		throw new NotImplementedError("PackLoader.discoverPacks");
	}

	public buildRegistry(_options: DiscoverPacksOptions = {}): RuleRegistry {
		throw new NotImplementedError("PackLoader.buildRegistry");
	}
}

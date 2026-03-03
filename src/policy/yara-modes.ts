import { NotImplementedError } from "../errors/index.js";

export const yaraModeValues = ["strict", "balanced", "permissive", "custom"] as const;

export type YaraMode = (typeof yaraModeValues)[number];

export interface UnicodeStegConfigOptions {
	zerowidthThresholdWithDecode?: number;
	zerowidthThresholdAlone?: number;
	detectRtlOverride?: boolean;
	detectLtlOverride?: boolean;
	detectLineSeparators?: boolean;
	detectUnicodeTags?: boolean;
	detectVariationSelectors?: boolean;
}

export class UnicodeStegConfig {
	public zerowidthThresholdWithDecode: number;
	public zerowidthThresholdAlone: number;
	public detectRtlOverride: boolean;
	public detectLtlOverride: boolean;
	public detectLineSeparators: boolean;
	public detectUnicodeTags: boolean;
	public detectVariationSelectors: boolean;

	constructor(options: UnicodeStegConfigOptions = {}) {
		this.zerowidthThresholdWithDecode = options.zerowidthThresholdWithDecode ?? 50;
		this.zerowidthThresholdAlone = options.zerowidthThresholdAlone ?? 200;
		this.detectRtlOverride = options.detectRtlOverride ?? true;
		this.detectLtlOverride = options.detectLtlOverride ?? true;
		this.detectLineSeparators = options.detectLineSeparators ?? true;
		this.detectUnicodeTags = options.detectUnicodeTags ?? true;
		this.detectVariationSelectors = options.detectVariationSelectors ?? true;
	}
}

export interface CredentialHarvestingConfigOptions {
	filterPlaceholderPatterns?: boolean;
	detectAiApiKeys?: boolean;
	detectAwsKeys?: boolean;
	detectSshKeys?: boolean;
	detectEnvExfiltration?: boolean;
}

export class CredentialHarvestingConfig {
	public filterPlaceholderPatterns: boolean;
	public detectAiApiKeys: boolean;
	public detectAwsKeys: boolean;
	public detectSshKeys: boolean;
	public detectEnvExfiltration: boolean;

	constructor(options: CredentialHarvestingConfigOptions = {}) {
		this.filterPlaceholderPatterns = options.filterPlaceholderPatterns ?? true;
		this.detectAiApiKeys = options.detectAiApiKeys ?? true;
		this.detectAwsKeys = options.detectAwsKeys ?? true;
		this.detectSshKeys = options.detectSshKeys ?? true;
		this.detectEnvExfiltration = options.detectEnvExfiltration ?? true;
	}
}

export interface ToolChainingConfigOptions {
	filterApiDocumentation?: boolean;
	filterGenericHttpVerbs?: boolean;
	filterEmailFieldMentions?: boolean;
	detectReadSend?: boolean;
	detectCollectExfil?: boolean;
	detectEnvNetwork?: boolean;
}

export class ToolChainingConfig {
	public filterApiDocumentation: boolean;
	public filterGenericHttpVerbs: boolean;
	public filterEmailFieldMentions: boolean;
	public detectReadSend: boolean;
	public detectCollectExfil: boolean;
	public detectEnvNetwork: boolean;

	constructor(options: ToolChainingConfigOptions = {}) {
		this.filterApiDocumentation = options.filterApiDocumentation ?? true;
		this.filterGenericHttpVerbs = options.filterGenericHttpVerbs ?? true;
		this.filterEmailFieldMentions = options.filterEmailFieldMentions ?? true;
		this.detectReadSend = options.detectReadSend ?? true;
		this.detectCollectExfil = options.detectCollectExfil ?? true;
		this.detectEnvNetwork = options.detectEnvNetwork ?? true;
	}
}

export interface YaraModeConfigOptions {
	mode?: YaraMode;
	description?: string;
	unicodeSteg?: UnicodeStegConfig;
	credentialHarvesting?: CredentialHarvestingConfig;
	toolChaining?: ToolChainingConfig;
	enabledRules?: Set<string>;
	disabledRules?: Set<string>;
}

export class YaraModeConfig {
	public mode: YaraMode;
	public description: string;
	public unicodeSteg: UnicodeStegConfig;
	public credentialHarvesting: CredentialHarvestingConfig;
	public toolChaining: ToolChainingConfig;
	public enabledRules: Set<string>;
	public disabledRules: Set<string>;

	constructor(options: YaraModeConfigOptions = {}) {
		this.mode = options.mode ?? "balanced";
		this.description = options.description ?? "";
		this.unicodeSteg = options.unicodeSteg ?? new UnicodeStegConfig();
		this.credentialHarvesting = options.credentialHarvesting ?? new CredentialHarvestingConfig();
		this.toolChaining = options.toolChaining ?? new ToolChainingConfig();
		this.enabledRules = options.enabledRules ?? new Set();
		this.disabledRules = options.disabledRules ?? new Set();
	}

	public static strict(): YaraModeConfig {
		throw new NotImplementedError("YaraModeConfig.strict");
	}

	public static balanced(): YaraModeConfig {
		throw new NotImplementedError("YaraModeConfig.balanced");
	}

	public static permissive(): YaraModeConfig {
		throw new NotImplementedError("YaraModeConfig.permissive");
	}

	public static custom(_options: Partial<YaraModeConfigOptions> = {}): YaraModeConfig {
		throw new NotImplementedError("YaraModeConfig.custom");
	}

	public static fromModeName(_modeName: string): YaraModeConfig {
		throw new NotImplementedError("YaraModeConfig.fromModeName");
	}

	public isRuleEnabled(_ruleName: string): boolean {
		throw new NotImplementedError("YaraModeConfig.isRuleEnabled");
	}

	public toDict(): Record<string, unknown> {
		throw new NotImplementedError("YaraModeConfig.toDict");
	}
}

export const DEFAULT_YARA_MODE = new YaraModeConfig();

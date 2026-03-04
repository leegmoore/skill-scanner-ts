import type { SkillScannerConfig } from "../../../types/config.js";

export interface ProviderConfigOptions {
	model: string;
	apiKey?: string | null;
	baseUrl?: string | null;
	apiVersion?: string | null;
	awsRegion?: string | null;
	awsProfile?: string | null;
	awsSessionToken?: string | null;
}

export interface LlmRequestParams {
	apiKey?: string;
	baseUrl?: string;
	apiVersion?: string;
	awsRegionName?: string;
	awsProfileName?: string;
	awsSessionToken?: string;
}

export class ProviderConfig {
	public model: string;
	public apiKey: string | null;
	public baseUrl: string | null;
	public apiVersion: string | null;
	public awsRegion: string;
	public awsProfile: string | null;
	public awsSessionToken: string | null;

	public isBedrock: boolean;
	public isGemini: boolean;
	public isAzure: boolean;
	public isVertex: boolean;
	public isOllama: boolean;
	public isOpenrouter: boolean;

	constructor(options: ProviderConfigOptions) {
		this.model = options.model;
		this.apiKey = options.apiKey ?? null;
		this.baseUrl = options.baseUrl ?? null;
		this.apiVersion = options.apiVersion ?? null;
		this.awsRegion = options.awsRegion ?? "us-east-1";
		this.awsProfile = options.awsProfile ?? null;
		this.awsSessionToken = options.awsSessionToken ?? null;

		this.isBedrock = false;
		this.isGemini = false;
		this.isAzure = false;
		this.isVertex = false;
		this.isOllama = false;
		this.isOpenrouter = false;
	}

	public validate(): void {
		throw new Error("Not implemented");
	}

	public getRequestParams(): LlmRequestParams {
		throw new Error("Not implemented");
	}

	public static getModel(_config: SkillScannerConfig): unknown {
		throw new Error("Not implemented");
	}
}

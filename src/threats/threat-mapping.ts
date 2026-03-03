import { NotImplementedError } from "../errors/index.js";

export interface ThreatInfo {
	scannerCategory: string;
	severity: string;
	aitech: string | null;
	aitechName: string;
	aisubtech: string | null;
	aisubtechName: string | null;
	description: string;
}

export interface SimplifiedThreatInfo {
	threatCategory: string;
	threatType: string;
	severity: string;
}

export class ThreatMapping {
	public static LLM_THREATS: Record<string, ThreatInfo> = {};
	public static YARA_THREATS: Record<string, ThreatInfo> = {};
	public static BEHAVIORAL_THREATS: Record<string, ThreatInfo> = {};
	public static AITECH_TO_CATEGORY: Record<string, string> = {};

	public static getThreatMapping(_analyzer: string, _threatName: string): ThreatInfo {
		throw new NotImplementedError("ThreatMapping.getThreatMapping");
	}

	public static getThreatCategoryFromAitech(_aitechCode: string): string {
		throw new NotImplementedError("ThreatMapping.getThreatCategoryFromAitech");
	}

	public static getThreatMappingByAitech(_aitechCode: string): ThreatInfo {
		throw new NotImplementedError("ThreatMapping.getThreatMappingByAitech");
	}

	public static getFrameworkMappingsForThreat(_analyzer: string, _threatName: string): string[] {
		throw new NotImplementedError("ThreatMapping.getFrameworkMappingsForThreat");
	}
}

export let LLM_THREAT_MAPPING: Record<string, SimplifiedThreatInfo> = {};
export let YARA_THREAT_MAPPING: Record<string, SimplifiedThreatInfo> = {};
export let BEHAVIORAL_THREAT_MAPPING: Record<string, SimplifiedThreatInfo> = {};
export let STATIC_THREAT_MAPPING: Record<string, SimplifiedThreatInfo> = {};

export function configureThreatMappings(_path?: string): string {
	throw new NotImplementedError("configureThreatMappings");
}

export function getThreatMappingSource(): string {
	throw new NotImplementedError("getThreatMappingSource");
}

export function getThreatSeverity(_analyzer: string, _threatName: string): string {
	throw new NotImplementedError("getThreatSeverity");
}

export function getThreatCategory(_analyzer: string, _threatName: string): string {
	throw new NotImplementedError("getThreatCategory");
}

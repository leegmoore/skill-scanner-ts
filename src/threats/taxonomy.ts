import { NotImplementedError } from "../errors/index.js";

export type TaxonomyDictionary = Record<string, string>;
export type FrameworkMappingDictionary = Record<string, string[]>;

export let AITECH_TAXONOMY: TaxonomyDictionary = {};
export let AISUBTECH_TAXONOMY: TaxonomyDictionary = {};
export let AITECH_FRAMEWORK_MAPPINGS: FrameworkMappingDictionary = {};
export let AISUBTECH_FRAMEWORK_MAPPINGS: FrameworkMappingDictionary = {};
export let VALID_AITECH_CODES = new Set<string>();
export let VALID_AISUBTECH_CODES = new Set<string>();

export const TAXONOMY_ENV_VAR = "SKILL_SCANNER_TAXONOMY_PATH";

let activeTaxonomySource = "builtin";

export function reloadTaxonomy(_path?: string): string {
	throw new NotImplementedError("reloadTaxonomy");
}

export function getTaxonomySource(): string {
	return activeTaxonomySource;
}

export function isValidAitech(_code: string): boolean {
	throw new NotImplementedError("isValidAitech");
}

export function isValidAisubtech(_code: string): boolean {
	throw new NotImplementedError("isValidAisubtech");
}

export function getAitechName(_code: string): string | null {
	throw new NotImplementedError("getAitechName");
}

export function getAisubtechName(_code: string): string | null {
	throw new NotImplementedError("getAisubtechName");
}

export function getAitechFrameworkMappings(_code: string): string[] {
	throw new NotImplementedError("getAitechFrameworkMappings");
}

export function getAisubtechFrameworkMappings(_code: string): string[] {
	throw new NotImplementedError("getAisubtechFrameworkMappings");
}

export function getFrameworkMappings(_aitechCode?: string | null, _aisubtechCode?: string | null): string[] {
	throw new NotImplementedError("getFrameworkMappings");
}

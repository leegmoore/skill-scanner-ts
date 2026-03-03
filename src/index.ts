/**
 * skill-scanner-ts SDK public exports.
 */

export {
	ConfigurationError,
	NotImplementedError,
	SkillAnalysisError,
	SkillLoadError,
	SkillScannerError,
	SkillValidationError,
} from "./errors/index.js";

export { SkillScannerConstants } from "./config/constants.js";

export {
	getFileType,
	isBinaryFile,
	readFileSafe,
} from "./utils/file-utils.js";

export { SkillLoader, loadSkill } from "./core/loader.js";
export {
	SkillValidator,
	StructuralValidator,
	validateSkill,
	validateSkillOrRaise,
	ValidationErrorCode,
	ValidationResult,
	validationErrorCodeValues,
} from "./core/validator.js";

export {
	AITECH_FRAMEWORK_MAPPINGS,
	AITECH_TAXONOMY,
	AISUBTECH_FRAMEWORK_MAPPINGS,
	AISUBTECH_TAXONOMY,
	getAisubtechFrameworkMappings,
	getAisubtechName,
	getAitechFrameworkMappings,
	getAitechName,
	getFrameworkMappings,
	getTaxonomySource,
	isValidAisubtech,
	isValidAitech,
	reloadTaxonomy,
	TAXONOMY_ENV_VAR,
	VALID_AISUBTECH_CODES,
	VALID_AITECH_CODES,
} from "./threats/taxonomy.js";

export {
	BEHAVIORAL_THREAT_MAPPING,
	configureThreatMappings,
	getThreatCategory,
	getThreatMappingSource,
	getThreatSeverity,
	LLM_THREAT_MAPPING,
	STATIC_THREAT_MAPPING,
	ThreatMapping,
	YARA_THREAT_MAPPING,
} from "./threats/threat-mapping.js";

export {
	Finding,
	findingAnalyzerValues,
	Report,
	ScanResult,
	SeveritySchema,
	severityValues,
	ThreatCategorySchema,
	threatCategoryValues,
	Skill,
	SkillFile,
	SkillManifest,
} from "./types/index.js";

export type {
	AnalyzerFailure,
	FindingAnalyzer,
	FindingOptions,
	PolicyPresetName,
	ReportOptions,
	ScanDirectoryOptions,
	ScanResultOptions,
	ScanSkillOptions,
	Severity,
	SkillContent,
	SkillContentFile,
	SkillFileOptions,
	SkillFileType,
	SkillManifestOptions,
	SkillOptions,
	SkillScannerConfig,
	ThreatCategory,
} from "./types/index.js";

export type { ValidationError } from "./core/validator.js";

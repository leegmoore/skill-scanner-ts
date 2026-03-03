import { dirname, resolve } from "pathe";
import { fileURLToPath } from "node:url";

import { NotImplementedError } from "../errors/index.js";

const currentPath = fileURLToPath(import.meta.url);
const currentDirectory = dirname(currentPath);

export class SkillScannerConstants {
	public static readonly VERSION = "0.0.0-dev";
	public static readonly PROJECT_ROOT = resolve(currentDirectory, "..", "..");
	public static readonly PACKAGE_ROOT = resolve(currentDirectory, "..");
	public static readonly DATA_DIR = resolve(SkillScannerConstants.PACKAGE_ROOT, "data");
	public static readonly PROMPTS_DIR = resolve(SkillScannerConstants.DATA_DIR, "prompts");
	public static readonly YARA_RULES_DIR = resolve(SkillScannerConstants.DATA_DIR, "packs", "core", "yara");
	public static readonly SIGNATURES_DIR = resolve(SkillScannerConstants.DATA_DIR, "packs", "core", "signatures");
	public static readonly DEFAULT_MAX_FILE_SIZE_MB = 10;
	public static readonly DEFAULT_SCAN_TIMEOUT = 300;
	public static readonly DEFAULT_LLM_MODEL = "claude-3-5-sonnet-20241022";
	public static readonly DEFAULT_LLM_MAX_TOKENS = 4000;
	public static readonly DEFAULT_LLM_TEMPERATURE = 0;

	public static getPromptsPath(): string {
		throw new NotImplementedError("SkillScannerConstants.getPromptsPath");
	}

	public static getDataPath(): string {
		throw new NotImplementedError("SkillScannerConstants.getDataPath");
	}

	public static getYaraRulesPath(): string {
		throw new NotImplementedError("SkillScannerConstants.getYaraRulesPath");
	}
}

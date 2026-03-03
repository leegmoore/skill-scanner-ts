import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { isAbsolute } from "node:path";
import matter from "gray-matter";
import { basename, dirname, extname, join, relative, resolve } from "pathe";

import { SkillLoadError } from "../errors/index.js";
import { Skill, SkillFile, SkillManifest } from "../types/skill.js";
import { getFileType } from "../utils/file-utils.js";

export interface LoadSkillOptions {
	lenient?: boolean;
}

export interface SkillLoaderOptions {
	maxFileSizeMb?: number;
	maxFileSizeBytes?: number;
}

const KNOWN_THIRD_PARTY_MODULES = new Set([
	"requests",
	"numpy",
	"pandas",
	"flask",
	"django",
	"fastapi",
	"pydantic",
	"boto3",
	"httpx",
	"aiohttp",
	"celery",
	"sqlalchemy",
	"pytest",
	"click",
	"rich",
	"typer",
	"litellm",
	"openai",
	"anthropic",
]);

const KNOWN_PYTHON_STDLIB_MODULES = new Set([
	"abc",
	"argparse",
	"asyncio",
	"base64",
	"collections",
	"csv",
	"dataclasses",
	"datetime",
	"functools",
	"hashlib",
	"itertools",
	"json",
	"logging",
	"math",
	"os",
	"pathlib",
	"re",
	"shlex",
	"subprocess",
	"sys",
	"time",
	"typing",
	"urllib",
	"uuid",
]);

function isPathWithin(candidatePath: string, rootPath: string): boolean {
	const relativePath = relative(rootPath, candidatePath);
	return relativePath === "" || (!relativePath.startsWith("..") && !isAbsolute(relativePath));
}

/**
 * Loads and parses Agent Skill packages.
 */
export class SkillLoader {
	public readonly maxFileSizeBytes: number;

	constructor(options: SkillLoaderOptions = {}) {
		const maxFileSizeMb = options.maxFileSizeMb ?? 10;
		this.maxFileSizeBytes = options.maxFileSizeBytes ?? maxFileSizeMb * 1024 * 1024;
	}

	public loadSkill(skillDirectory: string, options: LoadSkillOptions = {}): Skill {
		const normalizedSkillDirectory = resolve(skillDirectory);
		if (!existsSync(normalizedSkillDirectory)) {
			throw new SkillLoadError(`Skill directory does not exist: ${normalizedSkillDirectory}`);
		}

		if (!lstatSync(normalizedSkillDirectory).isDirectory()) {
			throw new SkillLoadError(`Path is not a directory: ${normalizedSkillDirectory}`);
		}

		const skillMdPath = join(normalizedSkillDirectory, "SKILL.md");
		if (!existsSync(skillMdPath)) {
			throw new SkillLoadError(`SKILL.md not found in ${normalizedSkillDirectory}`);
		}

		const [manifest, instructionBody] = this._parseSkillMd(skillMdPath, options);
		const files = this._discoverFiles(normalizedSkillDirectory);
		const referencedFiles = this._extractReferencedFiles(instructionBody);

		return new Skill({
			directory: normalizedSkillDirectory,
			manifest,
			skillMdPath,
			instructionBody,
			files,
			referencedFiles,
		});
	}

	public _parseSkillMd(skillMdPath: string, options: LoadSkillOptions = {}): [SkillManifest, string] {
		let content: string;
		try {
			content = readFileSync(skillMdPath, "utf-8");
		} catch (error) {
			throw new SkillLoadError(`Failed to read SKILL.md: ${String(error)}`);
		}

		let metadata: Record<string, unknown> = {};
		let body = content;
		try {
			const post = matter(content);
			metadata = (post.data as Record<string, unknown>) ?? {};
			body = post.content;
		} catch (error) {
			if (!options.lenient) {
				throw new SkillLoadError(`Failed to parse YAML frontmatter: ${String(error)}`);
			}
		}

		if (!Object.hasOwn(metadata, "name")) {
			if (options.lenient) {
				metadata.name = basename(dirname(skillMdPath));
			} else {
				throw new SkillLoadError("SKILL.md missing required field: name");
			}
		}

		if (!Object.hasOwn(metadata, "description")) {
			if (options.lenient) {
				metadata.description = "(no description)";
			} else {
				throw new SkillLoadError("SKILL.md missing required field: description");
			}
		}

		let metadataField: Record<string, unknown> | null = null;
		const explicitMetadata = metadata.metadata;
		if (explicitMetadata && typeof explicitMetadata === "object" && !Array.isArray(explicitMetadata)) {
			metadataField = explicitMetadata as Record<string, unknown>;
		} else {
			const knownFields = new Set([
				"name",
				"description",
				"license",
				"compatibility",
				"allowed-tools",
				"allowed_tools",
				"metadata",
				"disable-model-invocation",
				"disable_model_invocation",
			]);
			const extraFields: Record<string, unknown> = {};
			for (const [key, value] of Object.entries(metadata)) {
				if (!knownFields.has(key)) {
					extraFields[key] = value;
				}
			}
			metadataField = Object.keys(extraFields).length > 0 ? extraFields : null;
		}

		let disableModelInvocation = metadata["disable-model-invocation"];
		if (disableModelInvocation === null || disableModelInvocation === undefined) {
			disableModelInvocation = metadata.disable_model_invocation ?? false;
		}

		const rawName = metadata.name;
		const name = typeof rawName === "string" ? rawName : String(rawName);
		const rawDescription = metadata.description;
		const description = typeof rawDescription === "string" ? rawDescription : String(rawDescription);

		const manifest = new SkillManifest({
			name,
			description,
			license: (metadata.license as string | null | undefined) ?? null,
			compatibility: (metadata.compatibility as string | null | undefined) ?? null,
			allowedTools:
				(metadata["allowed-tools"] as string | string[] | null | undefined) ??
				(metadata.allowed_tools as string | string[] | null | undefined) ??
				null,
			metadata: metadataField,
			disableModelInvocation: Boolean(disableModelInvocation),
		});

		return [manifest, body];
	}

	public _discoverFiles(skillDirectory: string): SkillFile[] {
		const files: SkillFile[] = [];
		const normalizedSkillDirectory = resolve(skillDirectory);
		const skillRootReal = realpathSync(normalizedSkillDirectory);

		const stack = [normalizedSkillDirectory];
		const discoveredPaths: string[] = [];
		while (stack.length > 0) {
			const currentDirectory = stack.pop();
			if (!currentDirectory) {
				continue;
			}

			try {
				const entries = readdirSync(currentDirectory, { withFileTypes: true });
				for (const entry of entries) {
					const entryPath = join(currentDirectory, entry.name);
					if (entry.isSymbolicLink()) {
						continue;
					}

					if (entry.isDirectory()) {
						stack.push(entryPath);
						continue;
					}

					if (entry.isFile()) {
						discoveredPaths.push(entryPath);
					}
				}
			} catch {}
		}

		for (const discoveredPath of discoveredPaths.sort()) {
			let resolvedPath: string;
			try {
				resolvedPath = realpathSync(discoveredPath);
				if (!isPathWithin(resolvedPath, skillRootReal)) {
					continue;
				}
			} catch {
				continue;
			}

			const relativePath = relative(normalizedSkillDirectory, discoveredPath);
			const relativeParts = relativePath.split("/");
			if (relativeParts.includes(".git")) {
				continue;
			}

			let fileType = getFileType(discoveredPath);
			const sizeBytes = statSync(discoveredPath).size;
			let content: string | null = null;

			if (sizeBytes < this.maxFileSizeBytes && fileType !== "binary") {
				try {
					content = readFileSync(discoveredPath, "utf-8");
				} catch {
					fileType = "binary";
				}
			}

			files.push(
				new SkillFile({
					path: discoveredPath,
					relativePath,
					fileType,
					content,
					sizeBytes,
				}),
			);
		}

		return files;
	}

	public _extractReferencedFiles(instructionBody: string): string[] {
		const references: string[] = [];

		for (const match of instructionBody.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
			const link = match[2] ?? "";
			if (
				!link.startsWith("http://") &&
				!link.startsWith("https://") &&
				!link.startsWith("ftp://") &&
				!link.startsWith("#")
			) {
				references.push(link);
			}
		}

		for (const match of instructionBody.matchAll(
			/(?:see|refer to|check|read)\s+[`'"]([A-Za-z0-9_\-./]+\.(?:md|py|sh|txt))[`'"]/gi,
		)) {
			const fileReference = match[1];
			if (fileReference) {
				references.push(fileReference);
			}
		}

		for (const match of instructionBody.matchAll(/(?:run|execute|invoke)\s+([A-Za-z0-9_\-./]+\.(?:py|sh))/gi)) {
			const scriptReference = match[1];
			if (scriptReference) {
				references.push(scriptReference);
			}
		}

		for (const match of instructionBody.matchAll(/@reference:\s*([A-Za-z0-9_\-./]+)/gi)) {
			const directiveReference = match[1];
			if (directiveReference) {
				references.push(directiveReference);
			}
		}

		for (const match of instructionBody.matchAll(
			/(?:include|import|load):\s*([A-Za-z0-9_\-./]+\.(?:md|py|sh|txt|yaml|json))/gi,
		)) {
			const includeReference = match[1];
			if (includeReference) {
				references.push(includeReference);
			}
		}

		const skipModules = new Set([...KNOWN_THIRD_PARTY_MODULES, ...KNOWN_PYTHON_STDLIB_MODULES]);
		for (const match of instructionBody.matchAll(/(?:from|import)\s+([A-Za-z0-9_]+)\s/g)) {
			const moduleReference = match[1];
			if (moduleReference && !skipModules.has(moduleReference.toLowerCase())) {
				references.push(`${moduleReference}.py`);
			}
		}

		for (const match of instructionBody.matchAll(/(?:references|assets|templates)\/([A-Za-z0-9_\-./]+)/g)) {
			const assetPattern = match[1];
			if (assetPattern) {
				references.push(`references/${assetPattern}`);
				references.push(`assets/${assetPattern}`);
				references.push(`templates/${assetPattern}`);
			}
		}

		return Array.from(new Set(references));
	}

	public extractReferencesFromFile(filePath: string, content: string): string[] {
		const references: string[] = [];
		const suffix = extname(filePath).toLowerCase();

		if (suffix === ".md" || suffix === ".markdown") {
			references.push(...this._extractReferencedFiles(content));
		} else if (suffix === ".py") {
			const skipModules = new Set([...KNOWN_THIRD_PARTY_MODULES, ...KNOWN_PYTHON_STDLIB_MODULES]);

			for (const match of content.matchAll(/^from\s+([A-Za-z0-9_.]+)\s+import/gm)) {
				const importPath = match[1];
				const topModule = importPath?.split(".")[0];
				if (topModule && !skipModules.has(topModule.toLowerCase())) {
					references.push(`${topModule}.py`);
				}
			}

			for (const match of content.matchAll(/^from\s+\.([A-Za-z0-9_.]*)\s+import/gm)) {
				const relativeImport = match[1];
				if (relativeImport) {
					references.push(`${relativeImport}.py`);
				}
			}
		} else if (suffix === ".sh" || suffix === ".bash") {
			for (const match of content.matchAll(/(?:source|\.)\s+([A-Za-z0-9_\-./]+\.(?:sh|bash))/g)) {
				const sourceReference = match[1];
				if (sourceReference) {
					references.push(sourceReference);
				}
			}
		}

		return Array.from(new Set(references));
	}
}

export function loadSkill(skillDirectory: string, options: LoadSkillOptions & SkillLoaderOptions = {}): Skill {
	const loader = new SkillLoader(options);
	return loader.loadSkill(skillDirectory, options);
}

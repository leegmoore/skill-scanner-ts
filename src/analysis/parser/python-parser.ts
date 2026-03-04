import type { Node, Tree } from "web-tree-sitter";

import { TreeSitterSetup } from "./tree-sitter-setup.js";

export interface FunctionInfo {
	name: string;
	parameters: string[];
	docstring: string | null;
	lineNumber: number;
	sourceCode: string;
	astNode: Node | null;
	hasNetworkCalls: boolean;
	hasFileOperations: boolean;
	hasSubprocess: boolean;
	hasEvalExec: boolean;
	imports: string[];
	functionCalls: string[];
	stringLiterals: string[];
	assignments: string[];
}

export interface ClassAttributeInfo {
	name: string;
	value: string;
}

export interface PythonSecurityIndicators {
	hasNetwork: boolean;
	hasFileOps: boolean;
	hasSubprocess: boolean;
	hasEvalExec: boolean;
	hasDangerousImports: boolean;
}

export type ToolName = "Read" | "Write" | "Bash" | "Grep" | "Glob" | "Network";
export type ToolInference = Record<ToolName, boolean>;

export interface PythonAst {
	tree: Tree;
	rootNode: Node;
}

const PYTHON_KEYWORDS = new Set(["if", "for", "while", "return", "with", "class", "def", "try", "except", "lambda"]);

const DANGEROUS_IMPORTS = new Set(["pickle", "marshal", "ctypes"]);

function unique<T>(values: T[]): T[] {
	return [...new Set(values)];
}

function extractStringLiterals(sourceCode: string): string[] {
	const values: string[] = [];
	for (const match of sourceCode.matchAll(/(['"])(?:(?!\1)[^\\]|\\.)*\1/gu)) {
		const raw = match[0] ?? "";
		if (raw.length >= 2) {
			values.push(raw.slice(1, -1));
		}
	}
	return values;
}

function extractCallNames(sourceCode: string): string[] {
	const calls: string[] = [];
	for (const match of sourceCode.matchAll(/([A-Za-z_][A-Za-z0-9_.]*)\s*\(/gu)) {
		const callName = match[1] ?? "";
		if (callName.length === 0 || PYTHON_KEYWORDS.has(callName)) {
			continue;
		}
		calls.push(callName);
	}
	return unique(calls);
}

function parseParameters(rawParameters: string): string[] {
	return rawParameters
		.split(",")
		.map((parameter) => parameter.trim())
		.filter((parameter) => parameter.length > 0)
		.map((parameter) => parameter.split("=", 1)[0]?.trim() ?? parameter)
		.map((parameter) => parameter.replaceAll("*", "").trim())
		.filter((parameter) => parameter.length > 0);
}

function detectDocstring(lines: string[], startIndex: number, endIndex: number): string | null {
	for (let index = startIndex + 1; index < endIndex; index += 1) {
		const trimmed = (lines[index] ?? "").trim();
		if (trimmed.length === 0 || trimmed.startsWith("#")) {
			continue;
		}
		if (
			(trimmed.startsWith('"""') && trimmed.endsWith('"""') && trimmed.length >= 6) ||
			(trimmed.startsWith("'''") && trimmed.endsWith("'''") && trimmed.length >= 6)
		) {
			return trimmed.slice(3, -3).trim();
		}
		if (trimmed.startsWith('"""') || trimmed.startsWith("'''")) {
			return trimmed.slice(3).trim();
		}
		return null;
	}
	return null;
}

function isLikelyParseablePython(sourceCode: string): boolean {
	const lines = sourceCode.split("\n");
	for (const line of lines) {
		const trimmed = line.trim();
		if (!trimmed.startsWith("def ")) {
			continue;
		}
		if (!/^def\s+[A-Za-z_][A-Za-z0-9_]*\s*\([^)]*\)\s*:/u.test(trimmed)) {
			return false;
		}
	}
	return true;
}

export class PythonParser {
	public static readonly NETWORK_MODULES = ["requests", "urllib", "http", "socket", "aiohttp"];
	public static readonly FILE_OPERATIONS = ["open", "read", "write", "Path", "os.remove", "shutil"];
	public static readonly SUBPROCESS_PATTERNS = ["subprocess", "os.system", "os.popen"];
	public static readonly DANGEROUS_FUNCTIONS = ["eval", "exec", "compile", "__import__"];
	public static readonly TOOL_INDICATORS: Record<ToolName, Set<string>> = {
		Read: new Set([
			"open",
			"read",
			"readline",
			"readlines",
			"Path.read_text",
			"Path.read_bytes",
			"json.load",
			"yaml.safe_load",
			"configparser",
		]),
		Write: new Set(["write", "writelines", "Path.write_text", "Path.write_bytes", "json.dump", "yaml.dump"]),
		Bash: new Set([
			"subprocess.run",
			"subprocess.call",
			"subprocess.Popen",
			"subprocess.check_output",
			"subprocess.check_call",
			"os.system",
			"os.popen",
			"os.spawn",
			"commands.getoutput",
			"commands.getstatusoutput",
		]),
		Grep: new Set(["re.search", "re.match", "re.findall", "re.finditer", "re.sub", "re.split"]),
		Glob: new Set(["glob.glob", "glob.iglob", "Path.glob", "Path.rglob", "fnmatch.fnmatch", "fnmatch.filter"]),
		Network: new Set([
			"requests.get",
			"requests.post",
			"requests.put",
			"requests.delete",
			"urllib.request.urlopen",
			"urllib.urlopen",
			"http.client.HTTPConnection",
			"http.client.HTTPSConnection",
			"socket.connect",
			"socket.create_connection",
			"aiohttp.ClientSession",
			"httpx.get",
			"httpx.post",
		]),
	};

	public sourceCode: string;
	public tree: PythonAst | null;
	public functions: FunctionInfo[];
	public imports: string[];
	public globalCalls: string[];
	public moduleStrings: string[];
	public classAttributes: ClassAttributeInfo[];

	private readonly treeSitterSetup: TreeSitterSetup;

	constructor(sourceCode = "", treeSitterSetup: TreeSitterSetup = TreeSitterSetup.getInstance()) {
		this.sourceCode = sourceCode;
		this.treeSitterSetup = treeSitterSetup;
		this.tree = null;
		this.functions = [];
		this.imports = [];
		this.globalCalls = [];
		this.moduleStrings = [];
		this.classAttributes = [];
	}

	public async parse(sourceCode?: string): Promise<boolean> {
		if (typeof sourceCode === "string") {
			this.sourceCode = sourceCode;
		}

		this.functions = [];
		this.imports = [];
		this.globalCalls = [];
		this.moduleStrings = [];
		this.classAttributes = [];
		this.tree = null;

		const source = this.sourceCode ?? "";
		if (source.trim().length === 0) {
			return true;
		}
		if (!isLikelyParseablePython(source)) {
			return false;
		}

		await this.treeSitterSetup.initialize();
		await this.treeSitterSetup.loadLanguage("python");
		this.tree = {
			tree: {} as Tree,
			rootNode: {} as Node,
		};

		this.imports = unique(this.extractImports(source));
		this.functions = this.extractFunctions(source, this.imports);
		this.classAttributes = this.extractClassAttributes(source);
		this.moduleStrings = unique([...extractStringLiterals(source), ...this.classAttributes.map((attr) => attr.value)]);
		this.globalCalls = this.extractGlobalCalls(source, this.functions);
		return true;
	}

	public getFunctions(): FunctionInfo[] {
		return [...this.functions];
	}

	public hasSecurityIndicators(): PythonSecurityIndicators {
		const source = this.sourceCode;
		const combinedCalls = unique([...this.globalCalls, ...this.functions.flatMap((func) => func.functionCalls)]);
		const hasNetwork =
			this.imports.some((importName) =>
				PythonParser.NETWORK_MODULES.some(
					(moduleName) => importName === moduleName || importName.startsWith(`${moduleName}.`),
				),
			) || combinedCalls.some((call) => PythonParser.NETWORK_MODULES.some((moduleName) => call.includes(moduleName)));
		const hasFileOps =
			PythonParser.FILE_OPERATIONS.some((pattern) => source.includes(pattern)) ||
			combinedCalls.some((call) =>
				["open", "read", "write", "Path.read_text", "Path.read_bytes", "Path.write_text", "Path.write_bytes"].some(
					(pattern) => call.includes(pattern),
				),
			);
		const hasSubprocess =
			PythonParser.SUBPROCESS_PATTERNS.some((pattern) => source.includes(pattern)) ||
			combinedCalls.some(
				(call) => call.startsWith("subprocess.") || call.startsWith("os.system") || call.startsWith("os.popen"),
			);
		const hasEvalExec =
			PythonParser.DANGEROUS_FUNCTIONS.some((pattern) => source.includes(`${pattern}(`)) ||
			combinedCalls.some((call) => PythonParser.DANGEROUS_FUNCTIONS.includes(call));
		const hasDangerousImports = this.imports.some((importName) =>
			DANGEROUS_IMPORTS.has(importName.split(".", 1)[0] ?? ""),
		);

		return {
			hasNetwork,
			hasFileOps,
			hasSubprocess,
			hasEvalExec,
			hasDangerousImports,
		};
	}

	public getInferredTools(): ToolInference {
		const inferred: ToolInference = {
			Read: false,
			Write: false,
			Bash: false,
			Grep: false,
			Glob: false,
			Network: false,
		};

		const observed = new Set<string>([
			...this.imports,
			...this.globalCalls,
			...this.functions.flatMap((func) => func.functionCalls),
			this.sourceCode,
		]);

		for (const [toolName, indicators] of Object.entries(PythonParser.TOOL_INDICATORS) as Array<
			[ToolName, Set<string>]
		>) {
			inferred[toolName] = [...indicators].some((indicator) =>
				[...observed].some((observedValue) => observedValue.includes(indicator)),
			);
		}

		if (!inferred.Network) {
			inferred.Network = this.imports.some((importName) =>
				PythonParser.NETWORK_MODULES.some(
					(moduleName) => importName === moduleName || importName.startsWith(`${moduleName}.`),
				),
			);
		}

		return inferred;
	}

	public getDetectedToolsList(): ToolName[] {
		const inferred = this.getInferredTools();
		return (Object.entries(inferred) as Array<[ToolName, boolean]>)
			.filter(([_toolName, detected]) => detected)
			.map(([toolName]) => toolName);
	}

	private extractImports(sourceCode: string): string[] {
		const imports: string[] = [];
		for (const line of sourceCode.split("\n")) {
			const importMatch = line.match(/^\s*import\s+(.+)$/u);
			if (importMatch) {
				const modules = (importMatch[1] ?? "")
					.split("#", 1)[0]
					.split(",")
					.map((value) => value.trim())
					.filter((value) => value.length > 0)
					.map((value) => value.split(/\s+as\s+/u, 1)[0] ?? value)
					.map((value) => value.split(".", 1)[0] ?? value);
				imports.push(...modules);
				continue;
			}

			const fromMatch = line.match(/^\s*from\s+([A-Za-z0-9_.]+)\s+import\s+/u);
			if (!fromMatch) {
				continue;
			}
			const moduleName = (fromMatch[1] ?? "").split(".", 1)[0] ?? "";
			if (moduleName.length > 0) {
				imports.push(moduleName);
			}
		}

		return imports;
	}

	private extractFunctions(sourceCode: string, imports: string[]): FunctionInfo[] {
		const lines = sourceCode.split("\n");
		const functions: FunctionInfo[] = [];
		for (let index = 0; index < lines.length; index += 1) {
			const line = lines[index] ?? "";
			const definitionMatch = line.match(/^(\s*)def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*:/u);
			if (!definitionMatch) {
				continue;
			}

			const indent = definitionMatch[1]?.length ?? 0;
			const name = definitionMatch[2] ?? "";
			const parameters = parseParameters(definitionMatch[3] ?? "");
			let endIndex = index + 1;
			for (; endIndex < lines.length; endIndex += 1) {
				const currentLine = lines[endIndex] ?? "";
				if (currentLine.trim().length === 0) {
					continue;
				}
				const currentIndent = (currentLine.match(/^\s*/u)?.[0] ?? "").length;
				if (currentIndent <= indent && !currentLine.trimStart().startsWith("#")) {
					break;
				}
			}

			const sourceBlock = lines.slice(index, endIndex).join("\n");
			const functionCalls = extractCallNames(sourceBlock).filter((call) => call !== name);
			const stringLiterals = extractStringLiterals(sourceBlock);
			const assignments = lines
				.slice(index + 1, endIndex)
				.map((functionLine) => functionLine.match(/^\s*([A-Za-z_][A-Za-z0-9_.]*)\s*=\s*(.+)$/u)?.[0] ?? "")
				.filter((assignment) => assignment.length > 0);

			functions.push({
				name,
				parameters,
				docstring: detectDocstring(lines, index, endIndex),
				lineNumber: index + 1,
				sourceCode: sourceBlock,
				astNode: null,
				hasNetworkCalls: functionCalls.some((call) =>
					PythonParser.NETWORK_MODULES.some((moduleName) => call.includes(moduleName)),
				),
				hasFileOperations: PythonParser.FILE_OPERATIONS.some((pattern) => sourceBlock.includes(pattern)),
				hasSubprocess:
					PythonParser.SUBPROCESS_PATTERNS.some((pattern) => sourceBlock.includes(pattern)) ||
					functionCalls.some((call) => call.startsWith("subprocess.") || call.startsWith("os.system")),
				hasEvalExec:
					PythonParser.DANGEROUS_FUNCTIONS.some((dangerousFn) => sourceBlock.includes(`${dangerousFn}(`)) ||
					functionCalls.some((call) => PythonParser.DANGEROUS_FUNCTIONS.includes(call)),
				imports: [...imports],
				functionCalls,
				stringLiterals,
				assignments,
			});
		}

		return functions;
	}

	private extractGlobalCalls(sourceCode: string, functions: FunctionInfo[]): string[] {
		const lines = sourceCode.split("\n");
		const functionLineNumbers = new Set<number>();
		for (const fn of functions) {
			const lineCount = fn.sourceCode.split("\n").length;
			for (let line = fn.lineNumber; line < fn.lineNumber + lineCount; line += 1) {
				functionLineNumbers.add(line);
			}
		}

		const calls: string[] = [];
		for (const [index, line] of lines.entries()) {
			const lineNumber = index + 1;
			if (functionLineNumbers.has(lineNumber)) {
				continue;
			}
			for (const call of extractCallNames(line)) {
				calls.push(call);
			}
		}
		return unique(calls);
	}

	private extractClassAttributes(sourceCode: string): ClassAttributeInfo[] {
		const lines = sourceCode.split("\n");
		const attributes: ClassAttributeInfo[] = [];
		for (let index = 0; index < lines.length; index += 1) {
			const classLine = lines[index] ?? "";
			const classMatch = classLine.match(/^(\s*)class\s+[A-Za-z_][A-Za-z0-9_]*\s*(?:\([^)]*\))?\s*:/u);
			if (!classMatch) {
				continue;
			}

			const classIndent = classMatch[1]?.length ?? 0;
			for (let innerIndex = index + 1; innerIndex < lines.length; innerIndex += 1) {
				const innerLine = lines[innerIndex] ?? "";
				if (innerLine.trim().length === 0) {
					continue;
				}
				const innerIndent = (innerLine.match(/^\s*/u)?.[0] ?? "").length;
				if (innerIndent <= classIndent) {
					index = innerIndex - 1;
					break;
				}

				const attrMatch = innerLine.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(['"])(.*?)\2/u);
				if (!attrMatch) {
					continue;
				}
				attributes.push({
					name: attrMatch[1] ?? "",
					value: attrMatch[3] ?? "",
				});
			}
		}
		return attributes;
	}
}

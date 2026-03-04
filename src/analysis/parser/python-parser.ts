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
		void this.treeSitterSetup;
		throw new Error("Not implemented");
	}

	public getFunctions(): FunctionInfo[] {
		throw new Error("Not implemented");
	}

	public hasSecurityIndicators(): PythonSecurityIndicators {
		throw new Error("Not implemented");
	}

	public getInferredTools(): ToolInference {
		throw new Error("Not implemented");
	}

	public getDetectedToolsList(): ToolName[] {
		throw new Error("Not implemented");
	}
}

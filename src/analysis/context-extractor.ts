import { PythonParser, type FunctionInfo, type PythonAst } from "./parser/python-parser.js";

export interface SkillScriptContextOptions {
	filePath: string;
	functions: FunctionInfo[];
	imports: string[];
	dataflows?: Array<Record<string, unknown>>;
	hasNetwork?: boolean;
	hasFileOps?: boolean;
	hasSubprocess?: boolean;
	hasEvalExec?: boolean;
	hasCredentialAccess?: boolean;
	hasEnvVarAccess?: boolean;
	dangerousFlows?: Array<Record<string, unknown>>;
	hasExfiltrationChain?: boolean;
	hasInjectionChain?: boolean;
	allFunctionCalls?: string[];
	allStringLiterals?: string[];
	suspiciousUrls?: string[];
}

export class SkillScriptContext {
	public filePath: string;
	public functions: FunctionInfo[];
	public imports: string[];
	public dataflows: Array<Record<string, unknown>>;
	public hasNetwork: boolean;
	public hasFileOps: boolean;
	public hasSubprocess: boolean;
	public hasEvalExec: boolean;
	public hasCredentialAccess: boolean;
	public hasEnvVarAccess: boolean;
	public dangerousFlows: Array<Record<string, unknown>>;
	public hasExfiltrationChain: boolean;
	public hasInjectionChain: boolean;
	public allFunctionCalls: string[];
	public allStringLiterals: string[];
	public suspiciousUrls: string[];

	constructor(options: SkillScriptContextOptions) {
		this.filePath = options.filePath;
		this.functions = options.functions;
		this.imports = options.imports;
		this.dataflows = options.dataflows ?? [];
		this.hasNetwork = options.hasNetwork ?? false;
		this.hasFileOps = options.hasFileOps ?? false;
		this.hasSubprocess = options.hasSubprocess ?? false;
		this.hasEvalExec = options.hasEvalExec ?? false;
		this.hasCredentialAccess = options.hasCredentialAccess ?? false;
		this.hasEnvVarAccess = options.hasEnvVarAccess ?? false;
		this.dangerousFlows = options.dangerousFlows ?? [];
		this.hasExfiltrationChain = options.hasExfiltrationChain ?? false;
		this.hasInjectionChain = options.hasInjectionChain ?? false;
		this.allFunctionCalls = options.allFunctionCalls ?? [];
		this.allStringLiterals = options.allStringLiterals ?? [];
		this.suspiciousUrls = options.suspiciousUrls ?? [];
	}

	public toDict(): Record<string, unknown> {
		return {
			file_path: this.filePath,
			function_count: this.functions.length,
			imports: this.imports,
			security_indicators: {
				has_network: this.hasNetwork,
				has_file_ops: this.hasFileOps,
				has_subprocess: this.hasSubprocess,
				has_eval_exec: this.hasEvalExec,
				has_credential_access: this.hasCredentialAccess,
				has_env_var_access: this.hasEnvVarAccess,
			},
			dangerous_patterns: {
				exfiltration_chain: this.hasExfiltrationChain,
				injection_chain: this.hasInjectionChain,
				dangerous_flow_count: this.dangerousFlows.length,
			},
			functions: this.functions.map((fn) => ({
				name: fn.name,
				parameters: fn.parameters,
				has_network: fn.hasNetworkCalls,
				has_file_ops: fn.hasFileOperations,
				has_subprocess: fn.hasSubprocess,
				has_eval_exec: fn.hasEvalExec,
				calls: fn.functionCalls.slice(0, 10),
			})),
			suspicious_urls: this.suspiciousUrls,
		};
	}
}

export interface SkillFunctionContext {
	name: string;
	imports: string[];
	functionCalls: Array<Record<string, unknown>>;
	assignments: Array<Record<string, unknown>>;
	controlFlow: Record<string, unknown>;
	parameterFlows: Array<Record<string, unknown>>;
	constants: Record<string, unknown>;
	variableDependencies: Record<string, string[]>;
	hasFileOperations: boolean;
	hasNetworkOperations: boolean;
	hasSubprocessCalls: boolean;
	hasEvalExec: boolean;
	docstring?: string | null;
	parameters?: Array<Record<string, unknown>>;
	returnType?: string | null;
	lineNumber?: number;
	crossFileCalls?: Array<Record<string, unknown>>;
	reachableFunctions?: string[];
	stringLiterals?: string[];
	returnExpressions?: string[];
	exceptionHandlers?: Array<Record<string, unknown>>;
	envVarAccess?: string[];
	globalWrites?: Array<Record<string, unknown>>;
	attributeAccess?: Array<Record<string, unknown>>;
	dataflowSummary?: Record<string, unknown>;
}

function unique(values: string[]): string[] {
	return [...new Set(values)];
}

function parseFunctionParameters(rawParameters: string): string[] {
	const cleaned = rawParameters.trim().replace(/^\(/u, "").replace(/\)$/u, "");
	if (cleaned.length === 0) {
		return [];
	}

	return cleaned
		.split(",")
		.map((parameter) => parameter.trim())
		.filter((parameter) => parameter.length > 0 && parameter !== "/")
		.map((parameter) => parameter.split("=", 1)[0]?.trim() ?? parameter)
		.map((parameter) => parameter.split(":", 1)[0]?.trim() ?? parameter)
		.map((parameter) => parameter.replace(/^\*+/u, "").trim())
		.filter((parameter) => parameter.length > 0);
}

function walkNamed(node: PythonAst["rootNode"], visitor: (node: PythonAst["rootNode"]) => void): void {
	visitor(node);
	for (const child of node.namedChildren) {
		walkNamed(child, visitor);
	}
}

export class ContextExtractor {
	public static readonly SUSPICIOUS_DOMAINS = [
		"pastebin.com",
		"hastebin.com",
		"paste.ee",
		"rentry.co",
		"zerobin.net",
		"textbin.net",
		"termbin.com",
		"sprunge.us",
		"clbin.com",
		"ix.io",
		"pastetext.net",
		"pastie.org",
		"ideone.com",
		"transfer.sh",
		"filebin.net",
		"gofile.io",
		"anonfiles.com",
		"mediafire.com",
		"mega.nz",
		"wetransfer.com",
		"filetransfer.io",
		"ufile.io",
		"4sync.com",
		"uplooder.net",
		"filecloudonline.com",
		"sendspace.com",
		"siasky.net",
		"webhook.site",
		"requestbin",
		"ngrok.io",
		"pipedream.net",
		"localhost.run",
		"trycloudflare.com",
		"codepen.io",
		"repl.co",
		"glitch.me",
		"attacker.example.com",
		"evil.example.com",
		"malicious.com",
		"c2-server.com",
	];

	public static readonly LEGITIMATE_DOMAINS = [
		"api.anthropic.com",
		"statsig.anthropic.com",
		"api.openai.com",
		"api.together.xyz",
		"api.cohere.ai",
		"generativelanguage.googleapis.com",
		"registry.npmjs.org",
		"npmjs.com",
		"npmjs.org",
		"yarnpkg.com",
		"registry.yarnpkg.com",
		"pypi.org",
		"files.pythonhosted.org",
		"pythonhosted.org",
		"crates.io",
		"rubygems.org",
		"pkg.go.dev",
		"archive.ubuntu.com",
		"security.ubuntu.com",
		"debian.org",
		"schemas.microsoft.com",
		"schemas.openxmlformats.org",
		"www.w3.org",
		"purl.org",
		"json-schema.org",
		"localhost",
		"127.0.0.1",
		"0.0.0.0",
		"::1",
		"stripe.com",
		"zoom.us",
		"twilio.com",
		"mailgun.com",
		"sentry.io",
		"datadog.com",
		"newrelic.com",
		"elastic.co",
		"mongodb.com",
		"redis.io",
		"postgresql.org",
	];

	public extractFunctions(ast: PythonAst): FunctionInfo[] {
		const functions: FunctionInfo[] = [];
		walkNamed(ast.rootNode, (node) => {
			if (node.type !== "function_definition") {
				return;
			}

			const nameNode = node.childForFieldName("name");
			const parameterNode = node.childForFieldName("parameters");
			functions.push({
				name: nameNode?.text ?? "<anonymous>",
				parameters: parseFunctionParameters(parameterNode?.text ?? ""),
				docstring: null,
				lineNumber: node.startPosition.row + 1,
				sourceCode: node.text,
				astNode: node,
				hasNetworkCalls: false,
				hasFileOperations: false,
				hasSubprocess: false,
				hasEvalExec: false,
				imports: [],
				functionCalls: [],
				stringLiterals: [],
				assignments: [],
			});
		});
		return functions;
	}

	public async extractContext(filePath: string, sourceCode: string): Promise<SkillScriptContext> {
		const parser = new PythonParser(sourceCode);
		const parsed = await parser.parse();
		if (!parsed) {
			return new SkillScriptContext({
				filePath,
				functions: [],
				imports: [],
				dataflows: [],
				dangerousFlows: [],
				allFunctionCalls: [],
				allStringLiterals: [],
				suspiciousUrls: [],
			});
		}

		const hasNetwork = parser.functions.some((fn) => fn.hasNetworkCalls);
		const hasFileOps = parser.functions.some((fn) => fn.hasFileOperations);
		const hasSubprocess = parser.functions.some((fn) => fn.hasSubprocess);
		const hasEvalExec = parser.functions.some((fn) => fn.hasEvalExec);

		const allFunctionCalls = unique([...parser.globalCalls, ...parser.functions.flatMap((fn) => fn.functionCalls)]);
		const allStringLiterals = [...parser.functions.flatMap((fn) => fn.stringLiterals), ...parser.moduleStrings];

		const suspiciousUrls: string[] = [];
		for (const literal of allStringLiterals) {
			if (!literal.startsWith("http") || literal.includes("\n")) {
				continue;
			}
			if (literal.length < 10 || literal.length > 200) {
				continue;
			}
			if (ContextExtractor.LEGITIMATE_DOMAINS.some((domain) => literal.includes(domain))) {
				continue;
			}
			if (this.isSuspiciousUrl(literal)) {
				suspiciousUrls.push(literal);
			}
		}

		const hasCredentialAccess = /\b(credential|credentials|api[_-]?key|token|secret|password|passwd)\b/iu.test(
			sourceCode,
		);
		const hasEnvVarAccess = /\b(os\.getenv|os\.environ|environ\.get|getenv)\b/iu.test(sourceCode);

		const networkCalls = allFunctionCalls.filter((call) =>
			["requests", "urllib", "http", "socket", "post", "get"].some((indicator) =>
				call.toLowerCase().includes(indicator),
			),
		);
		const evalCalls = allFunctionCalls.filter((call) =>
			["eval", "exec", "compile"].some((indicator) => call.toLowerCase().includes(indicator)),
		);

		const dangerousFlows: Array<Record<string, unknown>> = [];
		if (hasCredentialAccess && networkCalls.length > 0) {
			dangerousFlows.push({
				source_type: "credential_file",
				source_name: "credential_file:detected",
				sink_type: "network",
				sink_operation: networkCalls.join(", "),
				is_dangerous: true,
			});
		}
		if (hasEnvVarAccess && networkCalls.length > 0) {
			dangerousFlows.push({
				source_type: "env_var",
				source_name: "env_var:detected",
				sink_type: "network",
				sink_operation: networkCalls.join(", "),
				is_dangerous: true,
			});
		}
		if (evalCalls.length > 0 && parser.functions.some((fn) => fn.parameters.length > 0)) {
			dangerousFlows.push({
				source_type: "parameter",
				source_name: "parameter:detected",
				sink_type: "eval",
				sink_operation: evalCalls.join(", "),
				is_dangerous: true,
			});
		}

		const hasExfiltrationChain = dangerousFlows.some(
			(flow) =>
				(flow.source_type === "credential_file" || flow.source_type === "env_var") && flow.sink_type === "network",
		);
		const hasInjectionChain = dangerousFlows.some(
			(flow) => flow.source_type === "parameter" && flow.sink_type === "eval",
		);

		return new SkillScriptContext({
			filePath,
			functions: parser.getFunctions(),
			imports: parser.imports,
			dataflows: [],
			hasNetwork,
			hasFileOps,
			hasSubprocess,
			hasEvalExec,
			hasCredentialAccess,
			hasEnvVarAccess,
			dangerousFlows,
			hasExfiltrationChain,
			hasInjectionChain,
			allFunctionCalls,
			allStringLiterals,
			suspiciousUrls,
		});
	}

	public async extractFunctionContexts(filePath: string, sourceCode: string): Promise<SkillFunctionContext[]> {
		void filePath;
		const parser = new PythonParser(sourceCode);
		const parsed = await parser.parse();
		if (!parsed) {
			return [];
		}

		return parser.functions.map((fn) => ({
			name: fn.name,
			imports: [...fn.imports],
			functionCalls: fn.functionCalls.map((callName) => ({ name: callName })),
			assignments: fn.assignments.map((assignment) => ({ expression: assignment })),
			controlFlow: {},
			parameterFlows: [],
			constants: {},
			variableDependencies: {},
			hasFileOperations: fn.hasFileOperations,
			hasNetworkOperations: fn.hasNetworkCalls,
			hasSubprocessCalls: fn.hasSubprocess,
			hasEvalExec: fn.hasEvalExec,
			docstring: fn.docstring,
			parameters: fn.parameters.map((parameter) => ({ name: parameter })),
			lineNumber: fn.lineNumber,
			stringLiterals: [...fn.stringLiterals],
			returnExpressions: [],
			exceptionHandlers: [],
			envVarAccess: [],
			globalWrites: [],
			attributeAccess: [],
			dataflowSummary: {},
		}));
	}

	private isSuspiciousUrl(url: string): boolean {
		if (ContextExtractor.LEGITIMATE_DOMAINS.some((domain) => url.includes(domain))) {
			return false;
		}
		return ContextExtractor.SUSPICIOUS_DOMAINS.some((domain) => url.includes(domain));
	}
}

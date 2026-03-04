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
				has_exfiltration_chain: this.hasExfiltrationChain,
				has_injection_chain: this.hasInjectionChain,
				dangerous_flows: this.dangerousFlows,
			},
			functions: this.functions.map((fn) => ({
				name: fn.name,
				line_number: fn.lineNumber,
				imports: fn.imports,
				function_calls: fn.functionCalls,
				string_literals: fn.stringLiterals,
				assignments: fn.assignments,
			})),
			dataflows: this.dataflows,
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

function extractUrls(text: string): string[] {
	return unique(
		Array.from(text.matchAll(/https?:\/\/[^\s'"`<>]+/giu), (match) => match[0] ?? "").filter((url) => url.length > 0),
	);
}

function extractHostname(url: string): string | null {
	try {
		return new URL(url).hostname.toLowerCase();
	} catch {
		return null;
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

	public extractFunctions(_ast: PythonAst): FunctionInfo[] {
		return [];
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

		const security = parser.hasSecurityIndicators();
		const allFunctionCalls = unique([...parser.globalCalls, ...parser.functions.flatMap((fn) => fn.functionCalls)]);
		const allStringLiterals = unique([...parser.moduleStrings, ...parser.functions.flatMap((fn) => fn.stringLiterals)]);
		const candidateUrls = unique([
			...extractUrls(sourceCode),
			...allStringLiterals.flatMap((text) => extractUrls(text)),
		]);
		const suspiciousUrls = candidateUrls.filter((url) => this.isSuspiciousUrl(url));

		const hasCredentialAccess = /\b(api[_-]?key|token|secret|password|passwd|credential)\b/iu.test(sourceCode);
		const hasEnvVarAccess = /\b(getenv|os\.environ|environ\.get)\b/iu.test(sourceCode);
		const hasExfiltrationChain = security.hasNetwork && (hasCredentialAccess || hasEnvVarAccess);
		const hasInjectionChain = security.hasSubprocess && security.hasEvalExec;
		const dangerousFlows: Array<Record<string, unknown>> = [];
		if (hasExfiltrationChain) {
			dangerousFlows.push({ type: "exfiltration_chain", evidence: suspiciousUrls });
		}
		if (hasInjectionChain) {
			dangerousFlows.push({ type: "injection_chain" });
		}

		return new SkillScriptContext({
			filePath,
			functions: parser.getFunctions(),
			imports: parser.imports,
			dataflows: [],
			hasNetwork: security.hasNetwork,
			hasFileOps: security.hasFileOps,
			hasSubprocess: security.hasSubprocess,
			hasEvalExec: security.hasEvalExec,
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
		const host = extractHostname(url);
		if (host === null) {
			return false;
		}
		if (ContextExtractor.LEGITIMATE_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`))) {
			return false;
		}
		return ContextExtractor.SUSPICIOUS_DOMAINS.some(
			(domain) => host === domain || host.endsWith(`.${domain}`) || host.includes(domain),
		);
	}
}

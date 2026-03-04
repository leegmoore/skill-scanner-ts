import type { FunctionInfo } from "./parser/python-parser.js";
import type { PythonAst } from "./parser/python-parser.js";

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
		throw new Error("Not implemented");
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
		void ast;
		throw new Error("Not implemented");
	}

	public async extractContext(filePath: string, sourceCode: string): Promise<SkillScriptContext> {
		void filePath;
		void sourceCode;
		throw new Error("Not implemented");
	}

	public async extractFunctionContexts(filePath: string, sourceCode: string): Promise<SkillFunctionContext[]> {
		void filePath;
		void sourceCode;
		throw new Error("Not implemented");
	}
}

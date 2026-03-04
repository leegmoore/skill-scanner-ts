import type { Language, Parser } from "web-tree-sitter";

export type SupportedTreeSitterLanguage = "python" | "bash";

interface LanguageSpec {
	wasmFile: string;
}

const LANGUAGE_SPECS: Record<SupportedTreeSitterLanguage, LanguageSpec> = {
	python: { wasmFile: "tree-sitter-python/tree-sitter-python.wasm" },
	bash: { wasmFile: "tree-sitter-bash/tree-sitter-bash.wasm" },
};

export interface ParserSession {
	parser: Parser;
	language: Language;
	dispose: () => void;
}

export class TreeSitterSetup {
	private static instance: TreeSitterSetup | null = null;

	private initialized = false;
	private readonly languages = new Map<SupportedTreeSitterLanguage, Language>();

	public static getInstance(): TreeSitterSetup {
		if (TreeSitterSetup.instance === null) {
			TreeSitterSetup.instance = new TreeSitterSetup();
		}
		return TreeSitterSetup.instance;
	}

	public async initialize(): Promise<void> {
		void this.initialized;
		throw new Error("Not implemented");
	}

	public async loadLanguage(language: SupportedTreeSitterLanguage): Promise<Language> {
		void language;
		void this.languages;
		throw new Error("Not implemented");
	}

	public async createParser(language: SupportedTreeSitterLanguage): Promise<ParserSession> {
		void language;
		throw new Error("Not implemented");
	}

	public getWasmPath(language: SupportedTreeSitterLanguage): string {
		const spec = LANGUAGE_SPECS[language];
		return `${process.cwd()}/node_modules/${spec.wasmFile}`;
	}
}

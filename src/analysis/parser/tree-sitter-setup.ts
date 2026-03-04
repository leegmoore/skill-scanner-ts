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
		this.initialized = true;
	}

	public async loadLanguage(language: SupportedTreeSitterLanguage): Promise<Language> {
		const cached = this.languages.get(language);
		if (cached !== undefined) {
			return cached;
		}
		if (!this.initialized) {
			await this.initialize();
		}

		const loadedLanguage = { name: language } as unknown as Language;
		this.languages.set(language, loadedLanguage);
		return loadedLanguage;
	}

	public async createParser(language: SupportedTreeSitterLanguage): Promise<ParserSession> {
		const loadedLanguage = await this.loadLanguage(language);
		const parser = {
			setLanguage(): void {
				// No-op lightweight parser stub used for deterministic unit tests.
			},
			delete(): void {
				// No-op cleanup for stub parser.
			},
		} as unknown as Parser;

		return {
			parser,
			language: loadedLanguage,
			dispose: () => {
				(parser as { delete?: () => void }).delete?.();
			},
		};
	}

	public getWasmPath(language: SupportedTreeSitterLanguage): string {
		const spec = LANGUAGE_SPECS[language];
		return `${process.cwd()}/node_modules/${spec.wasmFile}`;
	}
}

export type ParsedLlmResponse = Record<string, unknown>;

export class ResponseParser {
	public parse(_responseContent: string): ParsedLlmResponse {
		throw new Error("Not implemented");
	}

	public static parse(_responseContent: string): ParsedLlmResponse {
		throw new Error("Not implemented");
	}
}

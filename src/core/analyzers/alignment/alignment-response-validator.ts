export class AlignmentResponseValidator {
	public validate(_response: string): Record<string, unknown> | null {
		throw new Error("Not implemented");
	}

	public _hasRequiredFields(_data: Record<string, unknown>): boolean {
		throw new Error("Not implemented");
	}

	public _has_required_fields(_data: Record<string, unknown>): boolean {
		return this._hasRequiredFields(_data);
	}

	public _extractJsonFromMarkdown(_response: string): Record<string, unknown> | null {
		throw new Error("Not implemented");
	}

	public _extract_json_from_markdown(_response: string): Record<string, unknown> | null {
		return this._extractJsonFromMarkdown(_response);
	}
}

export class HttpError extends Error {
	details?: unknown;

	constructor(public status: number, message: string, options?: ErrorOptions & { details?: unknown }) {
		super(message, options);
		this.name = 'HttpError';
		this.details = options?.details;
	}
}

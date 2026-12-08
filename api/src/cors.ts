type FetchHandler = (request: Request, env: Env, ctx: ExecutionContext) => Promise<Response>;

type CorsOptions = {
	origins: (env: Env) => readonly string[];
};

export function withCors(next: FetchHandler, options: CorsOptions): FetchHandler {
	return async (request, env, ctx) => {
		const origin = request.headers.get('Origin');
		const allowedOrigin = origin && options.origins(env).includes(origin) ? origin : null;

		const response = await next(request, env, ctx);

		return applyCorsHeaders(response, allowedOrigin);
	};
}

function applyCorsHeaders(response: Response, allowedOrigin: string | null): Response {
	const result = new Response(response.body, response);

	result.headers.append('Vary', 'Origin');

	if (allowedOrigin) {
		result.headers.set('Access-Control-Allow-Origin', allowedOrigin);
	}

	return result;
}

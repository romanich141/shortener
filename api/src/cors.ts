type FetchHandler = (request: Request, env: Env, ctx: ExecutionContext) => Promise<Response>;

type CorsOptions = {
	origins: (env: Env) => readonly string[];
};

const PREFLIGHT_HEADERS = {
	'Access-Control-Allow-Methods': 'GET, HEAD, POST',
	'Access-Control-Allow-Headers': 'Content-Type',
	'Access-Control-Max-Age': '86400',
};

export function withCors(next: FetchHandler, options: CorsOptions): FetchHandler {
	return async (request, env, ctx) => {
		const origin = request.headers.get('Origin');
		const allowedOrigin = origin && options.origins(env).includes(origin) ? origin : null;

		if (isPreflight(request)) {
			return applyCorsHeaders(new Response(null, { status: 204, headers: PREFLIGHT_HEADERS }), allowedOrigin);
		}

		const response = await next(request, env, ctx);

		return applyCorsHeaders(response, allowedOrigin);
	};
}

function isPreflight(request: Request): boolean {
	return (
		request.method === 'OPTIONS' &&
		request.headers.has('Origin') &&
		request.headers.has('Access-Control-Request-Method')
	);
}

function applyCorsHeaders(response: Response, allowedOrigin: string | null): Response {
	const result = new Response(response.body, response);

	result.headers.append('Vary', 'Origin');

	if (allowedOrigin) {
		result.headers.set('Access-Control-Allow-Origin', allowedOrigin);
	}

	return result;
}

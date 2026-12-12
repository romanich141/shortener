import { HttpError } from './error';

export type Params = Record<string, string | undefined>;

export type Handler = (
	request: Request,
	env: Env,
	ctx: ExecutionContext,
	params: Params,
) => Response | Promise<Response>;

type Route = { method: string; pattern: URLPattern; handler: Handler };

export class Router {
	private routes: Route[] = [];

	on(method: string, pathname: string, handler: Handler) {
		const withOptionalSlash = pathname === '/' || pathname.endsWith('/') ? pathname : `${pathname}{/}?`;

		this.routes.push({
			method,
			pattern: new URLPattern({ pathname: withOptionalSlash }),
			handler,
		});
		return this;
	}

	get(pathname: string, handler: Handler) {
		return this.on('GET', pathname, handler);
	}

	post(pathname: string, handler: Handler) {
		return this.on('POST', pathname, handler);
	}

	async handle(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const isHead = request.method === 'HEAD';
		const response = await this.dispatch(request, env, ctx, isHead);

		if (isHead) {
			return new Response(null, {
				status: response.status,
				headers: response.headers,
			});
		}

		return response;
	}

	private async dispatch(
		request: Request,
		env: Env,
		ctx: ExecutionContext,
		isHead: boolean,
	): Promise<Response> {
		const allowed = new Set<string>();

		try {
			for (const route of this.routes) {
				const match = route.pattern.exec(request.url);
				if (!match) {
					continue;
				}

				const methodMatches =
					route.method === request.method || (isHead && route.method === 'GET');

				if (methodMatches) {
					return await route.handler(request, env, ctx, match.pathname.groups);
				}

				allowed.add(route.method);
				if (route.method === 'GET') {
					allowed.add('HEAD');
				}
			}

			if (allowed.size) {
				return Response.json(
					{ error: 'Method not allowed' },
					{ status: 405, headers: { Allow: [...allowed].join(', ') } },
				);
			}

			return Response.json({ error: 'Not found' }, { status: 404 });
		} catch (error) {
			if (error instanceof HttpError) {
				return Response.json(
					{ error: error.message, details: error.details },
					{ status: error.status },
				);
			}

			console.error(error);
			return Response.json({ error: 'Internal server error' }, { status: 500 });
		}
	}
}

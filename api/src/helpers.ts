import * as z from 'zod';
import { HttpError } from './error';
import type { Params } from './router';

export type JsonHandler<Body> = (
	request: Request,
	env: Env,
	ctx: ExecutionContext,
	params: Params,
	body: Body,
) => Response | Promise<Response>;

export const readJson = async (request: Request): Promise<unknown> => {
	const contentType = request.headers.get('Content-Type') || '';
	const mediaType = contentType.split(';')[0].trim().toLowerCase();

	if (mediaType !== 'application/json') {
		throw new HttpError(415, 'Unsupported Content-Type. Expected application/json');
	}

	try {
		const json: unknown = await request.json();
		return json;
	} catch (error) {
		throw new HttpError(400, 'Invalid JSON body', { cause: error });
	}
};

export const withJson =
	<Schema extends z.ZodType>(schema: Schema, handler: JsonHandler<z.infer<Schema>>) =>
	async (request: Request, env: Env, ctx: ExecutionContext, params: Params): Promise<Response> => {
		const json = await readJson(request);
		const result = schema.safeParse(json);

		if (!result.success) {
			throw new HttpError(400, 'Invalid request body', {
				cause: result.error,
				details: z.flattenError(result.error).fieldErrors,
			});
		}

		return handler(request, env, ctx, params, result.data);
	};

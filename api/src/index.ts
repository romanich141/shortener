import { z } from 'zod';

import { withCors } from './cors';
import { Router } from './router';
import {withJson} from './helpers';

const CreateUserSchema = z.object({
	name: z.string().min(1),
	email: z.email(),
});

const router = new Router()
	.get('/', (_, env) => Response.json({ service: env.SERVICE_NAME, version: env.SERVICE_VERSION }))
	.get('/health{/}?', () => Response.json({ ok: true }))
	.post('/echo', withJson(CreateUserSchema, async (request, env, ctx, params, body) => {
		return Response.json({ created: body.email }, { status: 201 });
	}));

const handler = withCors(
	(request, env, ctx) => router.handle(request, env, ctx),
	{
		origins: (env) => env.ALLOWED_ORIGINS,
	}
);

export default {
	fetch: handler,
} satisfies ExportedHandler<Env>;

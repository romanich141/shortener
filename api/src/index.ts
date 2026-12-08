/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

import { withCors } from './cors';
import { Router } from './router';

const router = new Router()
	.get('/', (_, env) => Response.json({ service: env.SERVICE_NAME, version: env.SERVICE_VERSION }))
	.get('/health{/}?', () => Response.json({ ok: true }))

const handler = withCors(
	(request, env, ctx) => router.handle(request, env, ctx),
	{
		origins: (env) => env.ALLOWED_ORIGINS,
	}
);

export default {
	fetch: handler,
} satisfies ExportedHandler<Env>;

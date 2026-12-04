import {
  createContext,
  createRequestHandler,
  RouterContextProvider,
} from "react-router";
// Imported statically so the ~1 MB server build is evaluated while the isolate starts up (Cloudflare does this as early as the TLS handshake) instead of inside the first request's fetch, where it cost the cold request about 20 ms of extra CPU time
import * as build from "virtual:react-router/server-build";

// With middleware enabled, loaders and actions receive a RouterContextProvider rather than a plain load-context object; the Worker's bindings stay reachable through this context
export const cloudflareContext = createContext<{
  env: Env;
  ctx: ExecutionContext;
}>();

const requestHandler = createRequestHandler(build, import.meta.env.MODE);

export default {
  fetch(request, env, ctx) {
    const context = new RouterContextProvider();
    context.set(cloudflareContext, { env, ctx });

    return requestHandler(request, context);
  },
} satisfies ExportedHandler<Env>;

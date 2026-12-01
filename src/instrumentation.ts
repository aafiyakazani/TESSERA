/**
 * Runs for every uncaught server error (pages, route handlers, server actions) and writes one structured
 * line to the server log, so a user-visible "Application error" (which only shows a digest) can be traced.
 * It never logs query strings, headers or cookies.
 */
export async function onRequestError(
  err: unknown,
  request: { path: string; method: string },
  context: { routerKind: string; routePath: string; routeType: string; renderSource?: string },
) {
  const e = err as { message?: string; digest?: string; code?: string; name?: string };
  console.error(JSON.stringify({
    level: "error", at: "request", method: request.method, path: request.path.split("?")[0],
    route: context.routePath, routeType: context.routeType, renderSource: context.renderSource,
    name: e?.name, code: e?.code, digest: e?.digest, message: String(e?.message ?? err).slice(0, 400),
  }));
}

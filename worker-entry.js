import serverEntry from "./dist/server/index.js";

export default {
  async fetch(request, env, ctx) {
    if (typeof serverEntry === "function") {
      return serverEntry(request, env, ctx);
    }
    if (serverEntry && typeof serverEntry.fetch === "function") {
      return serverEntry.fetch(request, env, ctx);
    }
    return new Response("Not Found", { status: 404 });
  },
};

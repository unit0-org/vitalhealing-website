// Runs in front of the static files. Its only job: send www.vitalhealingcoaching.com
// to the bare domain (301, keeps path and query). Everything else is served from dist/.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};

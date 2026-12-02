// Runs in front of the static files. Its only jobs: send http:// to https://, and send
// www.vitalhealingcoaching.com to the bare domain (301, keeps path and query).
// Everything else is served from dist/.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    const www = url.hostname.startsWith('www.');
    if (www || (url.protocol === 'http:' && !isLocal)) {
      if (www) url.hostname = url.hostname.slice(4);
      if (!isLocal) url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};

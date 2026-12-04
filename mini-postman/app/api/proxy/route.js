const METHODS = ['GET', 'POST', 'PUT', 'DELETE'];
const TIMEOUT_MS = 30000;

export async function POST(req) {
  let payload;
  try {
    payload = await req.json();
  } catch {
    return Response.json({ error: 'Request body must be JSON' }, { status: 400 });
  }

  const { method, url, headers = {}, body } = payload;

  if (!METHODS.includes(method)) {
    return Response.json({ error: `Method must be one of ${METHODS.join(', ')}` }, { status: 400 });
  }

  let target;
  try {
    target = new URL(url);
  } catch {
    return Response.json({ error: 'That URL is not valid' }, { status: 400 });
  }
  if (!['http:', 'https:'].includes(target.protocol)) {
    return Response.json({ error: 'Only http and https URLs are supported' }, { status: 400 });
  }

  const started = performance.now();

  try {
    const upstream = await fetch(target, {
      method,
      headers,
      body: method === 'GET' || !body ? undefined : body,
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    const buffer = await upstream.arrayBuffer();

    return Response.json({
      status: upstream.status,
      statusText: upstream.statusText,
      time: Math.round(performance.now() - started),
      size: buffer.byteLength,
      headers: Object.fromEntries(upstream.headers),
      body: new TextDecoder().decode(buffer),
    });
  } catch (err) {
    const message =
      err.name === 'TimeoutError'
        ? `No response after ${TIMEOUT_MS / 1000} seconds`
        : `Could not reach ${target.host} (${err.cause?.code || err.message})`;
    return Response.json({ error: message }, { status: 502 });
  }
}

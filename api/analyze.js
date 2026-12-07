export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { fen, variants = 1, depth = 13 } = req.body || {};
  if (typeof fen !== 'string' || fen.length > 200) {
    return res.status(400).json({ error: 'A valid FEN position is required.' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const upstream = await fetch('https://chess-api.com/v1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fen,
        variants: Math.max(1, Math.min(3, Number(variants) || 1)),
        depth: Math.max(8, Math.min(16, Number(depth) || 13))
      }),
      signal: controller.signal
    });
    const body = await upstream.text();
    res.status(upstream.status);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.send(body);
  } catch (error) {
    const timedOut = error && error.name === 'AbortError';
    return res.status(timedOut ? 504 : 502).json({
      error: timedOut ? 'The chess analysis service timed out.' : 'Could not reach the chess analysis service.'
    });
  } finally {
    clearTimeout(timeout);
  }
}

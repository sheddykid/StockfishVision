function isValidFen(fen) {
  if (typeof fen !== 'string' || fen.length > 200) return false;
  const fields = fen.trim().split(/\s+/);
  if (fields.length !== 6) return false;
  const [placement, activeColor, castling, enPassant, halfmove, fullmove] = fields;
  const ranks = placement.split('/');
  if (ranks.length !== 8) return false;
  let whiteKings = 0, blackKings = 0;
  for (let rankIndex = 0; rankIndex < 8; rankIndex++) {
    let squares = 0;
    for (const symbol of ranks[rankIndex]) {
      if (/^[1-8]$/.test(symbol)) squares += Number(symbol);
      else if (/^[prnbqkPRNBQK]$/.test(symbol)) {
        squares++;
        if (symbol === 'K') whiteKings++;
        if (symbol === 'k') blackKings++;
        if ((symbol === 'P' || symbol === 'p') && (rankIndex === 0 || rankIndex === 7)) return false;
      } else return false;
    }
    if (squares !== 8) return false;
  }
  if (whiteKings !== 1 || blackKings !== 1) return false;
  if (activeColor !== 'w' && activeColor !== 'b') return false;
  if (castling !== '-' && (!/^(K?Q?k?q?)$/.test(castling) || !castling.length)) return false;
  if (enPassant !== '-' && !/^[a-h][36]$/.test(enPassant)) return false;
  if (!/^\d+$/.test(halfmove) || !/^\d+$/.test(fullmove) || Number(fullmove) < 1) return false;
  return true;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  const { fen, variants = 1, depth = 13 } = body;
  if (!isValidFen(fen)) return res.status(400).json({ error: 'A syntactically valid FEN position with one king per side is required.' });

  const requestedVariants = Number(variants), requestedDepth = Number(depth);
  const safeVariants = Number.isFinite(requestedVariants) ? Math.max(1, Math.min(3, Math.round(requestedVariants))) : 1;
  const safeDepth = Number.isFinite(requestedDepth) ? Math.max(8, Math.min(16, Math.round(requestedDepth))) : 13;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const upstream = await fetch('https://chess-api.com/v1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ fen, variants: safeVariants, depth: safeDepth }),
      signal: controller.signal
    });
    const responseText = await upstream.text();
    if (!upstream.ok) return res.status(502).json({ error: 'The chess analysis service returned an error.', upstreamStatus: upstream.status });
    if (!responseText || responseText.length > 250000) return res.status(502).json({ error: 'The chess analysis service returned an invalid response.' });
    let result;
    try { result = JSON.parse(responseText); }
    catch (error) { return res.status(502).json({ error: 'The chess analysis service returned malformed data.' }); }
    return res.status(200).json(result);
  } catch (error) {
    const timedOut = error && error.name === 'AbortError';
    return res.status(timedOut ? 504 : 502).json({ error: timedOut ? 'The chess analysis service timed out.' : 'Could not reach the chess analysis service.' });
  } finally {
    clearTimeout(timeout);
  }
}
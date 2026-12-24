export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const world = req.query.world || 'world_city';
  const host = 'map.evengreen.fun:25568';
  const targetUrl = `http://${host}/maps/${world}/live/players.json`;

  try {
    const response = await fetch(targetUrl, {
      headers: { 'User-Agent': 'Minecraft-GPS-Navigator/1.0' }
    });

    if (!response.ok) {
      throw new Error(`BlueMap status: ${response.status}`);
    }

    const data = await response.json();
    res.setHeader('Cache-Control', 's-maxage=2, stale-while-revalidate');
    return res.status(200).json(data);
  } catch (error) {
    return res.status(502).json({
      error: 'Помилка підключення до BlueMap',
      details: error.message
    });
  }
}

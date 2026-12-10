const { PEOPLE, redis, cleanPicks } = require("./_lib");

// POST /api/vote  {voter, token, picks}  -> grava (ou atualiza) o voto de uma pessoa
// GET  /api/vote?voter=&token=           -> devolve os votos já enviados por este aparelho
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      const { voter, token } = req.query || {};
      if (!PEOPLE.includes(voter)) return res.status(400).json({ error: "Nome inválido" });
      const raw = await redis("HGET", "votes", voter);
      const v = raw ? JSON.parse(raw) : null;
      if (!v || v.token !== token) return res.status(404).json({ error: "Nada encontrado" });
      return res.json({ picks: v.picks });
    }
    if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido" });

    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const { voter, token } = body;
    if (!PEOPLE.includes(voter)) return res.status(400).json({ error: "Escolha seu nome na lista" });
    if (typeof token !== "string" || token.length < 8 || token.length > 100)
      return res.status(400).json({ error: "Aparelho não identificado" });
    const picks = cleanPicks(body.picks);
    if (!Object.keys(picks).length) return res.status(400).json({ error: "Nenhum voto marcado" });

    const prev = await redis("HGET", "votes", voter);
    if (prev && JSON.parse(prev).token !== token)
      return res.status(409).json({ error: "Esse nome já votou em outro aparelho. Se foi engano, fale com a organização." });

    await redis("HSET", "votes", voter, JSON.stringify({ token, picks, at: Date.now() }));
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Erro no servidor" });
  }
};

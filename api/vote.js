const { PEOPLE, sheets, cleanPicks, fix } = require("./_lib");

// POST /api/vote  {voter, token, picks}  -> grava (ou atualiza) o voto de uma pessoa na planilha
// GET  /api/vote?voter=&token=           -> devolve os votos já enviados por este aparelho
// Votação encerrada em 11/12/2026: novos votos são recusados.
const CLOSED = true;

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      const { token } = req.query || {};
      const voter = fix((req.query || {}).voter);
      if (!PEOPLE.includes(voter)) return res.status(400).json({ error: "Nome inválido" });
      const j = await sheets("get", { voter, token: String(token || "") });
      if (!j.picks) return res.status(404).json({ error: "Nada encontrado" });
      return res.json({ picks: j.picks });
    }
    if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido" });
    if (CLOSED) return res.status(403).json({ error: "A votação foi encerrada." });

    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const { token } = body;
    const voter = fix(body.voter);
    if (!PEOPLE.includes(voter)) return res.status(400).json({ error: "Escolha seu nome na lista" });
    if (typeof token !== "string" || token.length < 8 || token.length > 100)
      return res.status(400).json({ error: "Aparelho não identificado" });
    const picks = cleanPicks(body.picks);
    if (!Object.keys(picks).length) return res.status(400).json({ error: "Nenhum voto marcado" });

    const j = await sheets("vote", { voter, token, picks });
    if (j.error === "taken")
      return res.status(409).json({ error: "Esse nome já votou em outro aparelho. Se foi engano, fale com a organização." });
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Erro no servidor" });
  }
};

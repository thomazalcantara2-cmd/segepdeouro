const { redis } = require("./_lib");

// GET /api/results com o cabeçalho x-admin-key = variável ADMIN_KEY do Vercel.
// Devolve só as escolhas, sem dizer quem votou em quem.
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const key = process.env.ADMIN_KEY;
  if (!key) return res.status(500).json({ error: "Defina ADMIN_KEY no Vercel" });
  if (req.headers["x-admin-key"] !== key) return res.status(401).json({ error: "Senha incorreta" });
  try {
    const vals = (await redis("HVALS", "votes")) || [];
    const votes = vals.map((v) => JSON.parse(v).picks).sort(() => Math.random() - 0.5);
    return res.json({ votes });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};

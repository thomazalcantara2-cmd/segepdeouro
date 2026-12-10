// Funções compartilhadas pela API de votação (arquivos com "_" não viram rotas no Vercel).
// Os votos ficam na planilha Google "Troféu SEGEP 2026 – Votos", via o Apps Script em google-apps-script/Code.gs.
const PEOPLE = ["Víviam Minervino", "Nayane Alves", "Anita dos Santos", "Robson Bartolomeu", "Antonio Augusto", "Lucas Tavares", "Eduardo Rodrigues", "Alinne", "Marta Lívia", "Suzy Dornelas", "Paloma", "Rosileide da Silva", "Maria Eduarda (Duda)", "Matheus Rannieri", "Thomaz de Alcântara", "Larissa Thaynna", "Hiago", "Silvia Maria", "Emille Lira", "Esther", "Priscila", "Jéssika Pereira", "Lucas Antonino", "Diego Clebson", "Alessandra Nefertiti (Neffer)", "Wil", "Ana Paula (Paulinha)", "Sandra Mota", "Gizelma Gonçalves", "Marcelo Henrique", "Luiz Carlos (Bayma)", "Yalaney Filgueira (Yala)", "João Rodrigues", "Diego Vital", "Sandra Lúcia"];
const NCATS = 15;

// Nomes corrigidos depois que a votação começou: o antigo é convertido no novo.
const ALIASES = { "Suzi Gomes": "Suzy Dornelas" };
const fix = (n) => (typeof n === "string" && ALIASES[n]) || n;

const SHEETS_URL = process.env.SHEETS_URL;
const SHEETS_SECRET = process.env.SHEETS_SECRET || ""; // opcional

// Chama o Apps Script da planilha. action: "vote" | "get" | "all".
async function sheets(action, data = {}) {
  if (!SHEETS_URL) throw new Error("Planilha de votos não configurada no Vercel");
  const r = await fetch(SHEETS_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...data, action, secret: SHEETS_SECRET }),
    redirect: "follow",
  });
  const text = await r.text();
  let j;
  try { j = JSON.parse(text); } catch { throw new Error("Resposta inválida da planilha"); }
  if (j.error === "Acesso negado")
    throw new Error("Acesso negado: a senha SHEETS_SECRET do Vercel não bate com o SEGREDO do script (ou o script não foi reimplantado)");
  if (j.error && j.error !== "taken") throw new Error(j.error);
  return j;
}

function cleanPicks(raw) {
  const out = {};
  if (!raw || typeof raw !== "object") return out;
  for (let i = 1; i <= NCATS; i++) {
    const v = fix(raw["c" + i]);
    if (typeof v === "string" && PEOPLE.includes(v)) out["c" + i] = v;
  }
  return out;
}

module.exports = { PEOPLE, sheets, cleanPicks, fix };

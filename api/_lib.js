// Funções compartilhadas pela API de votação (arquivos com "_" não viram rotas no Vercel).
const PEOPLE = ["Víviam Minervino", "Nayane Alves", "Anita dos Santos", "Robson Bartolomeu", "Antonio Augusto", "Lucas Tavares", "Eduardo Rodrigues", "Alinne", "Marta Lívia", "Suzi Gomes", "Paloma", "Rosileide da Silva", "Hélio", "Heitor", "Maria Eduarda (Duda)", "Matheus Rannieri", "Thomaz de Alcântara", "Larissa Thaynna", "Hiago", "Silvia Maria", "Emille Lira", "Esther", "Priscila", "Jéssika Pereira", "Lucas Antonino", "Diego Clebson", "Alessandra Nefertiti (Neffer)", "Wil", "Ana Paula (Paulinha)", "Sandra de Souza", "Gizelma Gonçalves", "Marcelo Henrique", "Luiz Carlos (Bayma)", "Yalaney Filgueira (Yala)", "João Rodrigues", "Diego Vital", "Sandra Lúcia", "Iago (Rarotec)"];
const NCATS = 13;

const URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(...cmd) {
  if (!URL || !TOKEN) throw new Error("Banco de votos não configurado no Vercel");
  const r = await fetch(URL, {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

function cleanPicks(raw) {
  const out = {};
  if (!raw || typeof raw !== "object") return out;
  for (let i = 1; i <= NCATS; i++) {
    const v = raw["c" + i];
    if (typeof v === "string" && PEOPLE.includes(v)) out["c" + i] = v;
  }
  return out;
}

module.exports = { PEOPLE, redis, cleanPicks };

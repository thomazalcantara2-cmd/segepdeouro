/**
 * Troféu SEGEP 2026 – ponte entre o site (Vercel) e a planilha de votos.
 *
 * Como instalar (uma vez só):
 * 1. Na planilha "Troféu SEGEP 2026 – Votos", abra Extensões > Apps Script.
 * 2. Apague o que estiver lá e cole este arquivo inteiro.
 *    Opcional: coloque uma senha em SEGREDO (a mesma vai na variável SHEETS_SECRET do Vercel).
 *    Deixando SEGREDO vazio, a senha não é exigida.
 * 3. Clique em Implantar > Nova implantação > tipo "App da Web".
 *    Executar como: Eu. Quem pode acessar: Qualquer pessoa. Clique em Implantar e autorize.
 * 4. Copie a URL do app da Web (termina em /exec) para a variável SHEETS_URL do Vercel.
 */
const SEGREDO = '';
const NCATS = 14;

function doPost(e) {
  let out;
  try {
    const req = JSON.parse(e.postData.contents || '{}');
    if (SEGREDO && req.secret !== SEGREDO) throw new Error('Acesso negado');
    const sh = SpreadsheetApp.getActive().getSheetByName('Votos');
    if (req.action === 'all') out = { votes: allVotes(sh) };
    else if (req.action === 'get') out = getVote(sh, req.voter, req.token);
    else if (req.action === 'vote') out = saveVote(sh, req.voter, req.token, req.picks || {});
    else throw new Error('Ação inválida');
  } catch (err) {
    out = { error: String(err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function rows(sh) {
  const last = sh.getLastRow();
  return last < 2 ? [] : sh.getRange(2, 1, last - 1, 3 + NCATS).getValues();
}

function findRow(data, voter) {
  for (let i = 0; i < data.length; i++) if (data[i][1] === voter) return i;
  return -1;
}

function picksOf(row) {
  const p = {};
  for (let i = 0; i < NCATS; i++) if (row[3 + i]) p['c' + (i + 1)] = row[3 + i];
  return p;
}

function getVote(sh, voter, token) {
  const data = rows(sh), i = findRow(data, voter);
  if (i < 0 || data[i][2] !== token) return { picks: null };
  return { picks: picksOf(data[i]) };
}

function saveVote(sh, voter, token, picks) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const data = rows(sh), i = findRow(data, voter);
    if (i >= 0 && data[i][2] !== token) return { error: 'taken' };
    const row = [new Date(), voter, token];
    for (let c = 1; c <= NCATS; c++) row.push(picks['c' + c] || '');
    const r = i >= 0 ? i + 2 : Math.max(sh.getLastRow(), 1) + 1;
    sh.getRange(r, 1, 1, row.length).setNumberFormat('@').setValues([row]);
    sh.getRange(r, 1).setNumberFormat('dd/mm/yyyy hh:mm');
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function allVotes(sh) {
  return rows(sh).filter(r => r[1]).map(picksOf);
}

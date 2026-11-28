import { replaceState } from './store.js';

export function exportTransactionsCsv(state) {
  const envMap = new Map(state.envelopes.map((e) => [e.id, e.name]));
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['Date', 'Type', 'Merchant', 'Envelope', 'Amount', 'Note'].map(esc).join(',')];
  for (const tx of state.transactions) {
    rows.push([tx.date, tx.type, tx.merchant, envMap.get(tx.envelopeId) || tx.envelopeId, tx.amount.toFixed(2), tx.note].map(esc).join(','));
  }
  return rows.join('\n');
}

export function exportSnapshotJson(state) {
  return JSON.stringify(state, null, 2);
}

export function importSnapshotJson(text) {
  const parsed = JSON.parse(text);
  if (!parsed || !Array.isArray(parsed.envelopes) || !Array.isArray(parsed.transactions)) {
    throw new Error('Invalid Tallymark backup file.');
  }
  replaceState(parsed);
}

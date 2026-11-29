import { replaceWorkspace } from '../store/budget-store.js';

export function exportTransactionsCsv(monthState) {
  const envMap = new Map(monthState.envelopes.map((e) => [e.id, e.name]));
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['Date', 'Type', 'Merchant', 'Envelope', 'Amount', 'Note'].map(esc).join(',')];
  for (const tx of monthState.transactions) {
    rows.push([
      tx.date,
      tx.type,
      tx.merchant,
      envMap.get(tx.envelopeId) || tx.envelopeId,
      tx.amount.toFixed(2),
      tx.note,
    ].map(esc).join(','));
  }
  return rows.join('\n');
}

export function exportFullYearCsv(workspace) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['Month', 'Date', 'Type', 'Merchant', 'Envelope', 'Amount', 'Note'].map(esc).join(',')];
  for (const key of Object.keys(workspace.months).sort()) {
    const m = workspace.months[key];
    const envMap = new Map(m.envelopes.map((e) => [e.id, e.name]));
    for (const tx of m.transactions) {
      rows.push([key, tx.date, tx.type, tx.merchant, envMap.get(tx.envelopeId) || tx.envelopeId, tx.amount.toFixed(2), tx.note].map(esc).join(','));
    }
  }
  return rows.join('\n');
}

export function exportWorkspaceJson(workspace) {
  return JSON.stringify(workspace, null, 2);
}

export function importWorkspaceJson(text) {
  const parsed = JSON.parse(text);
  if (!parsed || !parsed.months || !parsed.months['2026-11']) {
    throw new Error('Invalid Tallymark backup file.');
  }
  replaceWorkspace(parsed);
}

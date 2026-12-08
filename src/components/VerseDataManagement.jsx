import { useState } from 'react';
import VerseButton from './VerseButton.jsx';
import VerseDialog from './VerseDialog.jsx';
import { BACKUP_LIMIT, createBackupService, parseBackup } from '../services/storage/backup.js';
import { useStorageScope } from '../services/storage/StorageScope.jsx';

function download(text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `IdleVerse-backup-${new Date().toISOString().slice(0,10)}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function VerseDataManagement({ onClose, beforeReplace = () => {}, getService: suppliedService, downloadFile = download, reload = () => window.location.reload() }) {
  const scope = useStorageScope();
  const getService = suppliedService ?? (async () => createBackupService({ database: await scope.database(), storage: scope.storage, flush: () => scope.preferences.flush() }));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [information, setInformation] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [backup, setBackup] = useState(null);
  async function run(action, success) {
    setBusy(true);
    setMessage(null);
    try { await action(); if (success) setMessage({ text: success }); }
    catch (error) { setMessage({ error: true, text: error?.message || 'Unable to complete the storage operation.' }); }
    finally { setBusy(false); }
  }
  function selectFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBackup(null);
    setConfirmation(null);
    void run(async () => {
      if (file.size > BACKUP_LIMIT) throw new Error('Backup exceeds the 20 MiB limit.');
      const text = await file.text();
      const parsed = parseBackup(text);
      setBackup({ text, name: file.name, count: Object.values(parsed.tables).reduce((total, rows) => total + rows.length, 0) });
      setConfirmation('restore');
    });
  }
  function apply() {
    void run(async () => {
      const service = await getService();
      await beforeReplace();
      if (confirmation === 'restore' && backup) await service.restore(backup.text);
      else if (confirmation === 'reset') await service.reset();
      else return;
      setConfirmation(null);
      reload();
    });
  }
  const close = () => { if (!busy) onClose(); };
  return <VerseDialog title="Data management" description="Export or restore local data for the current guest or account only. Close other IdleVerse tabs before restoring or resetting. Backups are unencrypted JSON files (up to 20 MiB)." onClose={close}
    actions={<VerseButton variant="primary" data-iv-initial-focus disabled={busy} onClick={close}>Done</VerseButton>}>
    <div className="iv-data-row"><div><strong>Export backup</strong><p>Save preferences, favorites, history, drafts, statistics and supported database records.</p></div><VerseButton variant="secondary" disabled={busy || !!confirmation} onClick={() => void run(async () => downloadFile(await (await getService()).exportBackup()), 'Backup download started.')}>Export backup</VerseButton></div>
    <div className="iv-data-row"><div><strong>Import backup</strong><p>Choose an IdleVerse JSON file to review before replacing your current data.</p></div><input aria-label="Choose backup file" type="file" accept=".json,application/json" disabled={busy || !!confirmation} onChange={selectFile} /></div>
    <div className="iv-data-row"><div><strong>Storage information</strong><p>IdleVerse-specific key and record counts; database bytes are not estimated.</p></div><VerseButton variant="secondary" disabled={busy || !!confirmation} onClick={() => void run(async () => setInformation(await (await getService()).information()))}>Inspect storage</VerseButton></div>
    {information && <div className="iv-info-panel"><strong>Local storage summary</strong><div>{information.localKeys} local keys · {information.localBytes.toLocaleString()} serialized bytes · {information.databaseRecords} database records</div></div>}
    <div className="iv-data-row"><div><strong>Reset application data</strong><p>Clear only the current guest or account data from this browser. Other accounts and PGDevHouse data are not targeted.</p></div><VerseButton variant="secondary" disabled={busy || !!confirmation} onClick={() => { setConfirmation('reset'); setMessage(null); }}>Reset application data…</VerseButton></div>
    {confirmation && <div className="iv-data-confirm"><strong>{confirmation === 'reset' ? 'Reset current local profile?' : 'Replace current IdleVerse data?'}</strong><p>{confirmation === 'reset' ? 'Your saved preferences, progress and statistics will be removed. The page will reload.' : `Restore ${backup.name} (${backup.count} database records). This replaces current data, not merges it. The page will reload.`}</p><div className="iv-data-actions"><VerseButton variant="secondary" disabled={busy} onClick={() => { setConfirmation(null); setBackup(null); }}>Cancel</VerseButton><VerseButton variant="primary" disabled={busy} onClick={apply}>{confirmation === 'reset' ? 'Confirm reset' : 'Confirm restore'}</VerseButton></div></div>}
    {busy && <p role="status">Working with local storage…</p>}
    {message && <p role={message.error ? 'alert' : 'status'}>{message.text}</p>}
  </VerseDialog>;
}

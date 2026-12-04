import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileUp,
  HardDriveDownload,
  ClipboardPaste,
} from 'lucide-react';
import { Language, SystemState } from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import {
  BackupPreviewInfo,
  copyTextToClipboard,
  downloadBackupJsonFile,
  encodeBackupCode,
  parseBackupInput,
} from '@/src/utils/backup';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { ActionButton } from '@/src/components/ui/ActionButton';

interface BackupRestoreCardProps {
  state: SystemState;
  language: Language;
  onRestoreBackup: (restored: SystemState) => void;
}

export function BackupRestoreCard({
  state,
  language,
  onRestoreBackup,
}: BackupRestoreCardProps) {
  const t = getTranslations(language);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [exportMessage, setExportMessage] = useState<{
    tone: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteValue, setPasteValue] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingRestore, setPendingRestore] = useState<{
    state: SystemState;
    preview: BackupPreviewInfo;
  } | null>(null);

  const handleDownloadJson = async () => {
    setExportMessage(null);
    const ok = await downloadBackupJsonFile(state);
    setExportMessage(
      ok
        ? { tone: 'ok', text: t.backup.exportedFileFeedback }
        : { tone: 'err', text: t.backup.exportFailed }
    );
  };

  const handleCopyCode = async () => {
    setExportMessage(null);
    const code = encodeBackupCode(state);
    const ok = await copyTextToClipboard(code);
    setExportMessage(
      ok
        ? { tone: 'ok', text: t.backup.copiedFeedback }
        : { tone: 'err', text: t.backup.exportFailed }
    );
  };

  const evaluateRawBackup = (rawText: string) => {
    setImportError(null);
    const result = parseBackupInput(rawText);
    if (!result.ok) {
      setPendingRestore(null);
      setImportError(
        result.errorCode === 'corrupted'
          ? t.backup.corruptedChecksum
          : t.backup.invalidBackup
      );
      return;
    }
    setPendingRestore({
      state: result.state,
      preview: result.preview,
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      evaluateRawBackup(text);
    } catch {
      setImportError(t.backup.invalidBackup);
    }
  };

  const handleConfirmRestore = () => {
    if (!pendingRestore) return;
    onRestoreBackup(pendingRestore.state);
    setPendingRestore(null);
    setPasteValue('');
    setPasteOpen(false);
    setImportError(null);
  };

  return (
    <SystemCard>
      <div className="flex items-center gap-2 mb-1">
        <HardDriveDownload
          size={18}
          strokeWidth={1.75}
          className="text-[var(--sys-accent-text)] shrink-0"
        />
        <h2 className="text-[16px] font-bold text-slate-900 dark:text-[#F0F7FF]">
          {t.backup.title}
        </h2>
      </div>
      <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
        {t.backup.desc}
      </p>

      {/* Export Section */}
      <div className="space-y-2 pb-3.5 border-b border-slate-200/80 dark:border-white/[0.06]">
        <div className="text-[12px] font-semibold text-slate-700 dark:text-[var(--sys-accent-text)]">
          {t.backup.exportSection}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <ActionButton
            size="sm"
            variant="primary"
            fullWidth
            onClick={handleDownloadJson}
          >
            <Download size={15} strokeWidth={1.75} />
            <span>{t.backup.downloadBtn}</span>
          </ActionButton>
          <ActionButton
            size="sm"
            variant="secondary"
            fullWidth
            onClick={handleCopyCode}
          >
            <ClipboardCopy size={15} strokeWidth={1.75} />
            <span>{t.backup.copyCodeBtn}</span>
          </ActionButton>
        </div>

        {exportMessage && (
          <div
            className={`mt-1.5 flex items-start gap-2 text-[12px] font-medium p-2.5 rounded-[4px] border ${
              exportMessage.tone === 'ok'
                ? 'border-[rgba(var(--sys-accent-rgb),0.4)] bg-[rgba(var(--sys-accent-rgb),0.08)] text-[var(--sys-accent-text)]'
                : 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444]'
            }`}
          >
            {exportMessage.tone === 'ok' ? (
              <CheckCircle2 size={15} strokeWidth={1.75} className="shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle size={15} strokeWidth={1.75} className="shrink-0 mt-0.5" />
            )}
            <span>{exportMessage.text}</span>
          </div>
        )}
      </div>

      {/* Import Section */}
      <div className="pt-3.5 space-y-2.5">
        <div className="text-[12px] font-semibold text-slate-700 dark:text-[var(--sys-accent-text)]">
          {t.backup.importSection}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          className="hidden"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <ActionButton
            size="sm"
            variant="secondary"
            fullWidth
            onClick={() => fileInputRef.current?.click()}
          >
            <FileUp size={15} strokeWidth={1.75} />
            <span>{t.backup.uploadFileBtn}</span>
          </ActionButton>

          <ActionButton
            size="sm"
            variant={pasteOpen ? 'primary' : 'secondary'}
            fullWidth
            onClick={() => {
              setPasteOpen((o) => !o);
              setImportError(null);
            }}
          >
            <ClipboardPaste size={15} strokeWidth={1.75} />
            <span>{t.backup.pasteCodeBtn}</span>
          </ActionButton>
        </div>

        {pasteOpen && (
          <div className="space-y-2 pt-1">
            <textarea
              rows={3}
              value={pasteValue}
              onChange={(e) => {
                setPasteValue(e.target.value);
                setImportError(null);
              }}
              placeholder={t.backup.pastePlaceholder}
              className="w-full p-2.5 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[#040B1A] text-[12px] font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
            />
            <ActionButton
              size="sm"
              variant="primary"
              fullWidth
              disabled={!pasteValue.trim()}
              onClick={() => evaluateRawBackup(pasteValue)}
            >
              {t.backup.restorePreviewBtn}
            </ActionButton>
          </div>
        )}

        {importError && (
          <div className="flex items-start gap-2 text-[12px] font-medium p-2.5 rounded-[4px] border border-[#EF4444]/40 bg-[#EF4444]/10 text-[#DC2626] dark:text-[#FCA5A5]">
            <AlertTriangle size={15} strokeWidth={1.75} className="shrink-0 mt-0.5" />
            <span>{importError}</span>
          </div>
        )}

        {pendingRestore && (
          <div className="p-3 rounded-[4px] border border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.1)] space-y-2.5">
            <div className="text-[13px] font-bold text-slate-900 dark:text-[#F0F7FF]">
              {t.backup.confirmTitle}
            </div>
            <p className="text-[12px] text-slate-700 dark:text-slate-200 leading-relaxed">
              {t.backup.confirmMessage(
                pendingRestore.preview.level,
                pendingRestore.preview.currentStreak,
                pendingRestore.preview.gold,
                pendingRestore.preview.name
              )}
            </p>
            <div className="flex items-center gap-2">
              <ActionButton
                size="sm"
                variant="primary"
                className="flex-1"
                onClick={handleConfirmRestore}
              >
                {t.backup.confirmOverwriteBtn}
              </ActionButton>
              <ActionButton
                size="sm"
                variant="secondary"
                onClick={() => setPendingRestore(null)}
              >
                {t.common.cancel}
              </ActionButton>
            </div>
          </div>
        )}
      </div>
    </SystemCard>
  );
}

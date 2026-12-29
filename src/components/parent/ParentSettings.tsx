import React, { useRef, useState } from 'react';
import { CheckCircle2, Download, KeyRound, Upload, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getLocalDateString } from '../../utils/streak';

export const ParentSettings: React.FC = () => {
  const {
    parentState: state,
    updateStudentName,
    updateParentPin,
    exportBackupJson,
    importBackupJson,
  } = useApp();

  const [studentName, setStudentName] = useState(state.settings.studentName);
  const [nameSaved, setNameSaved] = useState(false);

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinFeedback, setPinFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [backupFeedback, setBackupFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) return;
    updateStudentName(studentName.trim());
    setNameSaved(true);
    window.setTimeout(() => setNameSaved(false), 2000);
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPin !== state.settings.parentPin) {
      setPinFeedback({ ok: false, msg: '현재 PIN 번호가 일치하지 않아요.' });
      return;
    }
    if (!/^\d{4}$/.test(newPin)) {
      setPinFeedback({ ok: false, msg: '새 PIN은 숫자 4자리로 입력해 주세요.' });
      return;
    }
    if (newPin !== confirmPin) {
      setPinFeedback({ ok: false, msg: '새 PIN 확인 번호가 서로 달라요.' });
      return;
    }
    updateParentPin(newPin);
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setPinFeedback({ ok: true, msg: 'PIN 번호가 안전하게 변경되었어요!' });
  };

  const handleExport = () => {
    try {
      const json = exportBackupJson();
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `aj-english-backup-${getLocalDateString()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setBackupFeedback({ ok: true, msg: '학습 기록 JSON 파일이 다운로드되었어요!' });
    } catch {
      setBackupFeedback({ ok: false, msg: '백업 파일 생성 중 오류가 발생했어요.' });
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importBackupJson(text);
      setBackupFeedback({ ok: true, msg: '백업 데이터에서 학습 기록을 성공적으로 복원했어요!' });
    } catch (err) {
      setBackupFeedback({
        ok: false,
        msg: err instanceof Error ? err.message : '파일 복원에 실패했어요.',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Student Name Setting */}
      <form onSubmit={handleSaveName} className="soft-card rounded-3xl p-5 space-y-3">
        <h2 className="text-base font-extrabold text-ink-900 flex items-center gap-2">
          <User className="w-4 h-4 text-berry-500" />
          <span>학생 이름 설정</span>
        </h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            maxLength={20}
            className="flex-1 h-12 px-4 rounded-2xl bg-cream-50 border border-cream-200 text-sm font-bold focus:outline-none focus:border-lavender-500"
          />
          <button
            type="submit"
            className="tap-btn h-12 px-5 rounded-2xl bg-berry-500 text-white text-sm font-extrabold cursor-pointer"
          >
            저장
          </button>
        </div>
        {nameSaved && (
          <p className="text-xs font-bold text-mint-600 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> 이름이 저장되어 앱 제목과 인사말에 반영되었어요!
          </p>
        )}
      </form>

      {/* PIN Change */}
      <form onSubmit={handleChangePin} className="soft-card rounded-3xl p-5 space-y-3">
        <h2 className="text-base font-extrabold text-ink-900 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-lavender-500" />
          <span>부모님 모드 PIN 변경 (4자리 숫자)</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="현재 PIN (초기: 0000)"
            value={currentPin}
            onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            className="h-12 px-3.5 rounded-2xl bg-cream-50 border border-cream-200 text-sm font-bold focus:outline-none focus:border-lavender-500"
          />
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="새 PIN 4자리"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            className="h-12 px-3.5 rounded-2xl bg-cream-50 border border-cream-200 text-sm font-bold focus:outline-none focus:border-lavender-500"
          />
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="새 PIN 확인"
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            className="h-12 px-3.5 rounded-2xl bg-cream-50 border border-cream-200 text-sm font-bold focus:outline-none focus:border-lavender-500"
          />
        </div>

        {pinFeedback && (
          <p className={`text-xs font-bold ${pinFeedback.ok ? 'text-mint-600' : 'text-red-500'}`}>
            {pinFeedback.msg}
          </p>
        )}

        <button
          type="submit"
          className="tap-btn h-11 px-5 rounded-2xl bg-lavender-500 text-white text-xs font-extrabold cursor-pointer"
        >
          PIN 번호 변경
        </button>
      </form>

      {/* JSON Backup & Restore */}
      <div className="soft-card rounded-3xl p-5 space-y-3">
        <h2 className="text-base font-extrabold text-ink-900">학습 기록 JSON 백업 및 복원</h2>
        <p className="text-xs text-ink-500 leading-relaxed">
          기기를 바꾸거나 브라우저 캐시를 정리하기 전에 JSON 파일로 백업해 두면 모든 학습 기록,
          코인, 배지, 쿠폰 내역을 그대로 복원할 수 있어요.
        </p>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            id="backup-export-btn"
            onClick={handleExport}
            className="tap-btn flex-1 min-w-[140px] h-12 px-4 rounded-2xl bg-ink-900 text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>JSON 백업 저장</span>
          </button>

          <button
            type="button"
            id="backup-import-btn"
            onClick={() => fileInputRef.current?.click()}
            className="tap-btn flex-1 min-w-[140px] h-12 px-4 rounded-2xl bg-white border-2 border-lavender-200 text-lavender-600 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>JSON 백업 복원</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {backupFeedback && (
          <p className={`text-xs font-bold ${backupFeedback.ok ? 'text-mint-600' : 'text-red-500'}`}>
            {backupFeedback.msg}
          </p>
        )}
      </div>
    </div>
  );
};

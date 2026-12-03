'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CreateForm() {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) { setError('이름을 적어주세요'); return; }
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/houses', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: n }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '서랍 집을 만들지 못했어요');
      router.push(`/h/${data.id}`);
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : '서랍 집을 만들지 못했어요. 잠시 후 다시 해 주세요');
    }
  }

  return (
    <form className="paper" onSubmit={submit}>
      <label className="qday" htmlFor="owner-name">친구들이 부를 내 이름</label>
      <input id="owner-name" className="field" type="text" maxLength={12} placeholder="예: 하은" value={name} onChange={e => setName(e.target.value)} autoComplete="nickname" />
      {error && <p className="hint" role="alert" style={{ color: 'var(--wood)', textAlign: 'left' }}>{error}</p>}
      <button type="submit" className="primary" disabled={busy}>{busy ? '만드는 중…' : '내 서랍 집 만들기'}</button>
      <p className="hint">로그인 없이 바로 만들어져요. 이 기기에서 내 서랍을 열 수 있어요.</p>
    </form>
  );
}

import { useEffect, useRef } from 'react';

export default function PinInput({ length = 4, value = '', onChange }) {
  const refs = useRef([]);

  useEffect(() => {
    // ensure refs array length
    refs.current = refs.current.slice(0, length);
  }, [length]);

  const focusIndex = (index) => {
    const el = refs.current[index];
    if (el) el.focus();
  };

  const handleChange = (index, e) => {
    const ch = e.target.value.replace(/\D/g, '').slice(-1) || '';
    const arr = value.split('').slice(0, length);
    arr[index] = ch;
    const next = arr.join('').padEnd(length, '');
    onChange(next);
    if (ch && index < length - 1) focusIndex(index + 1);
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (value[index]) {
        // clear current
        const arr = value.split('');
        arr[index] = '';
        onChange(arr.join(''));
      } else if (index > 0) {
        focusIndex(index - 1);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      focusIndex(index - 1);
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      focusIndex(index + 1);
    }
  };

  return (
    <div className="flex gap-3">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={value[i] || ''}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className="w-14 rounded-xl border border-slate-200 bg-slate-50 px-0 py-3 text-center text-lg font-semibold outline-none focus:border-sky-300"
          aria-label={`PIN digit ${i + 1}`}
        />
      ))}
    </div>
  );
}

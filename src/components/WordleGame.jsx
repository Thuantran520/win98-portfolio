import { useCallback, useEffect, useState } from 'react';

const WORDS = [
  { word: 'REACT', hint: 'Thư viện UI JavaScript của Meta dùng để build portfolio này' },
  { word: 'STACK', hint: 'Cấu trúc dữ liệu vào sau ra trước (LIFO)' },
  { word: 'QUEUE', hint: 'Cấu trúc dữ liệu vào trước ra trước (FIFO)' },
  { word: 'LINUX', hint: 'Hệ điều hành mã nguồn mở nổi tiếng cho dev & server' },
  { word: 'ARRAY', hint: 'Mảng lưu trữ phần tử liên tiếp trong bộ nhớ' },
  { word: 'CACHE', hint: 'Bộ nhớ đệm giúp tăng tốc độ truy xuất dữ liệu' },
  { word: 'DEBUG', hint: 'Quá trình tìm và sửa lỗi trong mã nguồn' },
  { word: 'FETCH', hint: 'API trình duyệt dùng để gọi HTTP request' },
  { word: 'GRAPH', hint: 'Cấu trúc dữ liệu gồm các đỉnh và cạnh trong DSA' },
  { word: 'PIXEL', hint: 'Điểm ảnh nhỏ nhất trên màn hình CRT' },
  { word: 'PROXY', hint: 'Máy chủ trung gian chuyển tiếp kết nối mạng' },
  { word: 'QUERY', hint: 'Câu truy vấn dữ liệu trong cơ sở dữ liệu' },
  { word: 'ROUTE', hint: 'Định tuyến đường dẫn trong ứng dụng Web' },
  { word: 'SHELL', hint: 'Giao diện dòng lệnh để tương tác với hệ điều hành' },
  { word: 'STATE', hint: 'Trạng thái dữ liệu quyết định giao diện trong React' },
  { word: 'TOKEN', hint: 'Chuỗi mã hóa dùng để xác thực người dùng' },
  { word: 'MERGE', hint: 'Lệnh Git dùng để gộp nhánh code' },
  { word: 'CLASS', hint: 'Bản thiết kế đối tượng trong lập trình hướng đối tượng' },
  { word: 'CONST', hint: 'Từ khóa khai báo hằng số trong JavaScript / C++' },
  { word: 'ASYNC', hint: 'Từ khóa khai báo hàm bất đồng bộ trong JS / Rust' },
  { word: 'LOGIC', hint: 'Tư duy suy luận cốt lõi của lập trình viên' },
  { word: 'FRAME', hint: 'Một khung hình hiển thị trong game hoặc 3D' },
];

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DEL'],
];

const STREAK_KEY = 'win98_wordle_streak';

function pickRandomWord(excludeWord = '') {
  const pool = WORDS.filter((w) => w.word !== excludeWord);
  return pool[Math.floor(Math.random() * pool.length)];
}

function evaluateGuess(guess, target) {
  const res = Array(5).fill('absent');
  const remaining = target.split('');

  for (let i = 0; i < 5; i++) {
    if (guess[i] === target[i]) {
      res[i] = 'correct';
      remaining[i] = null;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] === 'correct') continue;
    const idx = remaining.indexOf(guess[i]);
    if (idx !== -1) {
      res[i] = 'present';
      remaining[idx] = null;
    }
  }
  return res;
}

const TILE_BG = {
  correct: '#16a34a',
  present: '#ca8a04',
  absent: '#52525b',
};

export default function WordleGame({ isActive = true }) {
  const [targetObj, setTargetObj] = useState(() => pickRandomWord());
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState('');
  const [status, setStatus] = useState('playing'); // 'playing' | 'won' | 'lost'
  const [showHint, setShowHint] = useState(false);
  const [message, setMessage] = useState('');
  const [streak, setStreak] = useState(() => Number(localStorage.getItem(STREAK_KEY) || 0));

  const startNewWord = useCallback(() => {
    setTargetObj((prev) => pickRandomWord(prev.word));
    setGuesses([]);
    setCurrent('');
    setStatus('playing');
    setShowHint(false);
    setMessage('');
  }, []);

  const handleKey = useCallback(
    (key) => {
      if (status !== 'playing') {
        if (key === 'ENTER') startNewWord();
        return;
      }

      if (key === 'DEL' || key === 'BACKSPACE') {
        setCurrent((c) => c.slice(0, -1));
        setMessage('');
        return;
      }

      if (key === 'ENTER') {
        if (current.length < 5) {
          setMessage('Cần nhập đủ 5 chữ cái!');
          return;
        }
        const evals = evaluateGuess(current, targetObj.word);
        const nextGuesses = [...guesses, { word: current, evals }];
        setGuesses(nextGuesses);
        setCurrent('');
        setMessage('');

        if (current === targetObj.word) {
          setStatus('won');
          setStreak((s) => {
            const next = s + 1;
            localStorage.setItem(STREAK_KEY, String(next));
            return next;
          });
        } else if (nextGuesses.length >= 6) {
          setStatus('lost');
          setStreak(0);
          localStorage.setItem(STREAK_KEY, '0');
        }
        return;
      }

      if (/^[A-Z]$/.test(key) && current.length < 5) {
        setCurrent((c) => c + key);
        setMessage('');
      }
    },
    [current, guesses, startNewWord, status, targetObj.word]
  );

  useEffect(() => {
    if (!isActive) return;
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        handleKey('ENTER');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey('DEL');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleKey(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, handleKey]);

  // Compute keyboard letter colors
  const keyStatus = {};
  const priority = { absent: 1, present: 2, correct: 3 };
  for (const g of guesses) {
    for (let i = 0; i < 5; i++) {
      const ch = g.word[i];
      const st = g.evals[i];
      if (!keyStatus[ch] || priority[st] > priority[keyStatus[ch]]) {
        keyStatus[ch] = st;
      }
    }
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#c0c0c0',
        padding: '6px',
        gap: '6px',
      }}
    >
      {/* Top Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
        <div style={{ fontFamily: '"IBM Plex Mono", monospace', fontWeight: 700, fontSize: '12px' }}>
          WORDLE 98 (DEV) · STREAK: {streak}
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            style={{ minWidth: 'auto', padding: '2px 7px', fontSize: '11px' }}
          >
            {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
          </button>
          <button
            type="button"
            onClick={startNewWord}
            style={{ minWidth: 'auto', padding: '2px 7px', fontSize: '11px' }}
          >
            Từ mới
          </button>
        </div>
      </div>

      {showHint && (
        <div
          style={{
            background: '#fef9c3',
            border: '1px solid #854d0e',
            padding: '4px 8px',
            fontSize: '11.5px',
            color: '#422006',
          }}
        >
          <b>Gợi ý:</b> {targetObj.hint}
        </div>
      )}

      {/* 6x5 Word Grid (scales cleanly to fill window when maximized!) */}
      <div
        style={{
          flexGrow: 1,
          minHeight: 0,
          containerType: 'size',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#dfdfdf',
          border: '2px inset #808080',
          padding: '8px',
          gap: 'clamp(4px, 1.4cqh, 10px)',
        }}
      >
        {Array.from({ length: 6 }).map((_, rIdx) => {
          const submitted = guesses[rIdx];
          const isCurrent = rIdx === guesses.length && status === 'playing';
          const letters = submitted ? submitted.word : isCurrent ? current : '';

          return (
            <div key={rIdx} style={{ display: 'flex', gap: 'clamp(4px, 1.4cqh, 10px)' }}>
              {Array.from({ length: 5 }).map((__, cIdx) => {
                const ch = letters[cIdx] || '';
                const evalState = submitted ? submitted.evals[cIdx] : null;
                return (
                  <div
                    key={cIdx}
                    style={{
                      width: 'clamp(34px, min(13.2cqh, 16cqw), 86px)',
                      height: 'clamp(34px, min(13.2cqh, 16cqw), 86px)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: '"IBM Plex Mono", monospace',
                      fontSize: 'clamp(16px, min(6.8cqh, 8cqw), 40px)',
                      fontWeight: 900,
                      color: evalState ? '#fff' : '#111',
                      backgroundColor: evalState ? TILE_BG[evalState] : '#ffffff',
                      border: evalState
                        ? '2px outset #808080'
                        : isCurrent && ch
                          ? '2px solid #000080'
                          : '2px inset #808080',
                    }}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}

        {message && <div style={{ color: '#92400e', fontWeight: 'bold', fontSize: '12px', marginTop: '2px' }}>{message}</div>}
        {status === 'won' && (
          <div style={{ color: '#15803d', fontSize: '13px', fontWeight: 'bold', marginTop: '2px' }}>
            CHÍNH XÁC! Từ bí mật là {targetObj.word} — Nhấn Enter để chơi tiếp
          </div>
        )}
        {status === 'lost' && (
          <div style={{ color: '#b91c1c', fontSize: '13px', fontWeight: 'bold', marginTop: '2px' }}>
            HẾT LƯỢT! Đáp án là {targetObj.word} — Nhấn Enter để thử từ mới
          </div>
        )}
      </div>

      {/* On-screen Retro Keyboard (auto-expands proportionally across window width) */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          alignItems: 'center',
          width: '100%',
        }}
      >
        {KEY_ROWS.map((row, rIdx) => (
          <div
            key={rIdx}
            style={{
              display: 'flex',
              gap: '4px',
              width: '100%',
              maxWidth: '640px',
              justifyContent: 'center',
            }}
          >
            {row.map((k) => {
              const st = keyStatus[k];
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleKey(k)}
                  style={{
                    flex: k.length > 1 ? '1.6 1 0' : '1 1 0',
                    minWidth: k.length > 1 ? '44px' : '24px',
                    maxWidth: k.length > 1 ? '92px' : '58px',
                    height: 'clamp(26px, 4.5vh, 38px)',
                    padding: '2px 4px',
                    fontSize: 'clamp(10.5px, 1.5vh, 13px)',
                    fontWeight: 700,
                    backgroundColor: st ? TILE_BG[st] : undefined,
                    color: st ? '#fff' : undefined,
                  }}
                >
                  {k}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

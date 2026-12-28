import { useEffect, useState } from 'react';

const LEVELS = {
  easy: { label: 'Dễ (9×9)', rows: 9, cols: 9, mines: 10 },
  medium: { label: 'Vừa (12×12)', rows: 12, cols: 12, mines: 22 },
  hard: { label: 'Khó (12×16)', rows: 12, cols: 16, mines: 35 },
};

const NUM_COLORS = {
  1: '#0000ff',
  2: '#008000',
  3: '#ff0000',
  4: '#000080',
  5: '#800000',
  6: '#008080',
  7: '#000000',
  8: '#808080',
};

function createEmptyGrid(rows, cols) {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      r,
      c,
      mine: false,
      revealed: false,
      flagged: false,
      exploded: false,
      count: 0,
    }))
  );
}

function populateMines(grid, rows, cols, mineCount, safeR, safeC) {
  const next = grid.map((row) => row.map((cell) => ({ ...cell })));
  let placed = 0;
  while (placed < mineCount) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (next[r][c].mine) continue;
    // Keep the first clicked cell and its immediate neighbors mine-free
    if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
    next[r][c].mine = true;
    placed++;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (next[r][c].mine) continue;
      let cnt = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && next[nr][nc].mine) cnt++;
        }
      }
      next[r][c].count = cnt;
    }
  }
  return next;
}

export default function MinesweeperGame() {
  const [levelKey, setLevelKey] = useState('easy');
  const level = LEVELS[levelKey];

  const [grid, setGrid] = useState(() => createEmptyGrid(level.rows, level.cols));
  const [initialized, setInitialized] = useState(false);
  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'won' | 'lost'
  const [seconds, setSeconds] = useState(0);
  const [flagMode, setFlagMode] = useState(false);

  useEffect(() => {
    if (status !== 'playing') return;
    const id = setInterval(() => setSeconds((s) => Math.min(999, s + 1)), 1000);
    return () => clearInterval(id);
  }, [status]);

  const resetGame = (nextLevelKey = levelKey) => {
    const lv = LEVELS[nextLevelKey];
    setLevelKey(nextLevelKey);
    setGrid(createEmptyGrid(lv.rows, lv.cols));
    setInitialized(false);
    setStatus('idle');
    setSeconds(0);
  };

  const flagsUsed = grid.flat().filter((c) => c.flagged).length;
  const minesRemaining = Math.max(0, level.mines - flagsUsed);

  const toggleFlag = (r, c) => {
    if (status === 'won' || status === 'lost') return;
    setGrid((prev) => {
      const cell = prev[r][c];
      if (cell.revealed) return prev;
      const next = prev.map((row) => row.map((x) => ({ ...x })));
      next[r][c].flagged = !next[r][c].flagged;
      return next;
    });
  };

  const revealCell = (r, c) => {
    if (status === 'won' || status === 'lost') return;
    if (flagMode) {
      toggleFlag(r, c);
      return;
    }

    let working = grid.map((row) => row.map((x) => ({ ...x })));
    if (working[r][c].flagged || working[r][c].revealed) return;

    if (!initialized) {
      working = populateMines(working, level.rows, level.cols, level.mines, r, c);
      setInitialized(true);
      setStatus('playing');
    }

    if (working[r][c].mine) {
      working[r][c].exploded = true;
      for (let rr = 0; rr < level.rows; rr++) {
        for (let cc = 0; cc < level.cols; cc++) {
          if (working[rr][cc].mine) working[rr][cc].revealed = true;
        }
      }
      setGrid(working);
      setStatus('lost');
      return;
    }

    // BFS flood-fill reveal
    const queue = [[r, c]];
    while (queue.length > 0) {
      const [cr, cc] = queue.shift();
      const cell = working[cr][cc];
      if (cell.revealed || cell.flagged) continue;
      cell.revealed = true;
      if (cell.count === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (
              nr >= 0 &&
              nr < level.rows &&
              nc >= 0 &&
              nc < level.cols &&
              !working[nr][nc].revealed &&
              !working[nr][nc].mine
            ) {
              queue.push([nr, nc]);
            }
          }
        }
      }
    }

    // Check win condition
    const unrevealedSafe = working.flat().some((cell) => !cell.mine && !cell.revealed);
    setGrid(working);
    if (!unrevealedSafe) {
      setStatus('won');
    }
  };

  const faceLabel = status === 'lost' ? 'X-(' : status === 'won' ? 'B-)' : ':-)';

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
      {/* Difficulty & Flag Mode Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
        <div style={{ display: 'flex', gap: '4px' }}>
          {Object.entries(LEVELS).map(([k, lv]) => (
            <button
              key={k}
              type="button"
              onClick={() => resetGame(k)}
              style={{
                minWidth: 'auto',
                padding: '2px 7px',
                fontSize: '11px',
                fontWeight: levelKey === k ? 'bold' : 'normal',
              }}
            >
              {lv.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setFlagMode((f) => !f)}
          style={{
            minWidth: 'auto',
            padding: '2px 8px',
            fontSize: '11px',
            fontWeight: flagMode ? 'bold' : 'normal',
          }}
          title="Chế độ cắm cờ (hoặc click chuột phải)"
        >
          {flagMode ? '[CỜ: BẬT]' : '[MỞ Ô]'}
        </button>
      </div>

      {/* Classic Win98 LED Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '6px 10px',
          border: '2px inset #808080',
          background: '#c0c0c0',
        }}
      >
        <div
          style={{
            background: '#0a0000',
            color: '#ff1e1e',
            border: '2px inset #808080',
            fontFamily: '"IBM Plex Mono", monospace',
            fontSize: '19px',
            fontWeight: 700,
            padding: '1px 7px',
            letterSpacing: '2px',
            lineHeight: 1.15,
          }}
        >
          {String(minesRemaining).padStart(3, '0')}
        </div>

        <button
          type="button"
          onClick={() => resetGame()}
          style={{
            minWidth: '32px',
            width: '32px',
            height: '32px',
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
          title="Chơi lại"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-label={faceLabel}>
            <circle cx="10" cy="10" r="8.5" fill="#facc15" stroke="#000" strokeWidth="1.2" />
            {status === 'lost' ? (
              <>
                <path d="M6.2 6.5 L8.2 8.5 M8.2 6.5 L6.2 8.5" stroke="#000" strokeWidth="1.3" />
                <path d="M11.8 6.5 L13.8 8.5 M13.8 6.5 L11.8 8.5" stroke="#000" strokeWidth="1.3" />
                <path d="M6.5 14 Q10 11.2 13.5 14" fill="none" stroke="#000" strokeWidth="1.3" />
              </>
            ) : status === 'won' ? (
              <>
                <rect x="5" y="6.5" width="4.2" height="2.6" fill="#000" />
                <rect x="10.8" y="6.5" width="4.2" height="2.6" fill="#000" />
                <line x1="9.2" y1="7.4" x2="10.8" y2="7.4" stroke="#000" strokeWidth="1.2" />
                <path d="M6.5 12.2 Q10 15.2 13.5 12.2" fill="none" stroke="#000" strokeWidth="1.3" />
              </>
            ) : (
              <>
                <circle cx="7.2" cy="7.8" r="1.15" fill="#000" />
                <circle cx="12.8" cy="7.8" r="1.15" fill="#000" />
                <path d="M6.5 12.2 Q10 15.2 13.5 12.2" fill="none" stroke="#000" strokeWidth="1.3" />
              </>
            )}
          </svg>
        </button>

        <div
          style={{
            background: '#0a0000',
            color: '#ff1e1e',
            border: '2px inset #808080',
            fontFamily: '"IBM Plex Mono", monospace',
            fontSize: '19px',
            fontWeight: 700,
            padding: '1px 7px',
            letterSpacing: '2px',
            lineHeight: 1.15,
          }}
        >
          {String(seconds).padStart(3, '0')}
        </div>
      </div>

      {/* Minesweeper Board */}
      <div
        style={{
          flexGrow: 1,
          minHeight: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'auto',
          border: '2px inset #808080',
          background: '#bdbdbd',
          padding: '6px',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${level.cols}, 24px)`,
            gridTemplateRows: `repeat(${level.rows}, 24px)`,
            border: '2px solid #808080',
            userSelect: 'none',
          }}
        >
          {grid.map((row) =>
            row.map((cell) => (
              <div
                key={`${cell.r}-${cell.c}`}
                onClick={() => revealCell(cell.r, cell.c)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  toggleFlag(cell.r, cell.c);
                }}
                style={{
                  width: '24px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: '"IBM Plex Mono", monospace',
                  fontSize: '13px',
                  fontWeight: 900,
                  cursor: cell.revealed ? 'default' : 'pointer',
                  backgroundColor: cell.exploded ? '#ef4444' : cell.revealed ? '#c0c0c0' : '#d4d4d4',
                  border: cell.revealed
                    ? '1px solid #9e9e9e'
                    : '2px outset #ffffff',
                  color: cell.revealed && cell.count > 0 ? NUM_COLORS[cell.count] : '#000',
                }}
              >
                {cell.revealed
                  ? cell.mine
                    ? '*'
                    : cell.count > 0
                      ? cell.count
                      : ''
                  : cell.flagged
                    ? 'P'
                    : ''}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="status-bar" style={{ padding: '2px 6px', fontSize: '11px' }}>
        <p className="status-bar-field">
          {status === 'won'
            ? 'CHIẾN THẮNG! Đã gỡ sạch mìn.'
            : status === 'lost'
              ? 'BÙM! Trúng mìn rồi — bấm nút giữa để chơi lại.'
              : 'Click trái: Mở ô · Click phải: Cắm cờ (P)'}
        </p>
      </div>
    </div>
  );
}

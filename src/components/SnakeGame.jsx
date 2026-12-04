import { useCallback, useEffect, useRef, useState } from 'react';

const COLS = 20;
const ROWS = 15;
const CELL = 20;
const BEST_KEY = 'win98_snake_best';

const SPEEDS = {
  slow: 165,
  normal: 115,
  fast: 75,
};

const INITIAL_SNAKE = [
  { x: 10, y: 7 },
  { x: 9, y: 7 },
  { x: 8, y: 7 },
];

function randomFood(snake) {
  const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
  const free = [];
  for (let x = 0; x < COLS; x++) {
    for (let y = 0; y < ROWS; y++) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

export default function SnakeGame({ isActive = true }) {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState(() => randomFood(INITIAL_SNAKE));
  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'paused' | 'gameover'
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => Number(localStorage.getItem(BEST_KEY) || 0));
  const [speedKey, setSpeedKey] = useState('normal');
  const [wrapWalls, setWrapWalls] = useState(false);

  // Refs for crisp, double-turn-safe direction handling inside the game tick
  const dirRef = useRef({ x: 1, y: 0 });
  const nextDirRef = useRef({ x: 1, y: 0 });
  const foodRef = useRef(food);

  useEffect(() => {
    foodRef.current = food;
  }, [food]);

  const startNewGame = useCallback(() => {
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    const nextFood = randomFood(INITIAL_SNAKE);
    foodRef.current = nextFood;
    setSnake(INITIAL_SNAKE);
    setFood(nextFood);
    setScore(0);
    setStatus('playing');
  }, []);

  const changeDirection = useCallback((nx, ny) => {
    const cur = dirRef.current;
    // Prevent 180-degree reversal into self
    if (cur.x + nx === 0 && cur.y + ny === 0) return;
    nextDirRef.current = { x: nx, y: ny };
    setStatus((s) => (s === 'idle' ? 'playing' : s));
  }, []);

  // Main 2D game loop
  useEffect(() => {
    if (status !== 'playing') return;

    const timer = setInterval(() => {
      dirRef.current = nextDirRef.current;
      const d = dirRef.current;

      setSnake((prev) => {
        const head = prev[0];
        let nx = head.x + d.x;
        let ny = head.y + d.y;

        if (wrapWalls) {
          nx = (nx + COLS) % COLS;
          ny = (ny + ROWS) % ROWS;
        } else if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
          setStatus('gameover');
          return prev;
        }

        const ateFood = nx === foodRef.current.x && ny === foodRef.current.y;
        const bodyToCheck = ateFood ? prev : prev.slice(0, -1);

        if (bodyToCheck.some((seg) => seg.x === nx && seg.y === ny)) {
          setStatus('gameover');
          return prev;
        }

        const nextSnake = [{ x: nx, y: ny }, ...prev];
        if (!ateFood) {
          nextSnake.pop();
        } else {
          const newFood = randomFood(nextSnake);
          foodRef.current = newFood;
          setFood(newFood);
          setScore((sc) => {
            const nextScore = sc + 10;
            setBestScore((b) => {
              if (nextScore > b) {
                localStorage.setItem(BEST_KEY, String(nextScore));
                return nextScore;
              }
              return b;
            });
            return nextScore;
          });
        }
        return nextSnake;
      });
    }, SPEEDS[speedKey]);

    return () => clearInterval(timer);
  }, [status, speedKey, wrapWalls]);

  // Keyboard controls (Arrow keys, WASD, Space) when window is active
  useEffect(() => {
    if (!isActive) return;

    const onKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === 'ArrowUp' || e.key === 'w' || e.key === 'W') changeDirection(0, -1);
      else if (e.code === 'ArrowDown' || e.key === 's' || e.key === 'S') changeDirection(0, 1);
      else if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A') changeDirection(-1, 0);
      else if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D') changeDirection(1, 0);
      else if (e.code === 'Space') {
        if (status === 'idle' || status === 'gameover') startNewGame();
        else if (status === 'playing') setStatus('paused');
        else if (status === 'paused') setStatus('playing');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, status, changeDirection, startNewGame]);

  const width = COLS * CELL;
  const height = ROWS * CELL;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#c0c0c0',
        padding: '6px',
        gap: '6px',
      }}
    >
      {/* Top Win98 Toolbar: Score, Best, Speed, Wall mode */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '6px',
          padding: '4px 6px',
          backgroundColor: '#111',
          color: '#0f0',
          fontFamily: '"Courier New", monospace',
          fontSize: '13px',
          fontWeight: 'bold',
          border: '2px inset #dfdfdf',
        }}
      >
        <div style={{ display: 'flex', gap: '14px' }}>
          <span>SCORE: {score}</span>
          <span style={{ color: '#facc15' }}>BEST: {bestScore}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            onClick={() =>
              setSpeedKey((k) => (k === 'slow' ? 'normal' : k === 'normal' ? 'fast' : 'slow'))
            }
            style={{ minWidth: 'auto', padding: '0 6px', height: '20px', fontSize: '11px' }}
            title="Đổi tốc độ rắn"
          >
            Tốc độ: {speedKey === 'slow' ? 'Chậm' : speedKey === 'normal' ? 'Vừa' : 'Nhanh'}
          </button>
          <button
            type="button"
            onClick={() => setWrapWalls((w) => !w)}
            style={{ minWidth: 'auto', padding: '0 6px', height: '20px', fontSize: '11px' }}
            title="Bật/tắt đi xuyên tường"
          >
            {wrapWalls ? 'Xuyên tường: Bật' : 'Tường cứng'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (status === 'playing') setStatus('paused');
              else if (status === 'paused') setStatus('playing');
              else startNewGame();
            }}
            style={{ minWidth: 'auto', padding: '0 8px', height: '20px', fontSize: '11px' }}
          >
            {status === 'playing' ? '⏸ Pause' : status === 'paused' ? '▶ Tiếp' : '▶ Chơi'}
          </button>
        </div>
      </div>

      {/* 2D Snake Board (SVG auto-scales cleanly when window resizes) */}
      <div
        style={{
          flexGrow: 1,
          minHeight: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#091209',
          border: '2px inset #808080',
          padding: '4px',
        }}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ maxWidth: '100%', maxHeight: '100%', display: 'block', backgroundColor: '#0d1a0d' }}
          onClick={() => {
            if (status === 'idle' || status === 'gameover') startNewGame();
          }}
        >
          {/* Subtle retro 2D grid */}
          {Array.from({ length: COLS }).map((_, i) => (
            <line
              key={`vx-${i}`}
              x1={i * CELL}
              y1={0}
              x2={i * CELL}
              y2={height}
              stroke="rgba(34, 197, 94, 0.08)"
              strokeWidth="1"
            />
          ))}
          {Array.from({ length: ROWS }).map((_, j) => (
            <line
              key={`hy-${j}`}
              x1={0}
              y1={j * CELL}
              x2={width}
              y2={j * CELL}
              stroke="rgba(34, 197, 94, 0.08)"
              strokeWidth="1"
            />
          ))}

          {/* Red retro apple */}
          <rect
            x={food.x * CELL + 3}
            y={food.y * CELL + 3}
            width={CELL - 6}
            height={CELL - 6}
            rx="4"
            fill="#ef4444"
            stroke="#fecaca"
            strokeWidth="1.5"
          />

          {/* Snake segments */}
          {snake.map((seg, idx) => {
            const isHead = idx === 0;
            return (
              <rect
                key={`${seg.x}-${seg.y}-${idx}`}
                x={seg.x * CELL + 1.5}
                y={seg.y * CELL + 1.5}
                width={CELL - 3}
                height={CELL - 3}
                rx={isHead ? 4 : 2}
                fill={isHead ? '#4ade80' : '#22c55e'}
                stroke="#052e16"
                strokeWidth="1.2"
              />
            );
          })}

          {/* Overlay states */}
          {status === 'idle' && (
            <g style={{ cursor: 'pointer' }}>
              <rect x="0" y="0" width={width} height={height} fill="rgba(0,0,0,0.55)" />
              <text x="50%" y="44%" textAnchor="middle" fill="#4ade80" fontSize="26" fontWeight="bold" fontFamily="monospace">
                SNAKE 98
              </text>
              <text x="50%" y="60%" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontFamily="monospace">
                Dùng phím mũi tên / WASD hoặc bấm để chơi
              </text>
            </g>
          )}

          {status === 'paused' && (
            <g>
              <rect x="0" y="0" width={width} height={height} fill="rgba(0,0,0,0.55)" />
              <text x="50%" y="50%" textAnchor="middle" fill="#facc15" fontSize="26" fontWeight="bold" fontFamily="monospace">
                PAUSED
              </text>
              <text x="50%" y="64%" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontFamily="monospace">
                Nhấn Space để tiếp tục
              </text>
            </g>
          )}

          {status === 'gameover' && (
            <g style={{ cursor: 'pointer' }}>
              <rect x="0" y="0" width={width} height={height} fill="rgba(0,0,0,0.68)" />
              <text x="50%" y="42%" textAnchor="middle" fill="#ef4444" fontSize="28" fontWeight="bold" fontFamily="monospace">
                GAME OVER
              </text>
              <text x="50%" y="56%" textAnchor="middle" fill="#facc15" fontSize="15" fontFamily="monospace">
                Điểm: {score} · Kỷ lục: {bestScore}
              </text>
              <text x="50%" y="70%" textAnchor="middle" fill="#ffffff" fontSize="13" fontFamily="monospace">
                Click hoặc nhấn Space để chơi lại
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Bottom control hint */}
      <div className="status-bar" style={{ padding: '2px 6px', fontSize: '11px' }}>
        <p className="status-bar-field">Điều khiển: ↑ ↓ ← → hoặc W A S D</p>
        <p className="status-bar-field">Space: Bắt đầu / Tạm dừng</p>
      </div>
    </div>
  );
}

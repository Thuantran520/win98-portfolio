import { useCallback, useEffect, useRef, useState } from 'react';
import { playSnakeBonus, playSnakeEat, playSnakeGameOver } from '../utils/retroSound';

const COLS = 20;
const ROWS = 14;
const CELL = 20;
const BEST_KEY = 'win98_snake_best';

const SPEEDS = {
  slow: 165,
  normal: 115,
  fast: 75,
};

const THEMES = {
  nokia: {
    label: 'Nokia LCD',
    bezel: '#354032',
    bg: '#9bbc0f',
    grid: 'rgba(15, 56, 15, 0.12)',
    ink: '#0f380f',
    inkMid: '#306230',
    inkSoft: 'rgba(15, 56, 15, 0.25)',
    overlayBg: 'rgba(155, 188, 15, 0.88)',
  },
  crt: {
    label: 'CRT Xanh',
    bezel: '#101810',
    bg: '#0a160a',
    grid: 'rgba(74, 222, 128, 0.1)',
    ink: '#4ade80',
    inkMid: '#22c55e',
    inkSoft: 'rgba(74, 222, 128, 0.28)',
    overlayBg: 'rgba(10, 22, 10, 0.86)',
  },
};

const INITIAL_SNAKE = [
  { x: 10, y: 7 },
  { x: 9, y: 7 },
  { x: 8, y: 7 },
  { x: 7, y: 7 },
];

function randomFreeCell(occupiedList) {
  const occupied = new Set(occupiedList.map((s) => `${s.x},${s.y}`));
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
  const [food, setFood] = useState(() => randomFreeCell(INITIAL_SNAKE));
  const [bonus, setBonus] = useState(null); // { x, y, ticksLeft } | null
  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'paused' | 'gameover'
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => Number(localStorage.getItem(BEST_KEY) || 0));
  const [speedKey, setSpeedKey] = useState('normal');
  const [wrapWalls, setWrapWalls] = useState(true); // Classic Snake II defaults to wrap-around!
  const [themeKey, setThemeKey] = useState('nokia');

  const dirRef = useRef({ x: 1, y: 0 });
  const nextDirRef = useRef({ x: 1, y: 0 });
  const foodRef = useRef(food);
  const bonusRef = useRef(bonus);
  const applesEatenRef = useRef(0);

  useEffect(() => {
    foodRef.current = food;
  }, [food]);

  useEffect(() => {
    bonusRef.current = bonus;
  }, [bonus]);

  const addScore = useCallback((pts) => {
    setScore((sc) => {
      const nextScore = sc + pts;
      setBestScore((b) => {
        if (nextScore > b) {
          localStorage.setItem(BEST_KEY, String(nextScore));
          return nextScore;
        }
        return b;
      });
      return nextScore;
    });
  }, []);

  const startNewGame = useCallback(() => {
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    applesEatenRef.current = 0;
    const nextFood = randomFreeCell(INITIAL_SNAKE);
    foodRef.current = nextFood;
    bonusRef.current = null;
    setSnake(INITIAL_SNAKE);
    setFood(nextFood);
    setBonus(null);
    setScore(0);
    setStatus('playing');
  }, []);

  const changeDirection = useCallback((nx, ny) => {
    const cur = dirRef.current;
    if (cur.x + nx === 0 && cur.y + ny === 0) return;
    nextDirRef.current = { x: nx, y: ny };
    setStatus((s) => (s === 'idle' ? 'playing' : s));
  }, []);

  // Main classic Nokia Snake II game tick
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
          playSnakeGameOver();
          setStatus('gameover');
          return prev;
        }

        const ateFood = nx === foodRef.current.x && ny === foodRef.current.y;
        const curBonus = bonusRef.current;
        const ateBonus = Boolean(curBonus && nx === curBonus.x && ny === curBonus.y);
        const bodyToCheck = ateFood || ateBonus ? prev : prev.slice(0, -1);

        if (bodyToCheck.some((seg) => seg.x === nx && seg.y === ny)) {
          playSnakeGameOver();
          setStatus('gameover');
          return prev;
        }

        const nextSnake = [{ x: nx, y: ny }, ...prev];
        if (!ateFood && !ateBonus) {
          nextSnake.pop();
        }

        // Countdown existing bonus bug
        if (curBonus && !ateBonus) {
          const left = curBonus.ticksLeft - 1;
          const nextBonus = left > 0 ? { ...curBonus, ticksLeft: left } : null;
          bonusRef.current = nextBonus;
          setBonus(nextBonus);
        }

        if (ateBonus) {
          playSnakeBonus();
          bonusRef.current = null;
          setBonus(null);
          addScore(30);
        }

        if (ateFood) {
          playSnakeEat();
          applesEatenRef.current += 1;
          const occupied = bonusRef.current ? [...nextSnake, bonusRef.current] : nextSnake;
          const newFood = randomFreeCell(occupied);
          foodRef.current = newFood;
          setFood(newFood);
          addScore(10);

          // Spawn classic Nokia Snake II bonus bug every 5 apples eaten!
          if (applesEatenRef.current % 5 === 0 && !bonusRef.current) {
            const bPos = randomFreeCell([...nextSnake, newFood]);
            const nextBonus = { ...bPos, ticksLeft: 32 };
            bonusRef.current = nextBonus;
            setBonus(nextBonus);
          }
        }

        return nextSnake;
      });
    }, SPEEDS[speedKey]);

    return () => clearInterval(timer);
  }, [status, speedKey, wrapWalls, addScore]);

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

  const theme = THEMES[themeKey];
  const width = COLS * CELL;
  const height = ROWS * CELL;
  const head = snake[0];
  const nearFood =
    Math.abs(head.x - food.x) + Math.abs(head.y - food.y) <= 2 ||
    (bonus && Math.abs(head.x - bonus.x) + Math.abs(head.y - bonus.y) <= 2);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#c0c0c0',
        padding: '6px',
        gap: '5px',
      }}
    >
      {/* Top Win98 Controls */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '4px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() =>
              setSpeedKey((k) => (k === 'slow' ? 'normal' : k === 'normal' ? 'fast' : 'slow'))
            }
            style={{ minWidth: 'auto', padding: '1px 6px', fontSize: '11px' }}
          >
            Tốc độ: {speedKey === 'slow' ? 'Chậm' : speedKey === 'normal' ? 'Vừa' : 'Nhanh'}
          </button>
          <button
            type="button"
            onClick={() => setWrapWalls((w) => !w)}
            style={{ minWidth: 'auto', padding: '1px 6px', fontSize: '11px' }}
          >
            {wrapWalls ? 'Xuyên tường' : 'Tường cứng'}
          </button>
          <button
            type="button"
            onClick={() => setThemeKey((t) => (t === 'nokia' ? 'crt' : 'nokia'))}
            style={{ minWidth: 'auto', padding: '1px 6px', fontSize: '11px' }}
          >
            {theme.label}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (status === 'playing') setStatus('paused');
            else if (status === 'paused') setStatus('playing');
            else startNewGame();
          }}
          style={{ minWidth: 'auto', padding: '1px 9px', fontSize: '11px', fontWeight: 'bold' }}
        >
          {status === 'playing' ? 'Tạm dừng' : status === 'paused' ? 'Tiếp tục' : 'Chơi mới'}
        </button>
      </div>

      {/* Authentic Nokia 3310 Recessed LCD Screen Frame */}
      <div
        style={{
          flexGrow: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: theme.bezel,
          border: '3px inset #808080',
          padding: '6px',
        }}
      >
        {/* Inside-LCD Classic Nokia Header Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: theme.bg,
            color: theme.ink,
            borderBottom: `2px solid ${theme.ink}`,
            padding: '3px 8px',
            fontFamily: '"IBM Plex Mono", "Courier New", monospace',
            fontWeight: 900,
            fontSize: '12px',
            letterSpacing: '1px',
          }}
        >
          <span>{String(score).padStart(4, '0')}</span>
          {bonus ? (
            <span style={{ fontSize: '11px' }}>
              BUG +30 [{Array(Math.max(1, Math.ceil(bonus.ticksLeft / 6))).fill('■').join('')}]
            </span>
          ) : (
            <span style={{ fontSize: '10.5px', opacity: 0.78 }}>SNAKE II · 1998</span>
          )}
          <span>HI {String(bestScore).padStart(4, '0')}</span>
        </div>

        {/* Dot-Matrix LCD Playfield */}
        <div
          style={{
            flexGrow: 1,
            minHeight: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.bg,
            padding: '5px',
          }}
        >
          <svg
            viewBox={`0 0 ${width} ${height}`}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              display: 'block',
              backgroundColor: theme.bg,
              border: `2px solid ${theme.ink}`,
              imageRendering: 'pixelated',
            }}
            onClick={() => {
              if (status === 'idle' || status === 'gameover') startNewGame();
            }}
          >
            {/* Subtle LCD Dot-Matrix Grid */}
            {Array.from({ length: COLS }).map((_, i) => (
              <line
                key={`vx-${i}`}
                x1={i * CELL}
                y1={0}
                x2={i * CELL}
                y2={height}
                stroke={theme.grid}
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
                stroke={theme.grid}
                strokeWidth="1"
              />
            ))}

            {/* Classic Nokia 4-dot Diamond Cross Food */}
            <g fill={theme.ink}>
              <rect x={food.x * CELL + 7} y={food.y * CELL + 2} width={6} height={5} />
              <rect x={food.x * CELL + 7} y={food.y * CELL + 13} width={6} height={5} />
              <rect x={food.x * CELL + 2} y={food.y * CELL + 7} width={5} height={6} />
              <rect x={food.x * CELL + 13} y={food.y * CELL + 7} width={5} height={6} />
            </g>

            {/* Classic Snake II Bonus Bug (+30 pts) */}
            {bonus && (
              <g fill={theme.ink}>
                <rect x={bonus.x * CELL + 3} y={bonus.y * CELL + 5} width={14} height={10} />
                <rect x={bonus.x * CELL + 6} y={bonus.y * CELL + 2} width={8} height={16} />
                <rect x={bonus.x * CELL + 7} y={bonus.y * CELL + 7} width={2} height={2} fill={theme.bg} />
                <rect x={bonus.x * CELL + 11} y={bonus.y * CELL + 7} width={2} height={2} fill={theme.bg} />
              </g>
            )}

            {/* Pixel-Art Segmented Nokia Snake */}
            {snake.map((seg, idx) => {
              const isHead = idx === 0;
              const isTail = idx === snake.length - 1;
              const pad = isTail ? 4 : isHead ? 1 : 2;
              const sz = CELL - pad * 2;
              return (
                <g key={`${seg.x}-${seg.y}-${idx}`}>
                  <rect
                    x={seg.x * CELL + pad}
                    y={seg.y * CELL + pad}
                    width={sz}
                    height={sz}
                    fill={isHead ? theme.ink : theme.ink}
                  />
                  {/* Classic Nokia pixel checkerboard belly pattern on body segments */}
                  {!isHead && !isTail && (
                    <rect
                      x={seg.x * CELL + 7}
                      y={seg.y * CELL + 7}
                      width={6}
                      height={6}
                      fill={idx % 2 === 0 ? theme.bg : theme.inkMid}
                      opacity={0.45}
                    />
                  )}
                  {/* Head eyes + open mouth pixel when near food */}
                  {isHead && (
                    <>
                      <rect x={seg.x * CELL + 4} y={seg.y * CELL + 4} width={3} height={3} fill={theme.bg} />
                      <rect x={seg.x * CELL + 13} y={seg.y * CELL + 4} width={3} height={3} fill={theme.bg} />
                      {nearFood && (
                        <rect x={seg.x * CELL + 8} y={seg.y * CELL + 12} width={4} height={4} fill={theme.bg} />
                      )}
                    </>
                  )}
                </g>
              );
            })}

            {/* Idle / Paused / Game Over Pixel Banner */}
            {status !== 'playing' && (
              <g>
                <rect
                  x={width * 0.14}
                  y={height * 0.28}
                  width={width * 0.72}
                  height={height * 0.44}
                  fill={theme.overlayBg}
                  stroke={theme.ink}
                  strokeWidth="3"
                />
                <text
                  x={width / 2}
                  y={height / 2 - 10}
                  textAnchor="middle"
                  fill={theme.ink}
                  fontFamily="IBM Plex Mono, Courier New, monospace"
                  fontSize="20"
                  fontWeight="900"
                >
                  {status === 'gameover'
                    ? 'GAME OVER'
                    : status === 'paused'
                      ? 'PAUSED'
                      : 'NOKIA SNAKE II'}
                </text>
                <text
                  x={width / 2}
                  y={height / 2 + 16}
                  textAnchor="middle"
                  fill={theme.ink}
                  fontFamily="IBM Plex Mono, Courier New, monospace"
                  fontSize="12"
                  fontWeight="700"
                >
                  {status === 'gameover'
                    ? `SCORE: ${score} · SPACE ĐỂ CHƠI LẠI`
                    : 'PHÍM MŨI TÊN / WASD · SPACE'}
                </text>
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Tactile Retro D-Pad (Mouse / Touch Friendly) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <span style={{ fontSize: '11px', color: '#333' }}>
          Ăn 5 mồi xuất hiện <b>Bọ thưởng +30đ</b>
        </span>
        <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => changeDirection(-1, 0)}
            style={{ minWidth: '28px', padding: '1px 6px', fontWeight: 'bold' }}
          >
            ◀
          </button>
          <button
            type="button"
            onClick={() => changeDirection(0, -1)}
            style={{ minWidth: '28px', padding: '1px 6px', fontWeight: 'bold' }}
          >
            ▲
          </button>
          <button
            type="button"
            onClick={() => changeDirection(0, 1)}
            style={{ minWidth: '28px', padding: '1px 6px', fontWeight: 'bold' }}
          >
            ▼
          </button>
          <button
            type="button"
            onClick={() => changeDirection(1, 0)}
            style={{ minWidth: '28px', padding: '1px 6px', fontWeight: 'bold' }}
          >
            ▶
          </button>
        </div>
      </div>
    </div>
  );
}

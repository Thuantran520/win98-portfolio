import { useEffect, useMemo, useRef, useState } from 'react';
import { playSnakeGameOver, playSpaceHit, playUiClick } from '../utils/retroSound';

const PIECE_SYMBOLS = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
};

const PIECE_VALUE = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 900 };
const AI_PIECE_VALUE = { P: 10, N: 30, B: 32, R: 50, Q: 90, K: 900 };

const BOARD_THEMES = {
  wood: {
    label: 'Gỗ Cổ Điển',
    frame: '#3d2514',
    frameBorder: '#1f1209',
    light: '#f3dec0',
    dark: '#a97449',
    lastLight: '#e3d56f',
    lastDark: '#c0aa3c',
    coordLight: '#825530',
    coordDark: '#f3dec0',
  },
  tournament: {
    label: 'Xanh Đấu Trường',
    frame: '#263826',
    frameBorder: '#131d13',
    light: '#eeeed2',
    dark: '#769656',
    lastLight: '#f6f682',
    lastDark: '#baca44',
    coordLight: '#5a783d',
    coordDark: '#eeeed2',
  },
  slate: {
    label: 'Đá Xám',
    frame: '#243040',
    frameBorder: '#111827',
    light: '#e2e8f0',
    dark: '#64748b',
    lastLight: '#cbd5f5',
    lastDark: '#818cf8',
    coordLight: '#475569',
    coordDark: '#e2e8f0',
  },
};

const THEME_KEYS = ['wood', 'tournament', 'slate'];

function createInitialBoard() {
  const b = Array.from({ length: 8 }, () => Array(8).fill(null));
  const back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
  for (let c = 0; c < 8; c++) {
    b[0][c] = `b${back[c]}`;
    b[1][c] = 'bP';
    b[6][c] = 'wP';
    b[7][c] = `w${back[c]}`;
  }
  return b;
}

const cloneBoard = (board) => board.map((row) => [...row]);
const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const colorOf = (p) => (p ? p[0] : null);
const typeOf = (p) => (p ? p[1] : null);

function getPseudoMoves(board, r, c) {
  const piece = board[r][c];
  if (!piece) return [];
  const color = colorOf(piece);
  const type = typeOf(piece);
  const enemy = color === 'w' ? 'b' : 'w';
  const moves = [];

  const slide = (dirs) => {
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        const target = board[nr][nc];
        if (!target) {
          moves.push([nr, nc]);
        } else {
          if (colorOf(target) === enemy) moves.push([nr, nc]);
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  };

  if (type === 'P') {
    const dir = color === 'w' ? -1 : 1;
    const startRow = color === 'w' ? 6 : 1;
    if (inBounds(r + dir, c) && !board[r + dir][c]) {
      moves.push([r + dir, c]);
      if (r === startRow && !board[r + dir * 2][c]) {
        moves.push([r + dir * 2, c]);
      }
    }
    for (const dc of [-1, 1]) {
      const nr = r + dir;
      const nc = c + dc;
      if (inBounds(nr, nc) && colorOf(board[nr][nc]) === enemy) {
        moves.push([nr, nc]);
      }
    }
  } else if (type === 'N') {
    for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc) && colorOf(board[nr][nc]) !== color) moves.push([nr, nc]);
    }
  } else if (type === 'B') {
    slide([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
  } else if (type === 'R') {
    slide([[-1, 0], [1, 0], [0, -1], [0, 1]]);
  } else if (type === 'Q') {
    slide([[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]);
  } else if (type === 'K') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && colorOf(board[nr][nc]) !== color) moves.push([nr, nc]);
      }
    }
  }

  return moves;
}

function findKing(board, color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === `${color}K`) return [r, c];
    }
  }
  return null;
}

function isInCheck(board, color) {
  const king = findKing(board, color);
  if (!king) return false;
  const enemy = color === 'w' ? 'b' : 'w';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (colorOf(board[r][c]) === enemy) {
        const moves = getPseudoMoves(board, r, c);
        if (moves.some(([mr, mc]) => mr === king[0] && mc === king[1])) return true;
      }
    }
  }
  return false;
}

function applyMove(board, fr, fc, tr, tc) {
  const next = cloneBoard(board);
  let piece = next[fr][fc];
  if (piece === 'wP' && tr === 0) piece = 'wQ';
  if (piece === 'bP' && tr === 7) piece = 'bQ';
  next[tr][tc] = piece;
  next[fr][fc] = null;
  return next;
}

function getLegalMovesForPiece(board, r, c) {
  const piece = board[r][c];
  if (!piece) return [];
  const color = colorOf(piece);
  return getPseudoMoves(board, r, c).filter(([tr, tc]) => {
    const next = applyMove(board, r, c, tr, tc);
    return !isInCheck(next, color);
  });
}

function getAllLegalMoves(board, color) {
  const all = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (colorOf(board[r][c]) === color) {
        const ms = getLegalMovesForPiece(board, r, c);
        for (const [tr, tc] of ms) all.push({ fr: r, fc: c, tr, tc });
      }
    }
  }
  return all;
}

function evaluateBoard(board) {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const val = AI_PIECE_VALUE[typeOf(p)] || 0;
      const centerBonus = r >= 2 && r <= 5 && c >= 2 && c <= 5 ? 1.5 : 0;
      score += colorOf(p) === 'b' ? val + centerBonus : -(val + centerBonus);
    }
  }
  return score;
}

function chooseBestAiMove(board, aiLevel) {
  const moves = getAllLegalMoves(board, 'b');
  if (moves.length === 0) return null;

  // Easy AI: prefers captures/checks slightly with playful randomness
  if (aiLevel === 'easy') {
    const scored = moves.map((m) => {
      const cap = board[m.tr][m.tc];
      const bonus = cap ? AI_PIECE_VALUE[typeOf(cap)] || 10 : 0;
      return { m, s: bonus + Math.random() * 26 };
    });
    scored.sort((a, b) => b.s - a.s);
    return scored[0].m;
  }

  let bestScore = -Infinity;
  let bestMoves = [];

  for (const m of moves) {
    const b1 = applyMove(board, m.fr, m.fc, m.tr, m.tc);
    const replies = getAllLegalMoves(b1, 'w');
    let worstForBlack;
    if (replies.length === 0) {
      worstForBlack = isInCheck(b1, 'w') ? 10000 : 0;
    } else {
      worstForBlack = Infinity;
      for (const rep of replies) {
        const b2 = applyMove(b1, rep.fr, rep.fc, rep.tr, rep.tc);
        const s = evaluateBoard(b2);
        if (s < worstForBlack) worstForBlack = s;
      }
    }
    if (worstForBlack > bestScore) {
      bestScore = worstForBlack;
      bestMoves = [m];
    } else if (worstForBlack === bestScore) {
      bestMoves.push(m);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const toAlg = (r, c) => `${FILES[c]}${8 - r}`;

export default function ChessGame({ isMaximized = false }) {
  const [board, setBoard] = useState(createInitialBoard);
  const [turn, setTurn] = useState('w');
  const [vsAi, setVsAi] = useState(true);
  const [aiLevel, setAiLevel] = useState('normal'); // 'easy' | 'normal'
  const [themeKey, setThemeKey] = useState('wood');
  const [flipped, setFlipped] = useState(false);
  const [selected, setSelected] = useState(null);
  const [lastMove, setLastMove] = useState(null);
  const [history, setHistory] = useState([]);
  const [moveLog, setMoveLog] = useState([]);
  const [captured, setCaptured] = useState({ w: [], b: [] });
  const logEndRef = useRef(null);

  const theme = BOARD_THEMES[themeKey];

  const legalMoves = useMemo(() => {
    if (!selected) return [];
    return getLegalMovesForPiece(board, selected[0], selected[1]);
  }, [board, selected]);

  const allTurnMoves = useMemo(() => getAllLegalMoves(board, turn), [board, turn]);
  const inCheck = useMemo(() => isInCheck(board, turn), [board, turn]);
  const kingPos = useMemo(() => findKing(board, turn), [board, turn]);
  const isGameOver = allTurnMoves.length === 0;

  // Material advantage calculation
  const materialDiff = useMemo(() => {
    let wPts = 0;
    let bPts = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p || typeOf(p) === 'K') continue;
        const v = PIECE_VALUE[typeOf(p)] || 0;
        if (colorOf(p) === 'w') wPts += v;
        else bPts += v;
      }
    }
    return wPts - bPts;
  }, [board]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ block: 'nearest' });
  }, [moveLog.length]);

  const gameState = useMemo(() => {
    if (allTurnMoves.length === 0) {
      return inCheck ? (turn === 'w' ? 'Đen thắng (Chiếu bí!)' : 'Trắng thắng (Chiếu bí!)') : 'Hòa cờ (Stalemate)';
    }
    if (inCheck) return `${turn === 'w' ? 'Trắng' : 'Đen'} đang bị Chiếu!`;
    return turn === 'w' ? 'Lượt Trắng (Bạn)' : vsAi ? 'Máy (Đen) đang nghĩ...' : 'Lượt Đen';
  }, [allTurnMoves.length, inCheck, turn, vsAi]);

  const commitMove = (fr, fc, tr, tc) => {
    const piece = board[fr][fc];
    const cap = board[tr][tc];
    const nextBoard = applyMove(board, fr, fc, tr, tc);
    const nextTurn = turn === 'w' ? 'b' : 'w';
    const nextLegal = getAllLegalMoves(nextBoard, nextTurn);
    const nextCheck = isInCheck(nextBoard, nextTurn);

    if (nextLegal.length === 0) playSnakeGameOver();
    else if (cap || nextCheck) playSpaceHit();
    else playUiClick();

    setHistory((h) => [
      ...h,
      {
        board: cloneBoard(board),
        turn,
        lastMove,
        moveLog: [...moveLog],
        captured: { w: [...captured.w], b: [...captured.b] },
      },
    ]);
    if (cap) {
      setCaptured((prev) => ({
        ...prev,
        [turn]: [...prev[turn], cap],
      }));
    }
    const suffix = nextLegal.length === 0 && nextCheck ? '#' : nextCheck ? '+' : '';
    const label = `${PIECE_SYMBOLS[piece]}${toAlg(fr, fc)}${cap ? '×' : '→'}${toAlg(tr, tc)}${suffix}`;
    setMoveLog((prev) => [...prev, label]);
    setBoard(nextBoard);
    setLastMove({ fr, fc, tr, tc });
    setSelected(null);
    setTurn(nextTurn);
  };

  // Trigger AI move on Black's turn when playing vs AI
  useEffect(() => {
    if (!vsAi || turn !== 'b' || allTurnMoves.length === 0) return;
    const id = setTimeout(() => {
      const aiMove = chooseBestAiMove(board, aiLevel);
      if (aiMove) {
        const piece = board[aiMove.fr][aiMove.fc];
        const cap = board[aiMove.tr][aiMove.tc];
        const nextBoard = applyMove(board, aiMove.fr, aiMove.fc, aiMove.tr, aiMove.tc);
        const nextLegal = getAllLegalMoves(nextBoard, 'w');
        const nextCheck = isInCheck(nextBoard, 'w');

        if (nextLegal.length === 0) playSnakeGameOver();
        else if (cap || nextCheck) playSpaceHit();
        else playUiClick();

        setHistory((h) => [
          ...h,
          {
            board: cloneBoard(board),
            turn: 'b',
            lastMove,
            moveLog: [...moveLog],
            captured: { w: [...captured.w], b: [...captured.b] },
          },
        ]);
        if (cap) {
          setCaptured((prev) => ({ ...prev, b: [...prev.b, cap] }));
        }
        const suffix = nextLegal.length === 0 && nextCheck ? '#' : nextCheck ? '+' : '';
        const label = `${PIECE_SYMBOLS[piece]}${toAlg(aiMove.fr, aiMove.fc)}${cap ? '×' : '→'}${toAlg(aiMove.tr, aiMove.tc)}${suffix}`;
        setMoveLog((prev) => [...prev, label]);
        setBoard(nextBoard);
        setLastMove(aiMove);
        setTurn('w');
      }
    }, 320);
    return () => clearTimeout(id);
  }, [vsAi, aiLevel, turn, board, allTurnMoves.length, lastMove, captured, moveLog]);

  const handleSquareClick = (r, c) => {
    if (isGameOver) return;
    if (vsAi && turn === 'b') return;

    const clickedPiece = board[r][c];

    if (selected) {
      const isLegal = legalMoves.some(([mr, mc]) => mr === r && mc === c);
      if (isLegal) {
        commitMove(selected[0], selected[1], r, c);
        return;
      }
    }

    if (clickedPiece && colorOf(clickedPiece) === turn) {
      setSelected([r, c]);
    } else {
      setSelected(null);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const steps = vsAi && turn === 'w' && history.length >= 2 ? 2 : 1;
    const target = history[history.length - steps];
    setBoard(target.board);
    setTurn(target.turn);
    setLastMove(target.lastMove);
    setMoveLog(target.moveLog);
    setCaptured(target.captured);
    setHistory((h) => h.slice(0, h.length - steps));
    setSelected(null);
  };

  const handleReset = () => {
    setBoard(createInitialBoard());
    setTurn('w');
    setSelected(null);
    setLastMove(null);
    setHistory([]);
    setMoveLog([]);
    setCaptured({ w: [], b: [] });
  };

  const rowOrder = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const colOrder = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  // Pair moveLog into full chess turns: [[whiteMove, blackMove], ...]
  const movePairs = [];
  for (let i = 0; i < moveLog.length; i += 2) {
    movePairs.push({ num: i / 2 + 1, w: moveLog[i], b: moveLog[i + 1] || '' });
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
        gap: '5px',
      }}
    >
      {/* Top Status & Controls Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '4px',
        }}
      >
        {/* Sunken Turn Status Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: isGameOver ? '#111827' : inCheck ? '#7f1d1d' : '#ffffff',
            color: isGameOver || inCheck ? '#ffffff' : '#000080',
            border: '2px inset #808080',
            padding: '2px 8px',
            fontSize: '11.5px',
            fontWeight: 'bold',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              backgroundColor: turn === 'w' ? '#ffffff' : '#111111',
              border: '1.5px solid #555',
            }}
          />
          <span>{gameState}</span>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => {
              setVsAi((v) => !v);
              handleReset();
            }}
            style={{ minWidth: 'auto', padding: '1px 6px', fontSize: '11px' }}
          >
            {vsAi ? 'Đấu Máy' : '2 Người'}
          </button>
          {vsAi && (
            <button
              type="button"
              onClick={() => setAiLevel((l) => (l === 'normal' ? 'easy' : 'normal'))}
              style={{ minWidth: 'auto', padding: '1px 6px', fontSize: '11px' }}
              title="Độ khó máy"
            >
              AI: {aiLevel === 'normal' ? 'Vừa' : 'Dễ'}
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              setThemeKey((k) => THEME_KEYS[(THEME_KEYS.indexOf(k) + 1) % THEME_KEYS.length])
            }
            style={{ minWidth: 'auto', padding: '1px 6px', fontSize: '11px' }}
            title="Đổi giao diện bàn cờ"
          >
            {theme.label}
          </button>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            style={{ minWidth: 'auto', padding: '1px 6px', fontSize: '11px' }}
            title="Xoay bàn cờ"
          >
            ⇅ Xoay
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            style={{ minWidth: 'auto', padding: '1px 6px', fontSize: '11px' }}
          >
            ↩ Lùi
          </button>
          <button
            type="button"
            onClick={handleReset}
            style={{ minWidth: 'auto', padding: '1px 6px', fontSize: '11px', fontWeight: 'bold' }}
          >
            ↺ Mới
          </button>
        </div>
      </div>

      {/* Main Play Area: Responsive Square Board + Classic Move Log Sidebar */}
      <div
        style={{
          flexGrow: 1,
          minHeight: 0,
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
          justifyContent: 'center',
          padding: isMaximized ? '4px 10px' : '2px',
        }}
      >
        {/* Board Wrapper with exact 1:1 container-query scaling */}
        <div
          style={{
            flexGrow: 1,
            height: '100%',
            minHeight: 0,
            minWidth: 0,
            containerType: 'size',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Classic Wooden / Beveled Chessmaster Frame */}
          <div
            style={{
              width: 'min(100cqw, 100cqh)',
              height: 'min(100cqw, 100cqh)',
              padding: '6px',
              backgroundColor: theme.frame,
              border: `2px solid ${theme.frameBorder}`,
              boxShadow: 'inset 1px 1px 0 rgba(255,255,255,0.22), 2px 3px 8px rgba(0,0,0,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                containerType: 'size',
                display: 'grid',
                gridTemplateColumns: 'repeat(8, 1fr)',
                gridTemplateRows: 'repeat(8, 1fr)',
                border: `1.5px solid ${theme.frameBorder}`,
              }}
            >
              {rowOrder.map((r, visR) =>
                colOrder.map((c, visC) => {
                  const piece = board[r][c];
                  const isLight = (r + c) % 2 === 0;
                  const isSel = selected && selected[0] === r && selected[1] === c;
                  const isLegal = legalMoves.some(([mr, mc]) => mr === r && mc === c);
                  const isLast =
                    lastMove &&
                    ((lastMove.fr === r && lastMove.fc === c) || (lastMove.tr === r && lastMove.tc === c));
                  const isKingChecked = inCheck && kingPos && kingPos[0] === r && kingPos[1] === c;

                  let bg = isLight ? theme.light : theme.dark;
                  if (isLast) bg = isLight ? theme.lastLight : theme.lastDark;
                  if (isSel) bg = '#3b82f6';
                  if (isKingChecked) bg = '#dc2626';

                  const isWhitePiece = colorOf(piece) === 'w';

                  return (
                    <div
                      key={`${r}-${c}`}
                      onClick={() => handleSquareClick(r, c)}
                      style={{
                        backgroundColor: bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                        cursor: 'pointer',
                        userSelect: 'none',
                        transition: 'background-color 0.12s ease',
                      }}
                    >
                      {/* Rank & File Coordinates */}
                      {visC === 0 && (
                        <span
                          style={{
                            position: 'absolute',
                            top: 2,
                            left: 3,
                            fontSize: 'clamp(8px, 2.2cqmin, 12px)',
                            fontWeight: 700,
                            fontFamily: '"IBM Plex Mono", monospace',
                            color: isSel || isKingChecked ? '#fff' : isLight ? theme.coordLight : theme.coordDark,
                            pointerEvents: 'none',
                          }}
                        >
                          {8 - r}
                        </span>
                      )}
                      {visR === 7 && (
                        <span
                          style={{
                            position: 'absolute',
                            bottom: 1,
                            right: 3,
                            fontSize: 'clamp(8px, 2.2cqmin, 12px)',
                            fontWeight: 700,
                            fontFamily: '"IBM Plex Mono", monospace',
                            color: isSel || isKingChecked ? '#fff' : isLight ? theme.coordLight : theme.coordDark,
                            pointerEvents: 'none',
                          }}
                        >
                          {FILES[c]}
                        </span>
                      )}

                      {/* Crisp High-Contrast Chess Piece */}
                      {piece && (
                        <span
                          style={{
                            fontSize: 'clamp(20px, 9.2cqmin, 62px)',
                            lineHeight: 1,
                            color: isWhitePiece ? '#ffffff' : '#141414',
                            WebkitTextStroke: isWhitePiece ? '1px #1a1a1a' : '0.4px rgba(255,255,255,0.28)',
                            filter: isWhitePiece
                              ? 'drop-shadow(0 1px 1.5px rgba(0,0,0,0.65))'
                              : 'drop-shadow(0 1px 1px rgba(255,255,255,0.28))',
                            transform: isSel ? 'scale(1.08) translateY(-1px)' : 'scale(1)',
                            transition: 'transform 0.12s ease',
                          }}
                        >
                          {PIECE_SYMBOLS[piece]}
                        </span>
                      )}

                      {/* Legal Move Dot / Capture Ring */}
                      {isLegal && (
                        <span
                          style={{
                            position: 'absolute',
                            width: piece ? '86%' : '28%',
                            height: piece ? '86%' : '28%',
                            borderRadius: '50%',
                            backgroundColor: piece ? 'transparent' : 'rgba(15, 23, 42, 0.34)',
                            border: piece ? '3px solid rgba(220, 38, 38, 0.78)' : 'none',
                            pointerEvents: 'none',
                          }}
                        />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Classic 2-Column Move History Sidebar when Maximized */}
        {isMaximized && (
          <div
            style={{
              width: '230px',
              flexShrink: 0,
              height: '100%',
              backgroundColor: '#ffffff',
              border: '2px inset #808080',
              display: 'flex',
              flexDirection: 'column',
              padding: '8px',
              fontFamily: '"IBM Plex Mono", monospace',
              fontSize: '11.5px',
            }}
          >
            <div
              style={{
                fontWeight: 'bold',
                borderBottom: '2px solid #000080',
                paddingBottom: '4px',
                marginBottom: '6px',
                display: 'flex',
                justifyContent: 'space-between',
                color: '#000080',
              }}
            >
              <span>BIÊN BẢN VÁN CỜ</span>
              <span>#{moveLog.length}</span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '28px 1fr 1fr',
                fontWeight: 'bold',
                fontSize: '10.5px',
                color: '#555',
                borderBottom: '1px solid #d4d4d8',
                paddingBottom: '3px',
                marginBottom: '4px',
              }}
            >
              <span>#</span>
              <span>Trắng</span>
              <span>Đen</span>
            </div>

            <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {movePairs.length === 0 && (
                <span style={{ color: '#888', fontStyle: 'italic' }}>Chưa có nước đi nào.</span>
              )}
              {movePairs.map((pair) => (
                <div
                  key={pair.num}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '28px 1fr 1fr',
                    padding: '2px 4px',
                    backgroundColor: pair.num % 2 === 1 ? '#f8fafc' : '#eef2ff',
                  }}
                >
                  <b style={{ color: '#64748b' }}>{pair.num}.</b>
                  <span>{pair.w}</span>
                  <span>{pair.b}</span>
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>
        )}
      </div>

      {/* Sunken Captured Pieces & Material Advantage Status Bar */}
      <div className="status-bar" style={{ padding: '2px 6px', fontSize: '11.5px' }}>
        <p className="status-bar-field" style={{ display: 'flex', justifyContent: 'space-between', gap: '6px' }}>
          <span>Trắng ăn: {captured.w.map((p) => PIECE_SYMBOLS[p]).join('') || '—'}</span>
          {materialDiff > 0 && <b style={{ color: '#15803d' }}>+{materialDiff}</b>}
        </p>
        <p className="status-bar-field" style={{ display: 'flex', justifyContent: 'space-between', gap: '6px' }}>
          <span>Đen ăn: {captured.b.map((p) => PIECE_SYMBOLS[p]).join('') || '—'}</span>
          {materialDiff < 0 && <b style={{ color: '#b91c1c' }}>+{Math.abs(materialDiff)}</b>}
        </p>
      </div>
    </div>
  );
}

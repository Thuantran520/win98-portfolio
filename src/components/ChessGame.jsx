import { useEffect, useMemo, useState } from 'react';

const PIECE_SYMBOLS = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
};

const PIECE_VALUE = { P: 10, N: 30, B: 32, R: 50, Q: 90, K: 900 };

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
  // Auto-promote pawn to Queen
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
      const val = PIECE_VALUE[typeOf(p)] || 0;
      const centerBonus = r >= 2 && r <= 5 && c >= 2 && c <= 5 ? 1.5 : 0;
      score += colorOf(p) === 'b' ? val + centerBonus : -(val + centerBonus);
    }
  }
  return score;
}

function chooseBestAiMove(board) {
  const moves = getAllLegalMoves(board, 'b');
  if (moves.length === 0) return null;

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
  const [selected, setSelected] = useState(null);
  const [lastMove, setLastMove] = useState(null);
  const [history, setHistory] = useState([]);
  const [moveLog, setMoveLog] = useState([]);
  const [captured, setCaptured] = useState({ w: [], b: [] });

  const legalMoves = useMemo(() => {
    if (!selected) return [];
    return getLegalMovesForPiece(board, selected[0], selected[1]);
  }, [board, selected]);

  const allTurnMoves = useMemo(() => getAllLegalMoves(board, turn), [board, turn]);
  const inCheck = useMemo(() => isInCheck(board, turn), [board, turn]);
  const kingPos = useMemo(() => findKing(board, turn), [board, turn]);

  const gameState = useMemo(() => {
    if (allTurnMoves.length === 0) {
      return inCheck ? (turn === 'w' ? 'Đen thắng (Chiếu bí!)' : 'Trắng thắng (Chiếu bí!)') : 'Hòa cờ (Stalemate)';
    }
    if (inCheck) return `${turn === 'w' ? 'Trắng' : 'Đen'} đang bị Chiếu!`;
    return turn === 'w' ? 'Lượt của Trắng (Bạn)' : vsAi ? 'Máy (Đen) đang nghĩ...' : 'Lượt của Đen';
  }, [allTurnMoves.length, inCheck, turn, vsAi]);

  const commitMove = (fr, fc, tr, tc) => {
    const piece = board[fr][fc];
    const cap = board[tr][tc];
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
    const label = `${PIECE_SYMBOLS[piece]} ${toAlg(fr, fc)}${cap ? '×' : '→'}${toAlg(tr, tc)}`;
    setMoveLog((prev) => [...prev, label]);
    setBoard(applyMove(board, fr, fc, tr, tc));
    setLastMove({ fr, fc, tr, tc });
    setSelected(null);
    setTurn(turn === 'w' ? 'b' : 'w');
  };

  // Trigger AI move on Black's turn when playing vs AI
  useEffect(() => {
    if (!vsAi || turn !== 'b' || allTurnMoves.length === 0) return;
    const id = setTimeout(() => {
      const aiMove = chooseBestAiMove(board);
      if (aiMove) {
        const piece = board[aiMove.fr][aiMove.fc];
        const cap = board[aiMove.tr][aiMove.tc];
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
        const label = `${PIECE_SYMBOLS[piece]} ${toAlg(aiMove.fr, aiMove.fc)}${cap ? '×' : '→'}${toAlg(aiMove.tr, aiMove.tc)}`;
        setMoveLog((prev) => [...prev, label]);
        setBoard(applyMove(board, aiMove.fr, aiMove.fc, aiMove.tr, aiMove.tc));
        setLastMove(aiMove);
        setTurn('w');
      }
    }, 320);
    return () => clearTimeout(id);
  }, [vsAi, turn, board, allTurnMoves.length, lastMove, captured, moveLog]);

  const handleSquareClick = (r, c) => {
    if (allTurnMoves.length === 0) return;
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

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#c0c0c0', padding: '6px', gap: '6px' }}>
      {/* Top Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
        <div style={{ fontWeight: 'bold', fontSize: '12px', color: inCheck ? '#b91c1c' : '#000080' }}>
          ♟ {gameState}
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            type="button"
            onClick={() => {
              setVsAi((v) => !v);
              handleReset();
            }}
            style={{ minWidth: 'auto', padding: '2px 7px', fontSize: '11px' }}
          >
            {vsAi ? '🤖 Đấu Máy' : '👥 2 Người'}
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            style={{ minWidth: 'auto', padding: '2px 7px', fontSize: '11px' }}
          >
            ↩ Đi lại
          </button>
          <button type="button" onClick={handleReset} style={{ minWidth: 'auto', padding: '2px 7px', fontSize: '11px' }}>
            ↺ Ván mới
          </button>
        </div>
      </div>

      {/* Main Area: Responsive Full-Size Chess Board + Move History Sidebar when Maximized */}
      <div
        style={{
          flexGrow: 1,
          minHeight: 0,
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
          justifyContent: 'center',
          padding: isMaximized ? '6px 12px' : '2px',
        }}
      >
        <div
          style={{
            height: '100%',
            maxWidth: '100%',
            aspectRatio: '1 / 1',
            containerType: 'size',
            display: 'grid',
            gridTemplateColumns: 'repeat(8, 1fr)',
            gridTemplateRows: 'repeat(8, 1fr)',
            border: '3px solid #2b2118',
            boxShadow: '2px 2px 8px rgba(0,0,0,0.35)',
          }}
        >
          {board.map((row, r) =>
            row.map((piece, c) => {
              const isLight = (r + c) % 2 === 0;
              const isSel = selected && selected[0] === r && selected[1] === c;
              const isLegal = legalMoves.some(([mr, mc]) => mr === r && mc === c);
              const isLast =
                lastMove &&
                ((lastMove.fr === r && lastMove.fc === c) || (lastMove.tr === r && lastMove.tc === c));
              const isKingChecked = inCheck && kingPos && kingPos[0] === r && kingPos[1] === c;

              let bg = isLight ? '#f0d9b5' : '#b58863';
              if (isLast) bg = isLight ? '#cdd26a' : '#aaa23a';
              if (isSel) bg = '#60a5fa';
              if (isKingChecked) bg = '#ef4444';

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
                    fontSize: 'clamp(22px, 8.6cqmin, 56px)',
                    lineHeight: 1,
                    color: colorOf(piece) === 'w' ? '#ffffff' : '#111111',
                    textShadow:
                      colorOf(piece) === 'w'
                        ? '0 1px 2px #000, 0 0 1px #000'
                        : '0 1px 1px rgba(255,255,255,0.45)',
                  }}
                >
                  {/* Board Coordinates on outer edges */}
                  {c === 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 2,
                        left: 3,
                        fontSize: 'clamp(8px, 2.2cqmin, 12px)',
                        fontWeight: 'bold',
                        color: isLight ? '#8c6239' : '#f0d9b5',
                        textShadow: 'none',
                        pointerEvents: 'none',
                      }}
                    >
                      {8 - r}
                    </span>
                  )}
                  {r === 7 && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 1,
                        right: 3,
                        fontSize: 'clamp(8px, 2.2cqmin, 12px)',
                        fontWeight: 'bold',
                        color: isLight ? '#8c6239' : '#f0d9b5',
                        textShadow: 'none',
                        pointerEvents: 'none',
                      }}
                    >
                      {FILES[c]}
                    </span>
                  )}
                  {piece && PIECE_SYMBOLS[piece]}
                  {isLegal && (
                    <span
                      style={{
                        position: 'absolute',
                        width: piece ? '86%' : '30%',
                        height: piece ? '86%' : '30%',
                        borderRadius: '50%',
                        backgroundColor: piece ? 'transparent' : 'rgba(0, 0, 0, 0.28)',
                        border: piece ? '3px solid rgba(220, 38, 38, 0.65)' : 'none',
                        pointerEvents: 'none',
                      }}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Move History Sidebar when Maximized */}
        {isMaximized && (
          <div
            style={{
              width: '210px',
              height: '100%',
              backgroundColor: '#fff',
              border: '2px inset #808080',
              display: 'flex',
              flexDirection: 'column',
              padding: '8px',
              fontFamily: '"IBM Plex Mono", monospace',
              fontSize: '12px',
            }}
          >
            <div style={{ fontWeight: 'bold', borderBottom: '1px solid #ccc', paddingBottom: '4px', marginBottom: '6px' }}>
              📜 Lịch sử nước đi ({moveLog.length})
            </div>
            <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {moveLog.length === 0 && <span style={{ color: '#888' }}>Chưa có nước đi nào.</span>}
              {moveLog.map((mv, i) => (
                <div
                  key={`${mv}-${i}`}
                  style={{
                    padding: '2px 4px',
                    backgroundColor: i % 2 === 0 ? '#f8fafc' : '#eef2ff',
                  }}
                >
                  <b>{Math.floor(i / 2) + 1}.{i % 2 === 0 ? '' : '..'}</b> {mv}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Captured Pieces Status Bar */}
      <div className="status-bar" style={{ padding: '2px 6px', fontSize: '12px' }}>
        <p className="status-bar-field">Trắng ăn: {captured.w.map((p) => PIECE_SYMBOLS[p]).join(' ') || '—'}</p>
        <p className="status-bar-field">Đen ăn: {captured.b.map((p) => PIECE_SYMBOLS[p]).join(' ') || '—'}</p>
      </div>
    </div>
  );
}

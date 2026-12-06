import { useCallback, useEffect, useRef, useState } from 'react';
import {
  playSnakeGameOver,
  playSpaceExplosion,
  playSpaceHit,
  playSpacePowerup,
  playSpaceShoot,
} from '../utils/retroSound';

const W = 240;
const H = 270;
const PX = 2; // 1 sprite pixel = 2x2 logical canvas pixels for razor-sharp 1-bit arcade look
const BEST_KEY = 'win98_space_shooter_best';

// Strictly 1-bit Black & White pixel-art bitmaps
const PLAYER_SPRITE = [
  '.....1.....',
  '....111....',
  '....101....',
  '...11111...',
  '..1110111..',
  '.111111111.',
  '111.111.111',
  '11..111..11',
  '1...101...1',
];

const ENEMY_SPRITES = {
  scout: [
    '..1...1..',
    '...1.1...',
    '..11111..',
    '.1101011.',
    '111111111',
    '1.11111.1',
    '1.1...1.1',
  ],
  wing: [
    '1.........1',
    '11..111..11',
    '11111111111',
    '.110111011.',
    '..1111111..',
    '...1.1.1...',
    '..1.....1..',
  ],
  cruiser: [
    '....11111....',
    '..111111111..',
    '.11111111111.',
    '1101101011011',
    '1111111111111',
    '..111...111..',
    '...1.....1...',
  ],
};

const POWERUP_SPRITES = {
  rapid: [
    '1111111',
    '1000001',
    '1011101',
    '1010101',
    '1011101',
    '1010001',
    '1111111',
  ],
  life: [
    '1111111',
    '1001001',
    '1001001',
    '1111111',
    '1001001',
    '1001001',
    '1111111',
  ],
};

function drawSprite(ctx, sprite, cx, cy, scale = PX) {
  const rows = sprite.length;
  const cols = sprite[0].length;
  const x0 = Math.round(cx - (cols * scale) / 2);
  const y0 = Math.round(cy - (rows * scale) / 2);
  ctx.fillStyle = '#ffffff';
  for (let r = 0; r < rows; r++) {
    const row = sprite[r];
    for (let c = 0; c < cols; c++) {
      if (row[c] === '1') {
        ctx.fillRect(x0 + c * scale, y0 + r * scale, scale, scale);
      }
    }
  }
}

function createStarfield() {
  const stars = [];
  for (let i = 0; i < 64; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      speed: 18 + Math.random() * 62,
      size: i % 5 === 0 ? 2 : 1,
      blinkPhase: Math.random() * Math.PI * 2,
    });
  }
  return stars;
}

export default function SpaceShooterGame({ isActive = true }) {
  const canvasRef = useRef(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'paused' | 'gameover'
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => Number(localStorage.getItem(BEST_KEY) || 0));
  const [lives, setLives] = useState(3);
  const [wave, setWave] = useState(1);
  const [autoFire, setAutoFire] = useState(true);

  const statusRef = useRef(status);
  const autoFireRef = useRef(autoFire);
  const keysRef = useRef({});
  const padRef = useRef({ left: false, right: false, up: false, down: false, fire: false });
  const touchDragRef = useRef({ active: false, x: W / 2, y: H - 30 });

  const stateRef = useRef({
    stars: createStarfield(),
    player: { x: W / 2, y: H - 28, cooldown: 0, invuln: 0, rapidTimer: 0 },
    bullets: [],
    enemyBullets: [],
    enemies: [],
    particles: [],
    powerups: [],
    spawnTimer: 0.4,
    score: 0,
    lives: 3,
    wave: 1,
    kills: 0,
    tick: 0,
  });

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    autoFireRef.current = autoFire;
  }, [autoFire]);

  const syncBest = useCallback((nextScore) => {
    setBestScore((prev) => {
      if (nextScore > prev) {
        localStorage.setItem(BEST_KEY, String(nextScore));
        return nextScore;
      }
      return prev;
    });
  }, []);

  const startNewGame = useCallback(() => {
    const s = stateRef.current;
    s.player = { x: W / 2, y: H - 28, cooldown: 0, invuln: 1.2, rapidTimer: 0 };
    s.bullets = [];
    s.enemyBullets = [];
    s.enemies = [];
    s.particles = [];
    s.powerups = [];
    s.spawnTimer = 0.35;
    s.score = 0;
    s.lives = 3;
    s.wave = 1;
    s.kills = 0;
    setScore(0);
    setLives(3);
    setWave(1);
    setStatus('playing');
  }, []);

  // Keyboard controls (active only when this window is focused)
  useEffect(() => {
    if (!isActive) {
      keysRef.current = {};
      return;
    }

    const onKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      keysRef.current[e.code] = true;

      if (e.code === 'Space' || e.code === 'Enter') {
        if (statusRef.current === 'idle' || statusRef.current === 'gameover') {
          startNewGame();
        }
      } else if (e.code === 'KeyP') {
        if (statusRef.current === 'playing') setStatus('paused');
        else if (statusRef.current === 'paused') setStatus('playing');
      }
    };

    const onKeyUp = (e) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isActive, startNewGame]);

  // Main 60fps 1-bit pixel game loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const spawnExplosion = (x, y, count = 12) => {
      const s = stateRef.current;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const spd = 25 + Math.random() * 85;
        s.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.25 + Math.random() * 0.28,
          size: Math.random() > 0.45 ? 2 : 1,
        });
      }
    };

    const spawnEnemy = () => {
      const s = stateRef.current;
      const roll = Math.random();
      let type = 'scout';
      if (s.wave >= 3 && roll > 0.82) type = 'cruiser';
      else if (s.wave >= 2 && roll > 0.5) type = 'wing';

      const hp = type === 'cruiser' ? 4 : type === 'wing' ? 2 : 1;
      const pts = type === 'cruiser' ? 60 : type === 'wing' ? 25 : 10;
      const speed =
        (type === 'cruiser' ? 24 : type === 'wing' ? 42 : 56) + Math.min(48, (s.wave - 1) * 5.5);

      s.enemies.push({
        type,
        x: 20 + Math.random() * (W - 40),
        y: -14,
        baseX: 20 + Math.random() * (W - 40),
        hp,
        pts,
        speed,
        phase: Math.random() * Math.PI * 2,
        shootCd: 0.9 + Math.random() * 1.4,
        flash: 0,
      });
    };

    const step = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const s = stateRef.current;
      s.tick += dt;

      // Always animate space starfield even on title/pause screen
      for (let i = 0; i < s.stars.length; i++) {
        const st = s.stars[i];
        st.y += st.speed * dt * (statusRef.current === 'playing' ? 1 : 0.45);
        if (st.y >= H) {
          st.y = -2;
          st.x = Math.random() * W;
        }
      }

      if (statusRef.current === 'playing') {
        const keys = keysRef.current;
        const pad = padRef.current;
        const p = s.player;

        // Player movement
        const moveSpeed = 148;
        let dx = 0;
        let dy = 0;
        if (keys.ArrowLeft || keys.KeyA || pad.left) dx -= 1;
        if (keys.ArrowRight || keys.KeyD || pad.right) dx += 1;
        if (keys.ArrowUp || keys.KeyW || pad.up) dy -= 1;
        if (keys.ArrowDown || keys.KeyS || pad.down) dy += 1;

        if (touchDragRef.current.active) {
          p.x += (touchDragRef.current.x - p.x) * Math.min(1, dt * 18);
          p.y += (touchDragRef.current.y - p.y) * Math.min(1, dt * 18);
        } else {
          if (dx !== 0 && dy !== 0) {
            dx *= 0.7071;
            dy *= 0.7071;
          }
          p.x += dx * moveSpeed * dt;
          p.y += dy * moveSpeed * dt;
        }

        p.x = Math.max(14, Math.min(W - 14, p.x));
        p.y = Math.max(36, Math.min(H - 16, p.y));

        if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
        if (p.rapidTimer > 0) p.rapidTimer = Math.max(0, p.rapidTimer - dt);
        if (p.cooldown > 0) p.cooldown = Math.max(0, p.cooldown - dt);

        // Shooting
        const wantsFire =
          autoFireRef.current ||
          touchDragRef.current.active ||
          keys.Space ||
          keys.KeyZ ||
          keys.KeyJ ||
          pad.fire;

        if (wantsFire && p.cooldown <= 0) {
          const isRapid = p.rapidTimer > 0;
          p.cooldown = isRapid ? 0.13 : 0.21;
          if (isRapid) {
            s.bullets.push({ x: p.x - 6, y: p.y - 8, vx: -12, vy: -260 });
            s.bullets.push({ x: p.x, y: p.y - 11, vx: 0, vy: -275 });
            s.bullets.push({ x: p.x + 6, y: p.y - 8, vx: 12, vy: -260 });
          } else {
            s.bullets.push({ x: p.x, y: p.y - 10, vx: 0, vy: -265 });
          }
          playSpaceShoot();
        }

        // Update player bullets
        for (let i = s.bullets.length - 1; i >= 0; i--) {
          const b = s.bullets[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.y < -8 || b.x < -8 || b.x > W + 8) s.bullets.splice(i, 1);
        }

        // Spawn enemies
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          spawnEnemy();
          const baseInterval = Math.max(0.32, 1.08 - (s.wave - 1) * 0.08);
          s.spawnTimer = baseInterval * (0.75 + Math.random() * 0.5);
        }

        // Update enemies
        for (let i = s.enemies.length - 1; i >= 0; i--) {
          const e = s.enemies[i];
          e.y += e.speed * dt;
          e.phase += dt * (e.type === 'wing' ? 3.2 : 1.6);
          if (e.type === 'wing') {
            e.x += Math.sin(e.phase) * 58 * dt;
          } else if (e.type === 'cruiser') {
            e.x += Math.cos(e.phase) * 26 * dt;
          }
          e.x = Math.max(16, Math.min(W - 16, e.x));
          if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);

          // Enemy firing
          if (e.type !== 'scout') {
            e.shootCd -= dt;
            if (e.shootCd <= 0 && e.y > 10 && e.y < H - 70) {
              e.shootCd = e.type === 'cruiser' ? 1.55 : 2.1;
              if (e.type === 'cruiser') {
                s.enemyBullets.push({ x: e.x - 6, y: e.y + 8, vx: -22, vy: 115 });
                s.enemyBullets.push({ x: e.x + 6, y: e.y + 8, vx: 22, vy: 115 });
              } else {
                const ang = Math.atan2(p.y - e.y, p.x - e.x);
                s.enemyBullets.push({
                  x: e.x,
                  y: e.y + 7,
                  vx: Math.cos(ang) * 95,
                  vy: Math.max(70, Math.sin(ang) * 95),
                });
              }
            }
          }

          // Bullet hits enemy
          const hitW = e.type === 'cruiser' ? 13 : e.type === 'wing' ? 11 : 9;
          const hitH = 8;
          let destroyed = false;
          for (let j = s.bullets.length - 1; j >= 0; j--) {
            const b = s.bullets[j];
            if (Math.abs(b.x - e.x) <= hitW && Math.abs(b.y - e.y) <= hitH) {
              s.bullets.splice(j, 1);
              e.hp -= 1;
              e.flash = 0.08;
              if (e.hp <= 0) {
                destroyed = true;
                break;
              } else {
                playSpaceHit();
              }
            }
          }

          if (destroyed) {
            spawnExplosion(e.x, e.y, e.type === 'cruiser' ? 18 : 11);
            playSpaceExplosion();
            s.score += e.pts;
            s.kills += 1;
            const nextWave = 1 + Math.floor(s.kills / 12);
            if (nextWave !== s.wave) {
              s.wave = nextWave;
              setWave(nextWave);
            }
            setScore(s.score);
            syncBest(s.score);

            // Drop monochrome pixel powerup occasionally
            if (Math.random() < (e.type === 'cruiser' ? 0.35 : 0.08)) {
              s.powerups.push({
                x: e.x,
                y: e.y,
                kind: Math.random() < 0.72 ? 'rapid' : 'life',
                vy: 46,
              });
            }

            s.enemies.splice(i, 1);
            continue;
          }

          // Enemy collides with player
          if (p.invuln <= 0 && Math.abs(e.x - p.x) <= hitW + 6 && Math.abs(e.y - p.y) <= hitH + 6) {
            spawnExplosion(e.x, e.y, 12);
            s.enemies.splice(i, 1);
            damagePlayer();
            continue;
          }

          if (e.y > H + 20) {
            s.enemies.splice(i, 1);
          }
        }

        // Update enemy bullets
        for (let i = s.enemyBullets.length - 1; i >= 0; i--) {
          const eb = s.enemyBullets[i];
          eb.x += eb.vx * dt;
          eb.y += eb.vy * dt;
          if (eb.y > H + 10 || eb.x < -10 || eb.x > W + 10) {
            s.enemyBullets.splice(i, 1);
            continue;
          }
          if (p.invuln <= 0 && Math.abs(eb.x - p.x) <= 7 && Math.abs(eb.y - p.y) <= 7) {
            s.enemyBullets.splice(i, 1);
            damagePlayer();
          }
        }

        // Update powerups
        for (let i = s.powerups.length - 1; i >= 0; i--) {
          const pw = s.powerups[i];
          pw.y += pw.vy * dt;
          if (Math.abs(pw.x - p.x) <= 13 && Math.abs(pw.y - p.y) <= 13) {
            playSpacePowerup();
            if (pw.kind === 'rapid') {
              p.rapidTimer = 7.5;
            } else {
              s.lives = Math.min(5, s.lives + 1);
              setLives(s.lives);
            }
            s.powerups.splice(i, 1);
            continue;
          }
          if (pw.y > H + 14) s.powerups.splice(i, 1);
        }
      }

      // Update pixel explosion particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) s.particles.splice(i, 1);
      }

      // ==================== RENDER PURE BLACK & WHITE PIXEL SPACE ====================
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;

        // 1. Pure black space background
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, W, H);

        // 2. Pure white pixel stars
        for (let i = 0; i < s.stars.length; i++) {
          const st = s.stars[i];
          if (Math.sin(s.tick * 4 + st.blinkPhase) > -0.75) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.round(st.x), Math.round(st.y), st.size, st.size);
          }
        }

        // 3. Power-ups
        for (let i = 0; i < s.powerups.length; i++) {
          const pw = s.powerups[i];
          if (Math.floor(s.tick * 10) % 2 === 0 || pw.y < H - 40) {
            drawSprite(ctx, POWERUP_SPRITES[pw.kind], pw.x, pw.y, 2);
          }
        }

        // 4. Enemies
        for (let i = 0; i < s.enemies.length; i++) {
          const e = s.enemies[i];
          if (e.flash > 0 && Math.floor(s.tick * 30) % 2 === 0) continue;
          drawSprite(ctx, ENEMY_SPRITES[e.type], e.x, e.y, PX);
        }

        // 5. Player starfighter + flickering pixel thruster
        const p = s.player;
        if (statusRef.current !== 'gameover') {
          const blinkHide = p.invuln > 0 && Math.floor(s.tick * 18) % 2 === 0;
          if (!blinkHide) {
            drawSprite(ctx, PLAYER_SPRITE, p.x, p.y, PX);
            // Animated white thruster flame
            const flameH = Math.floor(s.tick * 24) % 2 === 0 ? 4 : 2;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.round(p.x - 1), Math.round(p.y + 10), 2, flameH);
          }
        }

        // 6. Player white pixel laser bolts
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < s.bullets.length; i++) {
          const b = s.bullets[i];
          ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 4), 2, 6);
        }

        // 7. Enemy white pixel bullets (hollow diamond / square)
        for (let i = 0; i < s.enemyBullets.length; i++) {
          const eb = s.enemyBullets[i];
          const ex = Math.round(eb.x - 2);
          const ey = Math.round(eb.y - 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(ex, ey, 4, 4);
          ctx.fillStyle = '#000000';
          ctx.fillRect(ex + 1, ey + 1, 2, 2);
        }

        // 8. White pixel explosion sparks
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < s.particles.length; i++) {
          const pt = s.particles[i];
          ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
        }

        // 9. Rapid-fire indicator bar at bottom of space screen
        if (p.rapidTimer > 0 && statusRef.current === 'playing') {
          const ratio = Math.min(1, p.rapidTimer / 7.5);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.strokeRect(8, H - 9, 56, 5);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(10, H - 7, Math.round(52 * ratio), 1);
        }

        // 10. Crisp 1-bit monochrome overlay banner (Idle / Paused / Game Over)
        if (statusRef.current !== 'playing') {
          ctx.fillStyle = '#000000';
          ctx.fillRect(22, H / 2 - 44, W - 44, 88);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.strokeRect(22, H / 2 - 44, W - 44, 88);

          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.font = 'bold 16px "IBM Plex Mono", "Courier New", monospace';
          const title =
            statusRef.current === 'gameover'
              ? 'GAME OVER'
              : statusRef.current === 'paused'
                ? 'PAUSED'
                : 'SPACE PIXEL';
          ctx.fillText(title, W / 2, H / 2 - 12);

          ctx.font = 'bold 9px "IBM Plex Mono", "Courier New", monospace';
          const sub =
            statusRef.current === 'gameover'
              ? `SCORE ${String(s.score).padStart(4, '0')} · SPACE / TAP`
              : 'WASD / MŨI TÊN / KÉO TAY';
          ctx.fillText(sub, W / 2, H / 2 + 10);

          ctx.font = '9px "IBM Plex Mono", "Courier New", monospace';
          ctx.fillText('BẤM ĐỂ BẮT ĐẦU', W / 2, H / 2 + 28);
        }
      }

      rafId = requestAnimationFrame(step);
    };

    const damagePlayer = () => {
      const s = stateRef.current;
      spawnExplosion(s.player.x, s.player.y, 18);
      playSpaceExplosion();
      s.lives -= 1;
      setLives(Math.max(0, s.lives));
      if (s.lives <= 0) {
        playSnakeGameOver();
        setStatus('gameover');
      } else {
        s.player.invuln = 1.8;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [syncBest]);

  const handleCanvasPointer = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    touchDragRef.current.x = Math.max(14, Math.min(W - 14, x));
    touchDragRef.current.y = Math.max(36, Math.min(H - 16, y));
  };

  const handlePadDown = (key) => (e) => {
    e.preventDefault();
    padRef.current[key] = true;
    if (statusRef.current === 'idle' || statusRef.current === 'gameover') startNewGame();
  };

  const handlePadUp = (key) => () => {
    padRef.current[key] = false;
  };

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
        userSelect: 'none',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            onClick={() => setAutoFire((a) => !a)}
            style={{ minWidth: 'auto', padding: '1px 6px', fontSize: '11px' }}
          >
            {autoFire ? 'Tự bắn: Bật' : 'Tự bắn: Tắt'}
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

      {/* Pure Black & White Space Screen Frame */}
      <div
        style={{
          flexGrow: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#000000',
          border: '3px inset #808080',
          padding: '4px',
        }}
      >
        {/* 1-Bit Monochrome Space HUD */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#000000',
            color: '#ffffff',
            borderBottom: '1px solid #ffffff',
            padding: '2px 6px',
            fontFamily: '"IBM Plex Mono", "Courier New", monospace',
            fontWeight: 700,
            fontSize: '11px',
            letterSpacing: '0.8px',
          }}
        >
          <span>{String(score).padStart(4, '0')}</span>
          <span>
            W{String(wave).padStart(2, '0')} · {'▲'.repeat(Math.max(0, lives))}
          </span>
          <span>HI {String(bestScore).padStart(4, '0')}</span>
        </div>

        {/* Black Space Pixel Canvas */}
        <div
          style={{
            flexGrow: 1,
            minHeight: 0,
            minWidth: 0,
            width: '100%',
            containerType: 'size',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#000000',
            overflow: 'hidden',
          }}
        >
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            style={{
              width: `min(100cqw, calc(100cqh * ${W} / ${H}))`,
              height: `min(100cqh, calc(100cqw * ${H} / ${W}))`,
              display: 'block',
              backgroundColor: '#000000',
              border: '1px solid rgba(255, 255, 255, 0.22)',
              imageRendering: 'pixelated',
              touchAction: 'none',
              cursor: 'crosshair',
            }}
            onPointerDown={(e) => {
              if (statusRef.current === 'idle' || statusRef.current === 'gameover') {
                startNewGame();
              } else if (statusRef.current === 'paused') {
                setStatus('playing');
              }
              touchDragRef.current.active = true;
              handleCanvasPointer(e);
              e.currentTarget.setPointerCapture?.(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!touchDragRef.current.active) return;
              handleCanvasPointer(e);
            }}
            onPointerUp={() => {
              touchDragRef.current.active = false;
            }}
            onPointerCancel={() => {
              touchDragRef.current.active = false;
            }}
          />
        </div>
      </div>

      {/* Tactile Arcade Controls (Mouse / Mobile Touch Friendly) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '6px',
        }}
      >
        <span style={{ fontSize: '11px', color: '#222' }}>
          [P] Đạn 3 tia · [+] Thêm mạng
        </span>
        <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
          {[
            { key: 'left', label: '◀', minW: '28px' },
            { key: 'up', label: '▲', minW: '28px' },
            { key: 'down', label: '▼', minW: '28px' },
            { key: 'right', label: '▶', minW: '28px' },
            { key: 'fire', label: 'FIRE', minW: '42px' },
          ].map((btn) => (
            <button
              key={btn.key}
              type="button"
              onPointerDown={handlePadDown(btn.key)}
              onPointerUp={handlePadUp(btn.key)}
              onPointerLeave={handlePadUp(btn.key)}
              onPointerCancel={handlePadUp(btn.key)}
              style={{ minWidth: btn.minW, padding: '1px 6px', fontWeight: 'bold' }}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

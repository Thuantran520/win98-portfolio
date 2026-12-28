import { lazy, Suspense, useEffect, useState } from 'react';
import { Rnd } from 'react-rnd';
import Terminal from './Terminal';

const Browser = lazy(() => import('./Browser'));
const Myproject = lazy(() => import('./Myproject'));
const MinesweeperGame = lazy(() => import('./MinesweeperGame'));
const WordleGame = lazy(() => import('./WordleGame'));
const SnakeGame = lazy(() => import('./SnakeGame'));
const SpaceShooterGame = lazy(() => import('./SpaceShooterGame'));
const ChessGame = lazy(() => import('./ChessGame'));
const ContactApp = lazy(() => import('./ContactApp'));
const CertificatesApp = lazy(() => import('./CertificatesApp'));
const CvApp = lazy(() => import('./CvApp'));

const DEFAULT_SIZES = {
  terminal: { x: 115, y: 38, width: 520, height: 340 },
  browser: { x: 130, y: 32, width: 660, height: 460 },
  projects: { x: 150, y: 52, width: 560, height: 400 },
  certificates: { x: 135, y: 36, width: 610, height: 420 },
  cv: { x: 120, y: 24, width: 680, height: 490 },
  contact: { x: 145, y: 42, width: 540, height: 390 },
  minesweeper: { x: 170, y: 40, width: 420, height: 420 },
  wordle: { x: 175, y: 34, width: 410, height: 470 },
  snake: { x: 170, y: 40, width: 470, height: 430 },
  spaceshooter: { x: 180, y: 34, width: 410, height: 470 },
  chess: { x: 185, y: 36, width: 430, height: 450 },
};

function computeInitialBounds(initial, isFullscreen2D) {
  if (!isFullscreen2D || typeof window === 'undefined') {
    return initial;
  }
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const usableH = Math.max(220, vh - 36);
  if (vw <= 768) {
    const pad = 4;
    const width = Math.max(240, Math.min(initial.width, vw - pad * 2));
    const height = Math.max(200, Math.min(initial.height, usableH - pad * 2));
    const x = Math.max(pad, Math.floor((vw - width) / 2));
    const y = Math.max(pad, Math.min(12, Math.floor((usableH - height) / 2)));
    return { x, y, width, height };
  }
  const width = Math.min(initial.width, vw - 16);
  const height = Math.min(initial.height, usableH - 16);
  const x = Math.max(8, Math.min(initial.x, vw - width - 8));
  const y = Math.max(8, Math.min(initial.y, usableH - height - 8));
  return { x, y, width, height };
}

export default function WindowApp({
  appData,
  isActive,
  isFullscreen2D = false,
  onMinimize,
  onMaximize,
  onClose,
  onFocus,
  onOpenApp,
}) {
  const [isClosing, setIsClosing] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const initial = DEFAULT_SIZES[appData.id] || { x: 140, y: 40, width: 480, height: 340 };
  const [bounds, setBounds] = useState(() => computeInitialBounds(initial, isFullscreen2D));

  useEffect(() => {
    if (!isFullscreen2D) return;
    const clampToViewport = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const usableH = Math.max(220, vh - 36);
      const pad = vw <= 768 ? 4 : 8;
      setBounds((prev) => {
        const width = Math.max(Math.min(260, vw - pad * 2), Math.min(prev.width, vw - pad * 2));
        const height = Math.max(180, Math.min(prev.height, usableH - pad * 2));
        const x = Math.max(pad, Math.min(prev.x, vw - width - pad));
        const y = Math.max(pad, Math.min(prev.y, usableH - height - pad));
        if (x === prev.x && y === prev.y && width === prev.width && height === prev.height) {
          return prev;
        }
        return { x, y, width, height };
      });
    };
    window.addEventListener('resize', clampToViewport);
    return () => window.removeEventListener('resize', clampToViewport);
  }, [isFullscreen2D]);

  const isNarrowMobile = isFullscreen2D && typeof window !== 'undefined' && window.innerWidth <= 768;

  const handleAnimatedClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 130);
  };

  return (
    <Rnd
      size={{ width: bounds.width, height: bounds.height }}
      position={{ x: bounds.x, y: bounds.y }}
      minWidth={isNarrowMobile ? 240 : 280}
      minHeight={180}
      bounds="parent"
      dragHandleClassName="title-bar"
      onMouseDown={onFocus}
      disableDragging={appData.isMaximized || appData.isMinimized}
      enableResizing={!appData.isMaximized && !appData.isMinimized}
      onDragStart={() => setIsInteracting(true)}
      onDragStop={(_, d) => {
        setIsInteracting(false);
        setBounds((prev) => ({ ...prev, x: d.x, y: d.y }));
      }}
      onResizeStart={() => setIsInteracting(true)}
      onResizeStop={(_, __, ref, ___, pos) => {
        setIsInteracting(false);
        setBounds({
          width: ref.offsetWidth,
          height: ref.offsetHeight,
          x: pos.x,
          y: pos.y,
        });
      }}
      className={[
        !isInteracting ? 'win98-rnd-smooth' : '',
        appData.isMaximized ? 'maximized-window' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        pointerEvents: appData.isMinimized ? 'none' : 'auto',
        zIndex: appData.zIndex,
      }}
    >
      <div
        className={`window win98-window-shell ${isClosing ? 'closing' : ''} ${
          appData.isMinimized ? 'minimized' : ''
        }`}
      >
        <div
          className={`title-bar ${isActive ? '' : 'inactive'}`}
          onDoubleClick={onMaximize}
        >
          <div className="title-bar-text" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <img src={appData.icon} width="16" height="16" alt="icon" style={{ imageRendering: 'pixelated' }} />
            {appData.title}
          </div>
          <div className="title-bar-controls">
            <button
              type="button"
              aria-label="Minimize"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onMinimize();
              }}
            />
            <button
              type="button"
              aria-label={appData.isMaximized ? 'Restore' : 'Maximize'}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onMaximize();
              }}
            />
            <button
              type="button"
              aria-label="Close"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                handleAnimatedClose();
              }}
            />
          </div>
        </div>

        {/* NỘI DUNG BÊN TRONG CỬA SỔ */}
        <div
          className="window-body"
          style={{
            flexGrow: 1,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            padding: appData.id === 'browser' ? 0 : '5px',
            fontSize: appData.id === 'terminal' ? (appData.isMaximized ? '16px' : '13px') : '12px',
            backgroundColor: appData.id === 'terminal' ? '#000' : '#c0c0c0',
            color: appData.id === 'terminal' ? '#0f0' : '#000',
          }}
        >
          {appData.id === 'terminal' && <Terminal closeApp={handleAnimatedClose} onOpenApp={onOpenApp} />}

          <Suspense
            fallback={
              <div style={{ padding: '16px', fontFamily: '"IBM Plex Mono", monospace', fontSize: '12px' }}>
                Đang tải ứng dụng...
              </div>
            }
          >
            {appData.id === 'browser' && <Browser />}

            {appData.id === 'projects' && (
              <div style={{ backgroundColor: '#fff', height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Myproject />
              </div>
            )}

            {appData.id === 'certificates' && <CertificatesApp />}

            {appData.id === 'cv' && <CvApp />}

            {appData.id === 'contact' && <ContactApp />}

            {appData.id === 'minesweeper' && <MinesweeperGame />}

            {appData.id === 'wordle' && <WordleGame isActive={isActive} />}

            {appData.id === 'snake' && <SnakeGame isActive={isActive} />}

            {appData.id === 'spaceshooter' && <SpaceShooterGame isActive={isActive} />}

            {appData.id === 'chess' && <ChessGame isMaximized={appData.isMaximized} />}
          </Suspense>
        </div>
      </div>
    </Rnd>
  );
}

import { useState } from 'react';
import { Rnd } from 'react-rnd';
import Terminal from './Terminal';
import Browser from './Browser';
import Myproject from './Myproject';
import MinesweeperGame from './MinesweeperGame';
import WordleGame from './WordleGame';
import SnakeGame from './SnakeGame';
import ChessGame from './ChessGame';
import ContactApp from './ContactApp';
import CertificatesApp from './CertificatesApp';

const DEFAULT_SIZES = {
  terminal: { x: 115, y: 38, width: 520, height: 340 },
  browser: { x: 130, y: 32, width: 660, height: 460 },
  projects: { x: 150, y: 52, width: 560, height: 400 },
  certificates: { x: 135, y: 36, width: 610, height: 420 },
  contact: { x: 145, y: 42, width: 540, height: 390 },
  minesweeper: { x: 170, y: 40, width: 420, height: 420 },
  wordle: { x: 175, y: 34, width: 410, height: 470 },
  snake: { x: 170, y: 40, width: 470, height: 430 },
  chess: { x: 185, y: 36, width: 430, height: 450 },
};

export default function WindowApp({
  appData,
  isActive,
  onMinimize,
  onMaximize,
  onClose,
  onFocus,
  onOpenApp,
}) {
  const [isClosing, setIsClosing] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const initial = DEFAULT_SIZES[appData.id] || { x: 140, y: 40, width: 480, height: 340 };

  const handleAnimatedClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 130);
  };

  return (
    <Rnd
      default={initial}
      minWidth={280}
      minHeight={200}
      bounds="parent"
      dragHandleClassName="title-bar"
      onMouseDown={onFocus}
      disableDragging={appData.isMaximized || appData.isMinimized}
      enableResizing={!appData.isMaximized && !appData.isMinimized}
      onDragStart={() => setIsInteracting(true)}
      onDragStop={() => setIsInteracting(false)}
      onResizeStart={() => setIsInteracting(true)}
      onResizeStop={() => setIsInteracting(false)}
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

          {appData.id === 'browser' && <Browser />}

          {appData.id === 'projects' && (
            <div style={{ backgroundColor: '#fff', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Myproject />
            </div>
          )}

          {appData.id === 'certificates' && <CertificatesApp />}

          {appData.id === 'contact' && <ContactApp />}

          {appData.id === 'minesweeper' && <MinesweeperGame />}

          {appData.id === 'wordle' && <WordleGame isActive={isActive} />}

          {appData.id === 'snake' && <SnakeGame isActive={isActive} />}

          {appData.id === 'chess' && <ChessGame isMaximized={appData.isMaximized} />}
        </div>
      </div>
    </Rnd>
  );
}

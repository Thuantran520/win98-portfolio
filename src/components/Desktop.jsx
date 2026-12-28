import { useEffect, useMemo, useState } from 'react';
import WindowApp from './WindowApp';
import Taskbar from './Taskbar';
import { playUiClick } from '../utils/retroSound';
import './Desktop.css';

const WALLPAPERS = [
  {
    name: 'Win98 Teal',
    style: { backgroundColor: '#008080' },
  },
  {
    name: 'Clouds 98',
    style: {
      background: 'linear-gradient(180deg, #4b89c8 0%, #86b7e3 55%, #d9eaf7 100%)',
    },
  },
  {
    name: 'Matrix Grid',
    style: {
      backgroundColor: '#07140d',
      backgroundImage:
        'linear-gradient(rgba(34,197,94,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(34,197,94,0.12) 1px, transparent 1px)',
      backgroundSize: '28px 28px',
    },
  },
  {
    name: 'Midnight Slate',
    style: {
      background: 'linear-gradient(135deg, #1b263b 0%, #0d1b2a 100%)',
    },
  },
];

export default function Desktop({ onPowerOff, isFullscreen2D = false }) {
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);
  const [wallpaperIdx, setWallpaperIdx] = useState(0);
  const [contextMenu, setContextMenu] = useState(null); // { x, y } | null
  const [showSystemInfo, setShowSystemInfo] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    if (!isFullscreen2D) return;
    const onResize = () => setIsMobileViewport(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [isFullscreen2D]);

  const isMobile2D = isFullscreen2D && isMobileViewport;

  const [apps, setApps] = useState([
    { id: 'terminal', title: 'MS-DOS Prompt', icon: '/icons/ms_dos.png', isOpen: true, isMinimized: false, isMaximized: false, zIndex: 2 },
    { id: 'projects', title: 'My Projects.folder', icon: '/icons/projects.png', isOpen: true, isMinimized: true, isMaximized: false, zIndex: 1 },
    { id: 'browser', title: 'Internet Explorer', icon: '/icons/browser.png', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 0 },
    { id: 'certificates', title: 'Certificates.exe', icon: '/icons/certificate.png', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 0 },
    { id: 'cv', title: 'CV_MinhThuan.pdf', icon: '/icons/certificate.png', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 0 },
    { id: 'contact', title: 'Contact.exe', icon: '/icons/mail.png', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 0 },
    { id: 'minesweeper', title: 'Minesweeper.exe', icon: '/icons/minesweeper.png', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 0 },
    { id: 'wordle', title: 'Wordle.exe', icon: '/icons/wordle.png', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 0 },
    { id: 'snake', title: 'Snake.exe', icon: '/icons/snake.png', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 0 },
    { id: 'spaceshooter', title: 'Space.exe', icon: '/icons/spaceshooter.svg', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 0 },
    { id: 'chess', title: 'Chess.exe', icon: '/icons/chess.png', isOpen: false, isMinimized: false, isMaximized: false, zIndex: 0 },
  ]);

  const activeAppId = useMemo(() => {
    const visible = apps.filter((a) => a.isOpen && !a.isMinimized);
    if (visible.length === 0) return null;
    return visible.reduce((top, cur) => (cur.zIndex > top.zIndex ? cur : top), visible[0]).id;
  }, [apps]);

  const getNextZ = (list) => Math.max(0, ...list.map((a) => a.zIndex)) + 1;

  const bringToFront = (id) => {
    setIsStartMenuOpen(false);
    setContextMenu(null);
    setApps((prev) => {
      const nextZ = getNextZ(prev);
      return prev.map((app) => (app.id === id ? { ...app, zIndex: nextZ } : app));
    });
  };

  const handleTaskbarClick = (id) => {
    setIsStartMenuOpen(false);
    setContextMenu(null);
    setApps((prev) => {
      const target = prev.find((a) => a.id === id);
      if (!target) return prev;
      const visible = prev.filter((a) => a.isOpen && !a.isMinimized);
      const topId = visible.length
        ? visible.reduce((t, c) => (c.zIndex > t.zIndex ? c : t), visible[0]).id
        : null;
      const nextZ = getNextZ(prev);

      if (target.isMinimized || topId !== id) {
        return prev.map((app) =>
          app.id === id ? { ...app, isMinimized: false, zIndex: nextZ } : app
        );
      }
      return prev.map((app) => (app.id === id ? { ...app, isMinimized: true } : app));
    });
  };

  const minimizeApp = (id) => {
    setApps((prev) => prev.map((app) => (app.id === id ? { ...app, isMinimized: true } : app)));
  };

  const closeApp = (id) => {
    setApps((prev) =>
      prev.map((app) =>
        app.id === id ? { ...app, isOpen: false, isMinimized: false, isMaximized: false } : app
      )
    );
  };

  const toggleMaximize = (id) => {
    setApps((prev) => {
      const nextZ = getNextZ(prev);
      return prev.map((app) =>
        app.id === id ? { ...app, isMaximized: !app.isMaximized, zIndex: nextZ } : app
      );
    });
  };

  const openApp = (id) => {
    playUiClick();
    setIsStartMenuOpen(false);
    setContextMenu(null);
    setApps((prev) => {
      const nextZ = getNextZ(prev);
      return prev.map((app) =>
        app.id === id ? { ...app, isOpen: true, isMinimized: false, zIndex: nextZ } : app
      );
    });
  };

  const minimizeAll = () => {
    setIsStartMenuOpen(false);
    setContextMenu(null);
    setApps((prev) => prev.map((app) => ({ ...app, isMinimized: true })));
  };

  const handleDesktopContextMenu = (e) => {
    // Only open desktop context menu when right-clicking the desktop background itself
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.clientWidth / rect.width || 1;
    const scaleY = e.currentTarget.clientHeight / rect.height || 1;
    const x = Math.min(e.currentTarget.clientWidth - 185, Math.max(10, (e.clientX - rect.left) * scaleX));
    const y = Math.min(e.currentTarget.clientHeight - 190, Math.max(10, (e.clientY - rect.top) * scaleY));
    setIsStartMenuOpen(false);
    setContextMenu({ x, y });
  };

  const currentWallpaper = WALLPAPERS[wallpaperIdx];

  return (
    <div
      className={isFullscreen2D ? 'desktop-root desktop-fullscreen-2d' : 'desktop-root'}
      style={{
        ...currentWallpaper.style,
        height: '100%',
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
      }}
      onContextMenu={handleDesktopContextMenu}
      onMouseDown={() => {
        if (isStartMenuOpen) setIsStartMenuOpen(false);
        if (contextMenu) setContextMenu(null);
      }}
    >
      {/* =============== KHU VỰC DESKTOP ICONS (Tự động xếp 2 cột gọn gàng) =============== */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flexWrap: 'wrap',
          alignContent: 'flex-start',
          gap: isMobile2D ? '8px 6px' : '12px 10px',
          padding: isMobile2D ? '10px 8px' : '18px 20px',
          maxHeight: 'calc(100% - 46px)',
          width: 'fit-content',
          maxWidth: '100%',
        }}
      >
        {apps.map((app) => (
          <div
            key={app.id}
            className="desktop-icon"
            tabIndex="0"
            onClick={() => {
              if (isMobile2D) openApp(app.id);
            }}
            onDoubleClick={() => {
              if (!isMobile2D) openApp(app.id);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') openApp(app.id);
            }}
          >
            <img src={app.icon} alt={app.title} style={{ imageRendering: 'pixelated' }} />
            <span>{app.title}</span>
          </div>
        ))}
      </div>

      {/* RIGHT-CLICK DESKTOP CONTEXT MENU */}
      {contextMenu && (
        <div
          className="window"
          style={{
            position: 'absolute',
            left: `${contextMenu.x}px`,
            top: `${contextMenu.y}px`,
            width: '180px',
            zIndex: 10050,
            padding: '2px',
          }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="window-body start-menu-items">
            <button
              type="button"
              className="menu-item"
              onClick={() => {
                setWallpaperIdx((i) => (i + 1) % WALLPAPERS.length);
                setContextMenu(null);
              }}
            >
              Đổi hình nền ({currentWallpaper.name})
            </button>
            <button type="button" className="menu-item" onClick={() => openApp('browser')}>
              Mở Báo Portfolio (IE)
            </button>
            <button type="button" className="menu-item" onClick={() => openApp('terminal')}>
              Mở Terminal.exe
            </button>
            <button type="button" className="menu-item" onClick={minimizeAll}>
              Thu nhỏ tất cả cửa sổ
            </button>
            <hr style={{ width: '100%', margin: '2px 0' }} />
            <button
              type="button"
              className="menu-item"
              onClick={() => {
                setShowSystemInfo(true);
                setContextMenu(null);
              }}
            >
              System Properties...
            </button>
          </div>
        </div>
      )}

      {/* CLASSIC WIN98 SYSTEM PROPERTIES DIALOG */}
      {showSystemInfo && (
        <div
          className="window win98-window-shell"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '340px',
            maxWidth: 'calc(100% - 16px)',
            height: 'auto',
            zIndex: 10060,
          }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="title-bar">
            <div className="title-bar-text">System Properties — Windows 98</div>
            <div className="title-bar-controls">
              <button type="button" aria-label="Close" onClick={() => setShowSystemInfo(false)} />
            </div>
          </div>
          <div className="window-body" style={{ padding: '12px', fontSize: '12px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px' }}>
              <img src="https://win98icons.alexmeub.com/icons/png/computer_explorer-4.png" alt="PC" width="40" />
              <div>
                <b>Microsoft Windows 98 SE (3D Web Edition)</b>
                <div style={{ color: '#444', marginTop: '2px' }}>Registered to: Trần Phan Minh Thuận</div>
              </div>
            </div>
            <fieldset style={{ padding: '8px', marginBottom: '10px' }}>
              <legend>System Specs</legend>
              <div>• Engine: React 19 + Three.js / R3F</div>
              <div>• Wallpaper: {currentWallpaper.name}</div>
              <div>• Apps Installed: {apps.length}</div>
            </fieldset>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowSystemInfo(false)}>
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RENDER CÁC CỬA SỔ APP */}
      {apps.map(
        (app) =>
          app.isOpen && (
            <WindowApp
              key={app.id}
              appData={app}
              isActive={activeAppId === app.id}
              isFullscreen2D={isFullscreen2D}
              onMinimize={() => minimizeApp(app.id)}
              onMaximize={() => toggleMaximize(app.id)}
              onClose={() => closeApp(app.id)}
              onFocus={() => bringToFront(app.id)}
              onOpenApp={openApp}
            />
          )
      )}

      {/* THANH TASKBAR */}
      <Taskbar
        apps={apps}
        activeAppId={activeAppId}
        isFullscreen2D={isFullscreen2D}
        isMenuOpen={isStartMenuOpen}
        setIsMenuOpen={setIsStartMenuOpen}
        onToggleApp={handleTaskbarClick}
        onOpenApp={openApp}
        onShowDesktop={minimizeAll}
        onPowerOff={onPowerOff}
      />
    </div>
  );
}

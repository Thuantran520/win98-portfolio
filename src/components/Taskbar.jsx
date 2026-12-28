import { useEffect, useState } from 'react';
import './Taskbar.css';

export default function Taskbar({
  apps,
  activeAppId,
  isFullscreen2D = false,
  isMenuOpen,
  setIsMenuOpen,
  onToggleApp,
  onOpenApp,
  onShowDesktop,
  onPowerOff,
}) {
  const [timeText, setTimeText] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const id = setInterval(() => {
      setTimeText(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 10000);
    return () => clearInterval(id);
  }, []);

  const handleOpenApp = (id) => {
    onOpenApp(id);
    setIsMenuOpen(false);
  };

  return (
    <div className="taskbar-container" onMouseDown={(e) => e.stopPropagation()}>
      <button
        type="button"
        className={`start-button ${isMenuOpen ? 'active' : ''}`}
        onClick={() => setIsMenuOpen(!isMenuOpen)}
      >
        <img
          src="https://win98icons.alexmeub.com/icons/png/windows_slanted-1.png"
          alt="start"
          style={{ width: 16, marginRight: 5 }}
        />
        Start
      </button>

      {isMenuOpen && (
        <div className="window start-menu">
          <div className="start-menu-layout">
            <div className="start-menu-sidebar">
              <span>Windows 98</span>
            </div>
            <div className="window-body start-menu-items">
              <button type="button" className="menu-item" onClick={() => handleOpenApp('browser')}>
                <img src="/icons/browser.png" alt="" width="16" height="16" style={{ marginRight: 6, verticalAlign: 'middle', imageRendering: 'pixelated' }} />
                Về bản thân (IE)
              </button>
              <button type="button" className="menu-item" onClick={() => handleOpenApp('projects')}>
                <img src="/icons/projects.png" alt="" width="16" height="16" style={{ marginRight: 6, verticalAlign: 'middle', imageRendering: 'pixelated' }} />
                Dự án (Projects)
              </button>
              <button type="button" className="menu-item" onClick={() => handleOpenApp('certificates')}>
                <img src="/icons/certificate.png" alt="" width="16" height="16" style={{ marginRight: 6, verticalAlign: 'middle', imageRendering: 'pixelated' }} />
                Chứng chỉ (Certificates)
              </button>
              <button type="button" className="menu-item" onClick={() => handleOpenApp('cv')}>
                <img src="/icons/certificate.png" alt="" width="16" height="16" style={{ marginRight: 6, verticalAlign: 'middle', imageRendering: 'pixelated' }} />
                Tải CV (PDF)
              </button>
              <button type="button" className="menu-item" onClick={() => handleOpenApp('contact')}>
                <img src="/icons/mail.png" alt="" width="16" height="16" style={{ marginRight: 6, verticalAlign: 'middle', imageRendering: 'pixelated' }} />
                Liên hệ (Outlook 98)
              </button>
              <button type="button" className="menu-item" onClick={() => handleOpenApp('terminal')}>
                <img src="/icons/ms_dos.png" alt="" width="16" height="16" style={{ marginRight: 6, verticalAlign: 'middle', imageRendering: 'pixelated' }} />
                MS-DOS Prompt
              </button>
              <button type="button" className="menu-item" onClick={() => handleOpenApp('minesweeper')}>
                <img src="/icons/minesweeper.png" alt="" width="16" height="16" style={{ marginRight: 6, verticalAlign: 'middle', imageRendering: 'pixelated' }} />
                Minesweeper (Gỡ Mìn)
              </button>
              <button type="button" className="menu-item" onClick={() => handleOpenApp('wordle')}>
                <img src="/icons/wordle.png" alt="" width="16" height="16" style={{ marginRight: 6, verticalAlign: 'middle', imageRendering: 'pixelated' }} />
                Wordle 98 (Đoán Chữ)
              </button>
              <button type="button" className="menu-item" onClick={() => handleOpenApp('snake')}>
                <img src="/icons/snake.png" alt="" width="16" height="16" style={{ marginRight: 6, verticalAlign: 'middle', imageRendering: 'pixelated' }} />
                Snake 98 (Cổ điển)
              </button>
              <button type="button" className="menu-item" onClick={() => handleOpenApp('spaceshooter')}>
                <img src="/icons/spaceshooter.svg" alt="" width="16" height="16" style={{ marginRight: 6, verticalAlign: 'middle', imageRendering: 'pixelated' }} />
                Space Pixel (Bắn Máy Bay)
              </button>
              <button type="button" className="menu-item" onClick={() => handleOpenApp('chess')}>
                <img src="/icons/chess.png" alt="" width="16" height="16" style={{ marginRight: 6, verticalAlign: 'middle', imageRendering: 'pixelated' }} />
                Chess 98 (Cờ Vua)
              </button>
              <hr style={{ width: '100%', margin: '3px 0' }} />
              <button
                type="button"
                className="menu-item"
                onClick={() => {
                  setIsMenuOpen(false);
                  onPowerOff?.();
                }}
              >
                <img src="https://win98icons.alexmeub.com/icons/png/shut_down_cool-0.png" alt="" width="16" style={{ marginRight: 6, verticalAlign: 'middle' }} />
                Tắt máy (Shut Down)
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="quick-launch">
        <button type="button" className="quick-launch-btn" title="Show Desktop" onClick={onShowDesktop}>
          <img src="https://win98icons.alexmeub.com/icons/png/desktop_old-0.png" alt="Desktop" />
        </button>
      </div>

      {/* DANH SÁCH ỨNG DỤNG ĐANG MỞ */}
      <div className="taskbar-apps">
        {apps.map(
          (app) =>
            app.isOpen && (
              <button
                type="button"
                key={app.id}
                className={`taskbar-app-btn ${!app.isMinimized && activeAppId === app.id ? 'active' : ''}`}
                onClick={() => onToggleApp(app.id)}
              >
                <img
                  src={app.icon}
                  alt="icon"
                  style={{ width: 16, height: 16, flexShrink: 0, imageRendering: 'pixelated' }}
                />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {app.title}
                </span>
              </button>
            )
        )}
      </div>

      {isFullscreen2D && onPowerOff && (
        <button
          type="button"
          className="taskbar-3d-mobile-btn"
          onClick={onPowerOff}
          title="Quay lại bàn làm việc 3D"
        >
          ← 3D
        </button>
      )}

      <div className="status-bar clock-container">{timeText}</div>
    </div>
  );
}

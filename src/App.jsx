import { Component, useState } from 'react';
import Scene3D from './components/Scene3D';
import Desktop from './components/Desktop';
import NewspaperMode from './components/NewspaperMode';
import './App.css';

function canCreateWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

class Scene3DErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onWebGLFail?.();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function App() {
  const [webglAvailable, setWebglAvailable] = useState(() => canCreateWebGL());
  const [viewMode, setViewMode] = useState(() => (canCreateWebGL() ? '3d' : 'reader')); // '3d' | '2d' | 'reader'

  const handleWebGLFail = () => {
    setWebglAvailable(false);
    setViewMode((prev) => (prev === '3d' ? 'reader' : prev));
  };

  return (
    <div style={{ width: '100%', height: '100dvh', position: 'relative', overflow: 'hidden' }}>
      {/* Mount Scene3D only when WebGL is available, wrapped in ErrorBoundary so WebGL errors never white-screen */}
      {webglAvailable && (
        <div
          style={{
            width: '100%',
            height: '100%',
            visibility: viewMode !== '3d' ? 'hidden' : 'visible',
            pointerEvents: viewMode !== '3d' ? 'none' : 'auto',
          }}
        >
          <Scene3DErrorBoundary onWebGLFail={handleWebGLFail}>
            <Scene3D
              onSwitchTo2D={() => setViewMode('2d')}
              onSwitchToReader={() => setViewMode('reader')}
            />
          </Scene3DErrorBoundary>
        </div>
      )}

      {/* Fullscreen 2D Win98 overlay */}
      {viewMode === '2d' && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            width: '100%',
            height: '100dvh',
            overflow: 'hidden',
          }}
        >
          <Desktop isFullscreen2D onPowerOff={() => setViewMode(webglAvailable ? '3d' : 'reader')} />
          <div
            style={{
              position: 'fixed',
              top: '10px',
              right: '10px',
              zIndex: 99999,
              display: 'flex',
              gap: '6px',
            }}
          >
            <button
              type="button"
              className="back-to-3d-floating-btn"
              onClick={() => setViewMode('reader')}
              style={{
                background: '#f5f2eb',
                color: '#1c1917',
                fontFamily: '"IBM Plex Mono", monospace',
                fontSize: '11px',
                fontWeight: 700,
                padding: '5px 10px',
                border: '1px solid #1c1917',
                cursor: 'pointer',
                boxShadow: 'none',
              }}
            >
              [ BÀI BÁO ]
            </button>
            {webglAvailable && (
              <button
                type="button"
                className="back-to-3d-floating-btn"
                onClick={() => setViewMode('3d')}
                style={{
                  background: '#0a0a0a',
                  color: '#f4f4f5',
                  fontFamily: '"IBM Plex Mono", monospace',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '5px 10px',
                  border: '1px solid rgba(255,255,255,0.28)',
                  cursor: 'pointer',
                  boxShadow: 'none',
                }}
              >
                [ ← 3D DESK ]
              </button>
            )}
          </div>
        </div>
      )}

      {/* Fast Newspaper / Article Reader mode */}
      {viewMode === 'reader' && (
        <NewspaperMode
          onSwitchTo2D={() => setViewMode('2d')}
          onSwitchTo3D={() => {
            if (webglAvailable) setViewMode('3d');
            else setViewMode('2d');
          }}
        />
      )}
    </div>
  );
}

export default App;

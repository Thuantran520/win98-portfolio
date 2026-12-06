import { useState } from 'react';
import Scene3D from './components/Scene3D';
import Desktop from './components/Desktop';
import './App.css';

function App() {
  const [is2DMode, setIs2DMode] = useState(false);

  return (
    <div style={{ width: '100%', height: '100dvh', position: 'relative', overflow: 'hidden' }}>
      {/* Keep Scene3D permanently mounted so toggling 2D <-> 3D never unmounts WebGL/<Html> */}
      <div
        style={{
          width: '100%',
          height: '100%',
          visibility: is2DMode ? 'hidden' : 'visible',
          pointerEvents: is2DMode ? 'none' : 'auto',
        }}
      >
        <Scene3D onSwitchTo2D={() => setIs2DMode(true)} />
      </div>

      {/* Fullscreen 2D overlay */}
      {is2DMode && (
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
          <Desktop isFullscreen2D onPowerOff={() => setIs2DMode(false)} />
          <button
            type="button"
            className="back-to-3d-floating-btn"
            onClick={() => setIs2DMode(false)}
            style={{
              position: 'fixed',
              top: '10px',
              right: '10px',
              zIndex: 99999,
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
        </div>
      )}
    </div>
  );
}

export default App;

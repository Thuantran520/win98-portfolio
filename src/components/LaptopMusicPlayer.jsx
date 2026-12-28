import { useEffect, useRef, useState } from 'react';
import { pauseAmbientForExternalMusic } from '../utils/retroSound';
import './LaptopMusicPlayer.css';

const DEFAULT_PLAYLIST = [
  {
    id: 'yJ6Lbsmb1lY',
    title: 'no more thinking tonight... (minecraft music w/ soft rain)',
    artist: 'Drift Away Ambience',
    duration: 'CHILL',
  },
  {
    id: 'e9iBiAcYv8s',
    title: 'Chia Tay Trong Mưa',
    artist: 'Phương Thanh',
    duration: '90s',
  },
  {
    id: '25efj4hluVQ',
    title: 'Trú Mưa',
    artist: 'Nhóm HKT · POPS MUSIC',
    duration: 'MV',
  },
  {
    id: 'Xy9k49KSiYg',
    title: 'Phượng Buồn',
    artist: 'H2K x Quốc Lượng',
    duration: 'MV',
  },
  {
    id: 'HPL7GjdN-80',
    title: 'Hương Hoa Phai Tàn',
    artist: 'H2K',
    duration: 'MV',
  },
];

const STORAGE_KEY = 'win98_laptop_ytm_playlist_v2';

function extractYouTubeId(input) {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes('youtu.be')) {
      return url.pathname.replace('/', '').slice(0, 11);
    }
    const v = url.searchParams.get('v');
    if (v && v.length >= 11) return v.slice(0, 11);
    const embedMatch = url.pathname.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
    if (embedMatch) return embedMatch[1];
  } catch {
    return null;
  }
  return null;
}

export default function LaptopMusicPlayer({ isFocused, onFocusLaptop }) {
  const [playlist, setPlaylist] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_PLAYLIST;
    } catch {
      return DEFAULT_PLAYLIST;
    }
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoPlayOnLoad, setAutoPlayOnLoad] = useState(false);
  const [volume, setVolume] = useState(75);
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [linkError, setLinkError] = useState('');
  const iframeRef = useRef(null);

  const currentTrack = playlist[currentIndex] || playlist[0];

  const postYtCommand = (func, args = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
  };

  useEffect(() => {
    if (isPlaying) {
      pauseAmbientForExternalMusic();
    }
  }, [isPlaying]);

  useEffect(() => {
    // Sync volume/mute after iframe loads or whenever slider changes
    const applyAudio = () => {
      if (isMuted || volume === 0) {
        postYtCommand('mute');
      } else {
        postYtCommand('unMute');
        postYtCommand('setVolume', [volume]);
      }
    };
    applyAudio();
    const id = setTimeout(applyAudio, 900);
    return () => clearTimeout(id);
  }, [volume, isMuted, currentTrack.id, isPlaying]);

  const selectTrack = (idx) => {
    setAutoPlayOnLoad(true);
    setCurrentIndex(idx);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setAutoPlayOnLoad(true);
    setCurrentIndex((i) => (i - 1 + playlist.length) % playlist.length);
    setIsPlaying(true);
  };

  const handleNext = () => {
    setAutoPlayOnLoad(true);
    setCurrentIndex((i) => (i + 1) % playlist.length);
    setIsPlaying(true);
  };

  const handleTogglePlayPause = () => {
    if (isPlaying) {
      postYtCommand('pauseVideo');
      setIsPlaying(false);
    } else {
      postYtCommand('playVideo');
      setIsPlaying(true);
    }
  };

  const handleAddLink = (e) => {
    e.preventDefault();
    const id = extractYouTubeId(linkInput);
    if (!id) {
      setLinkError('Link YouTube / YT Music không hợp lệ');
      return;
    }
    setLinkError('');
    const newTrack = {
      id,
      title: `Custom Track (${id})`,
      artist: 'YouTube Music',
      duration: 'YT',
    };
    const nextList = [newTrack, ...playlist.filter((t) => t.id !== id)];
    setPlaylist(nextList);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
    setAutoPlayOnLoad(true);
    setCurrentIndex(0);
    setIsPlaying(true);
    setLinkInput('');
  };

  const embedUrl = `https://www.youtube.com/embed/${currentTrack.id}?enablejsapi=1&rel=0&fs=1${
    autoPlayOnLoad ? '&autoplay=1' : ''
  }`;

  return (
    <div
      className={`laptop-screen-frame ${isExpanded ? 'is-expanded' : ''}`}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="ytm-header">
        <div className="ytm-brand">
          <span className="ytm-dot" />
          <span>YouTube Music · Zennetz 90s</span>
        </div>
        <div style={{ display: 'flex', gap: '5px' }}>
          <button
            type="button"
            className={`ytm-btn ${isExpanded ? 'active' : ''}`}
            onClick={() => setIsExpanded((v) => !v)}
            title={isExpanded ? 'Thu nhỏ video để xem danh sách phát' : 'Phóng to video toàn màn hình Laptop'}
          >
            {isExpanded ? '◱ Thu nhỏ' : '⛶ Phóng to'}
          </button>
          <button
            type="button"
            className="ytm-btn"
            onClick={() =>
              window.open(
                `https://music.youtube.com/watch?v=${currentTrack.id}`,
                '_blank',
                'noopener,noreferrer'
              )
            }
          >
            YT Music ↗
          </button>
        </div>
      </div>

      {/* Embedded YouTube Player */}
      <div className="ytm-player-box">
        <iframe
          ref={iframeRef}
          key={currentTrack.id}
          src={embedUrl}
          title={currentTrack.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>

      {/* Now Playing, Playback & Working Volume Slider */}
      <div className="ytm-controls-bar">
        <div className="ytm-now-playing" title={currentTrack.title}>
          [♪] {currentTrack.title}
        </div>
        <div className="ytm-btn-group" style={{ alignItems: 'center' }}>
          <button
            type="button"
            className="ytm-btn"
            onClick={() => setIsMuted((m) => !m)}
            title="Bật / Tắt tiếng"
          >
            {isMuted || volume === 0 ? 'MUTE' : `VOL ${volume}%`}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              const v = Number(e.target.value);
              setVolume(v);
              setIsMuted(v === 0);
            }}
            aria-label="YouTube volume"
            style={{ width: '68px', cursor: 'pointer', accentColor: '#ef4444' }}
          />
          <button type="button" className="ytm-btn" onClick={handlePrev} title="Bài trước">
            |&lt;
          </button>
          <button
            type="button"
            className="ytm-btn"
            onClick={handleTogglePlayPause}
            title="Phát / Tạm dừng"
          >
            {isPlaying ? 'PAUSE' : 'PLAY'}
          </button>
          <button type="button" className="ytm-btn" onClick={handleNext} title="Bài tiếp">
            &gt;|
          </button>
        </div>
      </div>

      {/* Paste any YouTube / YouTube Music link */}
      <form className="ytm-add-bar" onSubmit={handleAddLink}>
        <input
          type="text"
          value={linkInput}
          onChange={(e) => {
            setLinkInput(e.target.value);
            if (linkError) setLinkError('');
          }}
          placeholder="Dán link YouTube / YouTube Music để thêm vào list..."
        />
        <button type="submit" className="ytm-btn">
          + Phát
        </button>
      </form>
      {linkError && (
        <div style={{ fontSize: '10px', color: '#f87171', padding: '2px 10px', background: '#1a0b0e' }}>
          {linkError}
        </div>
      )}

      {/* Playlist */}
      <div className="ytm-playlist">
        {playlist.map((track, idx) => (
          <div
            key={track.id}
            className={`ytm-track ${idx === currentIndex ? 'active' : ''}`}
            onClick={() => selectTrack(idx)}
          >
            <div style={{ overflow: 'hidden' }}>
              <div className="ytm-track-title">
                {idx === currentIndex && isPlaying ? '▶ ' : `${idx + 1}. `}
                {track.title}
              </div>
              <div className="ytm-track-artist">{track.artist}</div>
            </div>
            <span style={{ fontSize: '10px', color: '#9ca3af', flexShrink: 0 }}>{track.duration}</span>
          </div>
        ))}
      </div>

      {!isFocused && (
        <div
          className="laptop-focus-overlay"
          onClick={(e) => {
            e.stopPropagation();
            onFocusLaptop();
          }}
        >
          <span className="laptop-focus-hint">♪ Click để Zoom vào YouTube Music</span>
        </div>
      )}
    </div>
  );
}

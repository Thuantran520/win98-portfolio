import { useEffect, useRef, useState } from 'react';
import avatarCasual from '../assets/avatar-casual.jpg';
import avatarId from '../assets/avatar-id.jpg';
import './Browser.css';

const SECTIONS = [
  { id: 'about', label: 'Trang Nhất' },
  { id: 'projects', label: 'Dự Án' },
  { id: 'skills', label: 'Kỹ Năng' },
  { id: 'contact', label: 'Liên Hệ' },
  { id: 'google', label: 'Google 1998', icon: '/icons/google.png' },
];

const FEATURED_PROJECTS = [
  {
    kicker: 'HỆ THỐNG & MẠNG · RUST · 2026',
    status: 'ACTIVE',
    title: 'RMD — Ứng dụng điều khiển máy tính từ xa (Remote Desktop)',
    summary:
      'Phần mềm điều khiển máy tính từ xa độ trễ thấp trên Windows 10/11 viết bằng Rust, thu màn hình qua DirectX 11/DXGI và truyền tải qua WebTransport/QUIC.',
    highlights: [
      'Thu hình qua DirectX 11 / DXGI Desktop Duplication, truyền qua WebTransport / QUIC over UDP (IPv4/IPv6, Relay P2P)',
      'Đồng bộ 60Hz–240Hz+, TrueColor 4:4:4, Relative Pointer Lock cho game 3D, ký số Authenticode + SHA-256',
      'Tích hợp overlay OCR & dịch phụ đề game thời gian thực (PaddleOCR v4, SQLite, LLM API)',
    ],
    tags: ['Rust', 'DXGI', 'WebTransport', 'QUIC', 'Electron'],
    url: 'https://github.com/Thuantran520/RMD-Releases',
    lead: true,
  },
  {
    kicker: 'MÃ NGUỒN MỞ · TYPESCRIPT + WEBHID · 2026',
    status: 'ACTIVE',
    title: 'OpenMouse-Project — Đóng góp mã nguồn mở',
    summary:
      'Thành viên & Contributor trên OpenMouse-Project: phân tích giao thức thiết bị và xây dựng giao diện điều khiển chuột/bàn phím gaming trực tiếp trên trình duyệt qua WebHID.',
    highlights: [
      'PR #1963 & #2177 (Merged): Thêm artwork, UI điều khiển, đèn receiver & DPI lighting cho chuột Attack Shark V2 Air',
      'PR #2253 (Open, 7/7 checks pass): Hỗ trợ bàn phím cơ Dareu EK75 PRO (keymap editor, lighting preview, macro studio, USB bridge)',
    ],
    tags: ['TypeScript', 'WebHID', 'Open Source'],
    url: 'https://github.com/OpenMouse-Project/openmouse',
  },
  {
    kicker: 'BACKEND & E-COMMERCE · C# / ASP.NET CORE 8 · 2026',
    status: 'SHIPPED',
    title: 'DuThuyenVietAPI — Hệ thống Web API đặt du thuyền',
    summary:
      'Hệ thống RESTful API đặt du thuyền & khách sạn cao cấp xây dựng bằng ASP.NET Core 8.0, Entity Framework Core 8 và SQL Server.',
    highlights: [
      'Xác thực Identity + JWT Bearer, phân quyền RBAC 7 vai trò và chống brute-force',
      'Tích hợp thanh toán kép VNPAY Sandbox (HMAC-SHA512/IPN/QueryDR), PayPal REST API v2 và vé điện tử QR',
    ],
    tags: ['C#', 'ASP.NET Core 8', 'SQL Server', 'JWT'],
    url: 'https://github.com/Thuantran520/DuThuyenVietAPI',
  },
  {
    kicker: 'NHÚNG & IOT · ESP32-S3 · 2026',
    status: 'SHIPPED',
    title: 'IOT-Smarthome — Hệ thống nhà thông minh ESP32-S3',
    summary:
      'Hệ thống nhà thông minh chạy trên vi điều khiển YD-ESP32-S3-N16R8 kết nối cảm biến môi trường, Web Dashboard thời gian thực và cảnh báo Telegram Bot.',
    highlights: [
      'Đọc cảm biến DHT11, LDR 5528, chạy chế độ AUTO/MANUAL, lưu lịch NTP (GMT+7) vào Flash NVS',
      'Web Dashboard lưu trữ SQLite và gửi cảnh báo an ninh tức thì qua Telegram Bot',
    ],
    tags: ['ESP32-S3', 'C/C++', 'SQLite', 'IoT'],
    url: 'https://github.com/Thuantran520/IOT-Smarthome',
  },
  {
    kicker: 'WEB 3D · REACT + THREE.JS · 2026',
    status: 'FEATURED',
    title: 'Windows 98 3D Portfolio',
    summary:
      'Bàn làm việc 3D tương tác xoay 360° kèm màn hình CRT sống động chạy hệ điều hành Windows 98 thật trên trình duyệt.',
    highlights: [
      'Tích hợp Three.js / React Three Fiber với chế độ Ngày/Đêm & kính CRT 3D',
      'Đầy đủ Terminal DOS, Explorer GitHub API, Báo Portfolio & 5 game retro',
    ],
    tags: ['React', 'Three.js', 'R3F', '98.css'],
    url: 'https://github.com/Thuantran520/win98-portfolio',
  },
  {
    kicker: 'BACKEND & CONCURRENCY · REDIS · 2026',
    status: 'SHIPPED',
    title: 'Website Đặt Vé Xem Phim',
    summary:
      'Hệ thống đặt vé xem phim trực tuyến phát triển theo quy trình Agile/Scrum (vai trò Scrum Master / Backend Dev).',
    highlights: [
      'Xử lý tranh chấp đặt ghế đồng thời (race condition / concurrency) bằng Redis',
      'Tích hợp cổng thanh toán trực tuyến MoMo và VNPay',
    ],
    tags: ['JavaScript', 'Redis', 'MoMo/VNPay'],
    url: 'https://github.com/Thuantran520/website-mua-ve-xem-phim',
  },
];

const SKILL_GROUPS = {
  languages: [
    { name: 'C++ (DSA & Competitive)', level: 88 },
    { name: 'JavaScript / React', level: 85 },
    { name: 'Python (Automation & CLI)', level: 84 },
    { name: 'Rust (Systems & Networking)', level: 74 },
    { name: 'C# & Flutter / Dart', level: 76 },
  ],
  focus: [
    'Cấu trúc dữ liệu & Giải thuật (DSA)',
    'Xây dựng công cụ CLI & Automation thực chiến',
    'Phát triển Web tương tác (React, Vite, Three.js)',
    'Quản trị hệ thống (System Admin) & Bảo mật mạng cơ bản',
  ],
};

function GoogleLogo({ compact = false }) {
  return (
    <div className={`g98-logo ${compact ? 'compact' : ''}`}>
      <span style={{ color: '#1a0dab' }}>G</span>
      <span style={{ color: '#d93025' }}>o</span>
      <span style={{ color: '#f9ab00' }}>o</span>
      <span style={{ color: '#1a0dab' }}>g</span>
      <span style={{ color: '#188038' }}>l</span>
      <span style={{ color: '#d93025' }}>e</span>
      <span style={{ color: '#1a0dab' }}>!</span>
    </div>
  );
}

export default function Browser() {
  const [history, setHistory] = useState(['about']);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [avatarIdx, setAvatarIdx] = useState(0);

  // Editable Address bar & Google 1998 Search state
  const [addressInput, setAddressInput] = useState('https://minhthuan-chronicle.dev/about');
  const [searchQuery, setSearchQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // IE 5.0 Upgrades: Zoom, Night Reader Mode, Project Tag Filter, Custom Bookmarks
  const [zoomPct, setZoomPct] = useState(100);
  const [darkReader, setDarkReader] = useState(false);
  const [projectFilter, setProjectFilter] = useState('ALL');
  const [bookmarks, setBookmarks] = useState([
    { id: 'bm-about', label: 'Trang Nhất', tab: 'about' },
    { id: 'bm-projects', label: 'Dự Án', tab: 'projects' },
    { id: 'bm-skills', label: 'Kỹ Năng', tab: 'skills' },
    { id: 'bm-contact', label: 'Liên Hệ', tab: 'contact' },
    { id: 'bm-google', label: 'Google 1998', tab: 'google', icon: '/icons/google.png' },
  ]);
  const [bookmarkSavedFlash, setBookmarkSavedFlash] = useState(false);
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const activeTab = history[currentIndex];

  const getUrlForTab = (tab) =>
    tab === 'google'
      ? submittedQuery
        ? `https://www.google.com/search?q=${encodeURIComponent(submittedQuery)}`
        : 'https://www.google.com/'
      : `https://minhthuan-chronicle.dev/${tab}`;

  const navigateToTab = (tabId, e) => {
    if (e) e.preventDefault();
    if (tabId === activeTab) return;
    const newHistory = history.slice(0, currentIndex + 1);
    newHistory.push(tabId);
    setHistory(newHistory);
    setCurrentIndex(newHistory.length - 1);
    setAddressInput(
      tabId === 'google'
        ? 'https://www.google.com/'
        : `https://minhthuan-chronicle.dev/${tabId}`
    );
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      const nextIdx = currentIndex - 1;
      setCurrentIndex(nextIdx);
      setAddressInput(getUrlForTab(history[nextIdx]));
    }
  };

  const handleForward = () => {
    if (currentIndex < history.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      setAddressInput(getUrlForTab(history[nextIdx]));
    }
  };

  const handleRefresh = () => {
    if (isLoading) return;
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setIsLoading(true);
    setProgress(15);

    timersRef.current.push(setTimeout(() => setProgress(45), 140));
    timersRef.current.push(setTimeout(() => setProgress(80), 280));
    timersRef.current.push(
      setTimeout(() => {
        setProgress(100);
        timersRef.current.push(setTimeout(() => setIsLoading(false), 140));
      }, 420)
    );
  };

  const runGoogleSearch = async (rawQuery) => {
    const q = rawQuery.trim();
    if (!q) return;

    setSearchQuery(q);
    setSubmittedQuery(q);
    setRecentSearches((prev) => [q, ...prev.filter((item) => item.toLowerCase() !== q.toLowerCase())].slice(0, 5));
    if (activeTab !== 'google') {
      const newHistory = history.slice(0, currentIndex + 1);
      newHistory.push('google');
      setHistory(newHistory);
      setCurrentIndex(newHistory.length - 1);
    }
    setAddressInput(`https://www.google.com/search?q=${encodeURIComponent(q)}`);
    setIsSearching(true);

    // 1. Match local portfolio projects & profile first
    const ql = q.toLowerCase();
    const localHits = FEATURED_PROJECTS.filter(
      (p) =>
        p.title.toLowerCase().includes(ql) ||
        p.summary.toLowerCase().includes(ql) ||
        p.tags.some((t) => t.toLowerCase().includes(ql))
    ).map((p) => ({
      title: `[Portfolio] ${p.title}`,
      url: p.url,
      snippet: p.summary,
      isLocal: true,
    }));

    // 2. Fetch live web results via Wikipedia Search API (CORS-friendly, instant inside Win98 IE)
    let webHits = [];
    try {
      const viRes = await fetch(
        `https://vi.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
          q
        )}&utf8=&format=json&origin=*&srlimit=6`
      );
      const viData = await viRes.json();
      const rawList = viData?.query?.search || [];

      if (rawList.length > 0) {
        webHits = rawList.map((item) => ({
          title: item.title,
          url: `https://vi.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
          snippet: item.snippet.replace(/<[^>]+>/g, ''),
        }));
      } else {
        const enRes = await fetch(
          `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
            q
          )}&utf8=&format=json&origin=*&srlimit=6`
        );
        const enData = await enRes.json();
        webHits = (enData?.query?.search || []).map((item) => ({
          title: item.title,
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
          snippet: item.snippet.replace(/<[^>]+>/g, ''),
        }));
      }
    } catch {
      // Ignore network/CORS errors and show local results
    }

    setSearchResults([...localHits, ...webHits]);
    setIsSearching(false);
  };

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    const val = addressInput.trim();
    const lower = val.toLowerCase();

    if (lower.includes('minhthuan-chronicle.dev/projects') || lower === 'projects') {
      navigateToTab('projects');
    } else if (lower.includes('minhthuan-chronicle.dev/skills') || lower === 'skills') {
      navigateToTab('skills');
    } else if (lower.includes('minhthuan-chronicle.dev/contact') || lower === 'contact') {
      navigateToTab('contact');
    } else if (lower.includes('minhthuan-chronicle.dev/about') || lower === 'home' || lower === 'about') {
      navigateToTab('about');
    } else if (lower === 'google.com' || lower === 'https://www.google.com/' || lower === 'google') {
      setSubmittedQuery('');
      navigateToTab('google');
    } else if (lower.startsWith('http://') || lower.startsWith('https://')) {
      window.open(val, '_blank', 'noopener,noreferrer');
    } else if (val) {
      runGoogleSearch(val);
    }
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText('tranphanminhthuan2674@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleSendMail = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(msgSubject || 'Liên hệ từ Win98 Portfolio');
    const body = encodeURIComponent(msgBody || 'Chào Minh Thuận,');
    window.open(
      `mailto:tranphanminhthuan2674@gmail.com?subject=${subject}&body=${body}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleSaveBookmark = () => {
    const label =
      activeTab === 'google' && submittedQuery
        ? `Tìm: ${submittedQuery.slice(0, 14)}`
        : SECTIONS.find((s) => s.id === activeTab)?.label || activeTab;
    const exists = bookmarks.some(
      (b) => b.tab === activeTab && (b.query || '') === (activeTab === 'google' ? submittedQuery : '')
    );
    if (!exists) {
      setBookmarks((prev) => [
        ...prev,
        {
          id: `bm-${Date.now()}`,
          label,
          tab: activeTab,
          query: activeTab === 'google' ? submittedQuery : '',
          custom: true,
        },
      ]);
    }
    setBookmarkSavedFlash(true);
    setTimeout(() => setBookmarkSavedFlash(false), 1400);
  };

  const handleOpenBookmark = (bm) => {
    if (bm.tab === 'google' && bm.query) {
      runGoogleSearch(bm.query);
    } else {
      if (bm.tab === 'google') setSubmittedQuery('');
      navigateToTab(bm.tab);
    }
  };

  const filteredProjects =
    projectFilter === 'ALL'
      ? FEATURED_PROJECTS
      : FEATURED_PROJECTS.filter(
          (p) =>
            p.tags.some((t) => t.toLowerCase().includes(projectFilter.toLowerCase())) ||
            p.kicker.toLowerCase().includes(projectFilter.toLowerCase())
        );
  const leadProject = filteredProjects[0] || FEATURED_PROJECTS[0];
  const secondaryProjects = filteredProjects.slice(1);
  const isBusy = isLoading || isSearching;

  return (
    <div className="ie-root">
      {/* --- HÀNG 1: IE 5.0 TOOLBAR + THROBBER --- */}
      <div className="ie-toolbar">
        <div className="ie-toolbar-group">
          <button type="button" className="ie-toolbar-btn" onClick={handleBack} disabled={currentIndex === 0}>
            <span style={{ fontSize: '14px', display: 'block' }}>←</span> Back
          </button>
          <button
            type="button"
            className="ie-toolbar-btn"
            onClick={handleForward}
            disabled={currentIndex === history.length - 1}
          >
            <span style={{ fontSize: '14px', display: 'block' }}>→</span> Forward
          </button>
          <button type="button" className="ie-toolbar-btn" onClick={handleRefresh}>
            <span style={{ fontSize: '14px', display: 'block' }}>↺</span> Refresh
          </button>
          <button type="button" className="ie-toolbar-btn" onClick={() => navigateToTab('about')}>
            <span style={{ fontSize: '14px', display: 'block' }}>⌂</span> Home
          </button>
          <button
            type="button"
            className="ie-toolbar-btn"
            onClick={() => {
              setSubmittedQuery('');
              navigateToTab('google');
            }}
          >
            <img
              src="/icons/google.png"
              alt="Google"
              width="14"
              height="14"
              style={{ display: 'block', margin: '0 auto 2px', imageRendering: 'pixelated' }}
            />
            Google
          </button>
          <button
            type="button"
            className="ie-toolbar-btn"
            onClick={handleSaveBookmark}
            title="Lưu trang hiện tại vào thanh Favorites"
          >
            <span style={{ fontSize: '13px', display: 'block' }}>★</span>
            {bookmarkSavedFlash ? 'Đã lưu' : 'Lưu'}
          </button>
          <button
            type="button"
            className="ie-toolbar-btn"
            onClick={() => setZoomPct((z) => (z === 100 ? 115 : z === 115 ? 90 : 100))}
            title="Phóng to / Thu nhỏ chữ"
          >
            <span style={{ fontSize: '12px', display: 'block', fontWeight: 'bold' }}>{zoomPct}%</span>
            Zoom
          </button>
          <button
            type="button"
            className="ie-toolbar-btn"
            onClick={() => setDarkReader((d) => !d)}
            title="Chế độ đọc Giấy báo / Ban đêm"
          >
            <span style={{ fontSize: '13px', display: 'block' }}>{darkReader ? '☀' : '☾'}</span>
            {darkReader ? 'Sáng' : 'Đêm'}
          </button>
        </div>

        {/* Classic IE Throbber */}
        <div className={`ie-throbber ${isBusy ? 'spinning' : ''}`} title="Internet Explorer 5.0">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <ellipse
              cx="12"
              cy="12"
              rx="10"
              ry="4.2"
              transform="rotate(-28 12 12)"
              stroke="#fde047"
              strokeWidth="1.6"
            />
            <text
              x="12"
              y="16.5"
              textAnchor="middle"
              fill="#7dd3fc"
              fontFamily="Georgia, serif"
              fontWeight="900"
              fontSize="16"
            >
              e
            </text>
          </svg>
        </div>
      </div>

      {/* --- HÀNG 2: THANH ĐỊA CHỈ (GÕ URL HOẶC TỪ KHÓA TÌM KIẾM GOOGLE) --- */}
      <form className="ie-address-bar" onSubmit={handleAddressSubmit}>
        <span style={{ color: '#000', fontWeight: 'bold' }}>Address</span>
        <input
          type="text"
          value={addressInput}
          onChange={(e) => setAddressInput(e.target.value)}
          placeholder="Nhập URL hoặc từ khóa tìm kiếm Google..."
          style={{
            flexGrow: 1,
            minWidth: 0,
            padding: '2px 5px',
            backgroundColor: '#fff',
            border: '2px inset #dfdfdf',
            color: '#111',
            fontFamily: '"IBM Plex Mono", monospace',
            fontSize: '11px',
          }}
        />
        <button
          type="submit"
          style={{ fontWeight: 'bold', minWidth: '48px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
        >
          <img src="/icons/search.png" alt="" width="13" height="13" style={{ imageRendering: 'pixelated' }} />
          Go
        </button>
      </form>

      {/* --- HÀNG 2.5: FAVORITES / QUICK LINKS BAR --- */}
      <div className="ie-links-bar">
        <span className="ie-links-label">Links:</span>
        {bookmarks.map((bm) => (
          <button
            key={bm.id}
            type="button"
            className={`ie-link-chip ${activeTab === bm.tab && (!bm.query || bm.query === submittedQuery) ? 'active' : ''}`}
            onClick={() => handleOpenBookmark(bm)}
          >
            {bm.icon && <img src={bm.icon} alt="" width="12" height="12" style={{ imageRendering: 'pixelated' }} />}
            <span>{bm.label}</span>
          </button>
        ))}
        <button
          type="button"
          className="ie-link-chip"
          onClick={() => window.open('https://github.com/Thuantran520', '_blank', 'noopener,noreferrer')}
        >
          GitHub ↗
        </button>
      </div>

      {/* --- HÀNG 3: NỘI DUNG TRANG WEB --- */}
      <div
        className={`ie-viewport ${darkReader && activeTab !== 'google' ? 'ie-dark-reader' : ''}`}
        style={{ fontSize: `${zoomPct}%` }}
      >
        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '70px' }}>
            <img
              src="https://win98icons.alexmeub.com/icons/png/world-1.png"
              alt="World"
              width="32"
              style={{ marginBottom: '10px' }}
            />
            <p style={{ marginBottom: '10px', fontFamily: "'Lora', Georgia, serif" }}>
              Đang kết nối máy chủ dial-up 56K...
            </p>
            <div className="progress-indicator segmented" style={{ width: '240px' }}>
              <span className="progress-indicator-bar" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : activeTab === 'google' ? (
          /* ================= TRANG TÌM KIẾM GOOGLE 1998 ================= */
          <div className="g98-page">
            {!submittedQuery ? (
              <div style={{ marginTop: '24px' }}>
                <GoogleLogo />
                <div style={{ textAlign: 'center', fontSize: '11px', color: '#666', marginBottom: '12px' }}>
                  BETA! — Windows 98 Retro Search Engine
                </div>
                <form
                  className="g98-search-box"
                  onSubmit={(e) => {
                    e.preventDefault();
                    runGoogleSearch(searchQuery);
                  }}
                >
                  <div style={{ fontSize: '13px', marginBottom: '8px' }}>
                    Tìm kiếm web hoặc dự án của Minh Thuận:
                  </div>
                  <input
                    type="text"
                    className="g98-search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ví dụ: Rust, Windows 98, React, PC Shield..."
                  />
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="submit"
                      style={{ fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                    >
                      <img src="/icons/search.png" alt="" width="14" height="14" style={{ imageRendering: 'pixelated' }} />
                      Google Search
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const q = searchQuery.trim() || 'PC Shield';
                        const hit = FEATURED_PROJECTS.find(
                          (p) =>
                            p.title.toLowerCase().includes(q.toLowerCase()) ||
                            p.tags.some((t) => t.toLowerCase().includes(q.toLowerCase()))
                        );
                        if (hit) {
                          window.open(hit.url, '_blank', 'noopener,noreferrer');
                        } else {
                          window.open(
                            `https://www.google.com/search?q=${encodeURIComponent(q)}&btnI=1`,
                            '_blank',
                            'noopener,noreferrer'
                          );
                        }
                      }}
                    >
                      I&apos;m Feeling Lucky
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const q = searchQuery.trim() || 'Windows 98';
                        window.open(
                          `https://www.google.com/search?q=${encodeURIComponent(q)}`,
                          '_blank',
                          'noopener,noreferrer'
                        );
                      }}
                    >
                      Google.com ↗
                    </button>
                    <button type="button" onClick={() => navigateToTab('about')}>
                      ← Quay lại Báo Portfolio
                    </button>
                  </div>
                </form>

                {recentSearches.length > 0 && (
                  <div style={{ textAlign: 'center', fontSize: '11px', color: '#555', marginTop: '8px' }}>
                    Tìm gần đây:{' '}
                    {recentSearches.map((kw) => (
                      <button
                        key={`rec-${kw}`}
                        type="button"
                        onClick={() => runGoogleSearch(kw)}
                        style={{
                          background: 'none',
                          border: 'none',
                          boxShadow: 'none',
                          color: '#551a8b',
                          textDecoration: 'underline',
                          cursor: 'pointer',
                          minWidth: 'auto',
                          padding: '0 6px',
                        }}
                      >
                        {kw}
                      </button>
                    ))}
                  </div>
                )}

                <div style={{ textAlign: 'center', fontSize: '11px', color: '#555', marginTop: '18px' }}>
                  Gợi ý nhanh:{' '}
                  {['RMD', 'Rust', 'OpenMouse', 'React', 'Three.js'].map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => runGoogleSearch(kw)}
                      style={{
                        background: 'none',
                        border: 'none',
                        boxShadow: 'none',
                        color: '#0000cc',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                        minWidth: 'auto',
                        padding: '0 6px',
                      }}
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap',
                    paddingBottom: '12px',
                    borderBottom: '1px solid #ccc',
                  }}
                >
                  <div style={{ cursor: 'pointer' }} onClick={() => setSubmittedQuery('')}>
                    <GoogleLogo compact />
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runGoogleSearch(searchQuery);
                    }}
                    style={{ display: 'flex', gap: '6px', flexGrow: 1, minWidth: '220px' }}
                  >
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{ flexGrow: 1, padding: '4px 6px', background: '#fff' }}
                    />
                    <button
                      type="submit"
                      style={{ fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                    >
                      <img src="/icons/search.png" alt="" width="14" height="14" style={{ imageRendering: 'pixelated' }} />
                      Search
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        window.open(
                          `https://www.google.com/search?q=${encodeURIComponent(submittedQuery)}`,
                          '_blank',
                          'noopener,noreferrer'
                        )
                      }
                    >
                      Google.com ↗
                    </button>
                  </form>
                </div>

                <div style={{ fontSize: '12px', color: '#444', margin: '10px 0' }}>
                  {isSearching
                    ? `Đang tìm kiếm "${submittedQuery}"...`
                    : `Tìm thấy ${searchResults.length} kết quả cho "${submittedQuery}"`}
                </div>

                {!isSearching && searchResults.length === 0 && (
                  <div style={{ padding: '14px', background: '#f5f5f5', border: '1px solid #ddd' }}>
                    Không có kết quả nội bộ cho &ldquo;{submittedQuery}&rdquo;. Bạn có thể bấm nút{' '}
                    <b>Google.com ↗</b> phía trên để mở trực tiếp trang tìm kiếm Google thật!
                  </div>
                )}

                {!isSearching &&
                  searchResults.map((res, idx) => (
                    <div key={`${res.url}-${idx}`} className="g98-result">
                      <div
                        className="g98-result-title"
                        onClick={() => window.open(res.url, '_blank', 'noopener,noreferrer')}
                      >
                        {res.title}
                      </div>
                      <div className="g98-result-url">{res.url}</div>
                      <p className="g98-result-snippet">{res.snippet}</p>
                    </div>
                  ))}
              </div>
            )}
          </div>
        ) : (
          /* ================= TỜ BÁO PORTFOLIO ================= */
          <article className="news-paper">
            <div className="news-meta-bar">
              <span>VOL. 01 · NO. 98</span>
              <span>TP. HỒ CHÍ MINH, VIỆT NAM</span>
              <span>ẤN BẢN: SOFTWARE ENGINEERING</span>
              <span>GIÁ: OPEN SOURCE</span>
            </div>

            <header className="news-masthead">
              <h1>The Minh Thuan Chronicle</h1>
              <p className="news-tagline">
                &ldquo;Thực chiến từng dòng code — Từ hệ thống cấp thấp đến trải nghiệm Web 3D&rdquo;
              </p>
            </header>

            <nav className="news-nav" aria-label="Newspaper sections">
              {SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  className={`news-nav-btn ${activeTab === sec.id ? 'active' : ''}`}
                  onClick={(e) => navigateToTab(sec.id, e)}
                  style={sec.icon ? { display: 'inline-flex', alignItems: 'center', gap: '5px' } : undefined}
                >
                  {sec.icon && (
                    <img
                      src={sec.icon}
                      alt=""
                      width="13"
                      height="13"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  )}
                  {sec.label}
                </button>
              ))}
            </nav>

            {/* ================= TRANG NHẤT: ABOUT ME ================= */}
            {activeTab === 'about' && (
              <section>
                <div className="news-kicker">TRANG NHẤT · CHÂN DUNG KỸ SƯ PHẦN MỀM</div>
                <h2 className="news-headline">
                  Minh Thuận — Xây Dựng Hệ Thống Backend, Tự Động Hóa &amp; Ứng Dụng AI
                </h2>
                <p className="news-deck">
                  Sinh viên năm 3 Software Engineering tại ĐH Nguyễn Tất Thành — thích biến những bài toán đời thực thành hệ thống Backend gọn nhẹ, tool Automation thông minh và các ứng dụng tích hợp AI.
                </p>

                <div className="news-columns">
                  <div>
                    <figure className="news-figure">
                      <div className="news-photo-wrap">
                        <img
                          src={avatarIdx === 0 ? avatarCasual : avatarId}
                          alt="Trần Phan Minh Thuận"
                          style={
                            avatarIdx === 1
                              ? { objectFit: 'contain', backgroundColor: '#fff', objectPosition: 'center center' }
                              : { objectPosition: 'center 62%' }
                          }
                        />
                      </div>
                      <figcaption className="news-figcaption">
                        <span>
                          {avatarIdx === 0
                            ? 'Ảnh 1/2: Minh Thuận · Film 90s (rê chuột để làm nét)'
                            : 'Ảnh 2/2: Chân dung hồ sơ · Minh Thuận'}
                        </span>
                        <button
                          type="button"
                          className="news-photo-switch"
                          onClick={() => setAvatarIdx((i) => (i === 0 ? 1 : 0))}
                        >
                          Đổi ảnh ↻
                        </button>
                      </figcaption>
                    </figure>

                    <p className="news-p news-dropcap">
                      Chào bạn, mình là <b>Minh Thuận</b> (Trần Phan Minh Thuận). Mình đặc biệt hứng thú với mảng <b>Backend, Automation và AI</b> — nơi mỗi dòng code đều giải quyết trực tiếp một vấn đề thực tế: từ việc viết tool tự động hóa quy trình lặp lại, xây dựng dịch vụ backend ổn định cho đến ứng dụng AI để làm sản phẩm thông minh hơn.
                    </p>
                    <p className="news-p">
                      Thay vì học lý thuyết suông, mình chọn cách tự tay build các dự án chạy thật để hiểu sâu bản chất hệ thống. Ngoài những giờ ngồi trước màn hình, mình thích chơi game giải trí, nghịch các ý tưởng side-project mới và cuối tuần đi câu cá để xả stress — vừa thư giãn vừa rèn sự kiên nhẫn giống hệt lúc truy tìm một con bug khó.
                    </p>
                  </div>

                  <div className="news-col-divider">
                    <div className="news-box">
                      <h3 className="news-box-title">Hồ Sơ Tóm Tắt (Fact Sheet)</h3>
                      <ul className="news-fact-list">
                        <li><b>Tên:</b> Minh Thuận (Trần Phan Minh Thuận)</li>
                        <li><b>Trường:</b> ĐH Nguyễn Tất Thành (Năm 3)</li>
                        <li><b>Chuyên ngành:</b> Software Engineering</li>
                        <li><b>Định hướng:</b> Backend · Automation · AI</li>
                        <li><b>Ngôn ngữ:</b> Python, C++, JS, Rust, C#</li>
                        <li><b>Chứng chỉ:</b> MOS (Word/Excel/PPT) · Google Cloud Badges</li>
                        <li><b>GitHub:</b> @Thuantran520</li>
                      </ul>
                    </div>

                    <blockquote className="news-quote">
                      &ldquo;Code để giải quyết việc thật — tự động hóa mọi thứ có thể và không ngừng học hỏi cùng AI.&rdquo;
                      <div style={{ marginTop: '4px', fontSize: '11px', color: '#57534e' }}>
                        &ldquo;Simplicity is prerequisite for reliability.&rdquo; — Edsger W. Dijkstra
                      </div>
                    </blockquote>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <button
                        type="button"
                        className="news-action-btn"
                        onClick={(e) => navigateToTab('projects', e)}
                      >
                        → Đọc tiếp: Các Dự Án Thực Chiến
                      </button>
                      <button
                        type="button"
                        className="news-action-btn outline"
                        onClick={(e) => navigateToTab('skills', e)}
                      >
                        → Xem Bảng Chỉ Số Kỹ Năng
                      </button>
                      <button
                        type="button"
                        className="news-action-btn outline"
                        onClick={(e) => navigateToTab('google', e)}
                      >
                        → Mở Tìm Kiếm Google 1998
                      </button>
                    </div>
                  </div>
                </div>

                {/* 3 Trụ Cột Định Hướng */}
                <div className="about-pillars">
                  <div className="about-pillar-card">
                    <div className="about-pillar-num">01 · CORE</div>
                    <h3 className="about-pillar-title">Backend</h3>
                    <p className="about-pillar-desc">
                      Thiết kế API, xử lý logic nghiệp vụ, tối ưu cơ sở dữ liệu và cấu trúc hệ thống gọn gàng, dễ mở rộng.
                    </p>
                  </div>
                  <div className="about-pillar-card">
                    <div className="about-pillar-num">02 · TOOLS</div>
                    <h3 className="about-pillar-title">Automation</h3>
                    <p className="about-pillar-desc">
                      Viết script &amp; CLI tool bằng Python/Rust để tự động hóa tác vụ lặp lại, tiết kiệm thời gian và giảm sai sót.
                    </p>
                  </div>
                  <div className="about-pillar-card">
                    <div className="about-pillar-num">03 · NEXT</div>
                    <h3 className="about-pillar-title">AI &amp; Ứng Dụng</h3>
                    <p className="about-pillar-desc">
                      Khai thác mô hình AI và workflow thông minh vào sản phẩm thực tế, nâng cao trải nghiệm và tốc độ làm việc.
                    </p>
                  </div>
                </div>

                {/* Góc Đời Thường + Chứng Chỉ */}
                <div className="about-bottom-grid">
                  <div>
                    <h3 className="news-box-title">Ngoài Giờ Code (Off-Duty)</h3>
                    <div className="about-hobby-list">
                      <div className="about-hobby-item">
                        <b>Chơi Game:</b> Giải trí sau giờ học &amp; tìm cảm hứng từ cơ chế gameplay cổ điển lẫn hiện đại.
                      </div>
                      <div className="about-hobby-item">
                        <b>Code Dự Án Thực Tế:</b> Thích tự nghĩ ra công cụ nhỏ phục vụ nhu cầu hằng ngày rồi biến nó thành sản phẩm hoàn chỉnh.
                      </div>
                      <div className="about-hobby-item">
                        <b>Đi Câu Cá:</b> Cách nạp lại năng lượng cuối tuần và rèn tính bình tĩnh, kiên nhẫn khi đối mặt với bài toán khó.
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="news-box-title">Chứng Chỉ Đã Đạt</h3>
                    <div className="about-cert-badge">
                      <img src="/icons/certificate.png" alt="" width="20" height="20" style={{ imageRendering: 'pixelated', flexShrink: 0 }} />
                      <div>
                        <b>Tin học MOS</b> (<a href="https://verify.certiport.com" target="_blank" rel="noopener noreferrer">verify.certiport.com</a>)
                        <div style={{ fontSize: '10.5px', color: '#57534e' }}>
                          <a href="/certificates/mos-word-2019.pdf" target="_blank" rel="noopener noreferrer">Word 2019 (1000/1000 · nBuG-uTbz)</a> ·{' '}
                          <a href="/certificates/mos-excel-2019.pdf" target="_blank" rel="noopener noreferrer">Excel 2019 (981/1000 · wEA2X-48X9)</a> ·{' '}
                          <a href="/certificates/mos-powerpoint-2016.pdf" target="_blank" rel="noopener noreferrer">PPT 2016 (w9wqV-FMpS)</a>
                        </div>
                      </div>
                    </div>
                    <div className="about-cert-badge">
                      <img src="/icons/google.png" alt="" width="20" height="20" style={{ imageRendering: 'pixelated', flexShrink: 0 }} />
                      <div>
                        <b>Google Cloud Skill Badges</b> (<a href="https://www.credly.com/users/thu-n-tr-n.b60b6dc9" target="_blank" rel="noopener noreferrer">Credly ↗</a>)
                        <div style={{ fontSize: '10.5px', color: '#57534e' }}>Set Up a Google Cloud Network (12/2026) · Implementing Cloud Load Balancing (11/2025)</div>
                      </div>
                    </div>
                    <div className="about-cert-badge">
                      <img src="/icons/certificate.png" alt="" width="20" height="20" style={{ imageRendering: 'pixelated', flexShrink: 0 }} />
                      <div>
                        <b>freeCodeCamp &amp; Programming Hub</b>
                        <div style={{ fontSize: '10.5px', color: '#57534e' }}>
                          <a href="https://www.freecodecamp.org/certification/minhthuan/responsive-web-design" target="_blank" rel="noopener noreferrer">Responsive Web Design</a> ·{' '}
                          <a href="/certificates/ph-cpp.pdf" target="_blank" rel="noopener noreferrer">C++</a> ·{' '}
                          <a href="/certificates/ph-python3.pdf" target="_blank" rel="noopener noreferrer">Python 3</a> ·{' '}
                          <a href="/certificates/ph-ethical-hacking.pdf" target="_blank" rel="noopener noreferrer">Ethical Hacking</a> ·{' '}
                          <a href="/certificates/ph-it-basics.pdf" target="_blank" rel="noopener noreferrer">IT Basics</a> ·{' '}
                          <a href="/certificates/ph-chatgpt.pdf" target="_blank" rel="noopener noreferrer">ChatGPT</a>
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: '11px', fontStyle: 'italic', color: '#57534e' }}>
                      * Mở ứng dụng <b>Certificates.exe</b> ngoài Desktop để xem chi tiết &amp; mở link xác thực từng chứng chỉ.
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* ================= CHUYÊN MỤC: FEATURED PROJECTS ================= */}
            {activeTab === 'projects' && (
              <section>
                <div className="news-kicker">CHUYÊN ĐỀ ĐẶC BIỆT · SẢN PHẨM ĐÃ XÂY DỰNG</div>
                <h2 className="news-headline">Bản Tin Các Dự Án Thực Chiến</h2>
                <p className="news-deck">
                  Tuyển chọn các dự án tiêu biểu từ lập trình hệ thống, tự động hóa đến giao diện Web 3D. (Mở thư mục My Projects.folder ngoài Desktop để xem toàn bộ repo trực tiếp từ GitHub API.)
                </p>

                {/* Bộ lọc nhanh theo công nghệ */}
                <div className="ie-filter-bar">
                  {['ALL', 'Rust', 'TypeScript', 'C#', 'ESP32-S3', 'React'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={`ie-filter-btn ${projectFilter === tag ? 'active' : ''}`}
                      onClick={() => setProjectFilter(tag)}
                    >
                      {tag === 'ALL' ? `Tất cả (${FEATURED_PROJECTS.length})` : tag}
                    </button>
                  ))}
                </div>

                {/* Bài đinh (Lead Story) */}
                <div className="news-lead-story">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <div className="news-kicker" style={{ margin: 0 }}>{leadProject.kicker}</div>
                    <span className="news-stamp">{leadProject.status}</span>
                  </div>
                  <h3 style={{ marginTop: '6px', fontSize: '18px' }}>{leadProject.title}</h3>
                  <p className="news-p">{leadProject.summary}</p>
                  <ul className="news-highlights">
                    {leadProject.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div className="news-tags">
                      {leadProject.tags.map((t) => (
                        <span key={t} className="news-tag">{t}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="news-action-btn"
                      onClick={() => window.open(leadProject.url, '_blank', 'noopener,noreferrer')}
                    >
                      Xem trên GitHub ↗
                    </button>
                  </div>
                </div>

                {/* Các bài phụ chia 2 cột */}
                <div className="news-story-grid">
                  {secondaryProjects.map((proj) => (
                    <div key={proj.title} className="news-story-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                        <div className="news-kicker" style={{ margin: 0 }}>{proj.kicker}</div>
                        <span className="news-stamp">{proj.status}</span>
                      </div>
                      <h3 style={{ marginTop: '5px' }}>{proj.title}</h3>
                      <p className="news-p">{proj.summary}</p>
                      <ul className="news-highlights">
                        {proj.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                      <div className="news-tags">
                        {proj.tags.map((t) => (
                          <span key={t} className="news-tag">{t}</span>
                        ))}
                      </div>
                      <div style={{ marginTop: '8px' }}>
                        <button
                          type="button"
                          className="news-action-btn outline"
                          onClick={() => window.open(proj.url, '_blank', 'noopener,noreferrer')}
                        >
                          Mã nguồn ↗
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ================= CHUYÊN MỤC: SKILLS & STACK ================= */}
            {activeTab === 'skills' && (
              <section>
                <div className="news-kicker">CHỈ SỐ KỸ THUẬT · BẢNG XẾP HẠNG CÔNG NGHỆ</div>
                <h2 className="news-headline">Năng Lực Kỹ Thuật &amp; Hệ Sinh Thái</h2>
                <p className="news-deck">
                  Kết hợp tư duy thuật toán nền tảng với khả năng triển khai đa nền tảng từ CLI, Desktop đến Web 3D.
                </p>

                <div className="news-columns">
                  <div>
                    <div className="news-box">
                      <h3 className="news-box-title">Ngôn Ngữ &amp; Framework</h3>
                      {SKILL_GROUPS.languages.map((sk) => (
                        <div key={sk.name} className="news-skill-row">
                          <div className="news-skill-label">
                            <span>{sk.name}</span>
                            <span>{sk.level}%</span>
                          </div>
                          <div className="news-skill-bar">
                            <div className="news-skill-fill" style={{ width: `${sk.level}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="news-col-divider">
                    <h3 style={{ margin: '0 0 8px', fontSize: '15px', textTransform: 'uppercase' }}>
                      Định Hướng Chuyên Sâu
                    </h3>
                    <ul style={{ paddingLeft: '18px', margin: '0 0 12px', fontSize: '12.5px' }}>
                      {SKILL_GROUPS.focus.map((item) => (
                        <li key={item} style={{ marginBottom: '6px' }}>{item}</li>
                      ))}
                    </ul>
                    <blockquote className="news-quote">
                      &ldquo;Học nhanh qua việc build thật, đo lường bằng sản phẩm chạy được.&rdquo;
                    </blockquote>
                  </div>
                </div>
              </section>
            )}

            {/* ================= CHUYÊN MỤC: CLASSIFIEDS (CONTACT) ================= */}
            {activeTab === 'contact' && (
              <section>
                <div className="news-kicker">RAO VẶT &amp; HỘP THƯ TÒA SOẠN · CONTACT</div>
                <h2 className="news-headline">Liên Hệ Hợp Tác &amp; Tuyển Dụng</h2>
                <p className="news-deck">
                  Sẵn sàng kết nối cho cơ hội thực tập, dự án freelance hoặc trao đổi kỹ thuật về hệ thống &amp; lập trình.
                </p>

                <div className="news-columns">
                  <div className="news-classifieds">
                    <h3 className="news-box-title">Kênh Liên Lạc Trực Tiếp</h3>
                    <p className="news-p">
                      <b>Email:</b> tranphanminhthuan2674@gmail.com
                    </p>
                    <p className="news-p">
                      <b>GitHub:</b> github.com/Thuantran520
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                      <button
                        type="button"
                        className="news-action-btn"
                        onClick={() => window.open('https://github.com/Thuantran520', '_blank', 'noopener,noreferrer')}
                      >
                        Mở GitHub ↗
                      </button>
                      <button
                        type="button"
                        className="news-action-btn outline"
                        onClick={() => window.open('https://www.facebook.com/', '_blank', 'noopener,noreferrer')}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                      >
                        <img src="/icons/facebook.png" alt="" width="14" height="14" style={{ imageRendering: 'pixelated' }} />
                        Facebook ↗
                      </button>
                      <button type="button" className="news-action-btn outline" onClick={handleCopyEmail}>
                        {copiedEmail ? '✓ Đã copy Email!' : 'Copy Email'}
                      </button>
                    </div>
                  </div>

                  <div className="news-col-divider">
                    <h3 style={{ margin: '0 0 8px', fontSize: '14px', textTransform: 'uppercase' }}>
                      Gửi Thư Nhanh
                    </h3>
                    <form onSubmit={handleSendMail} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="Tiêu đề (vd: Cơ hội thực tập / Hợp tác)"
                        value={msgSubject}
                        onChange={(e) => setMsgSubject(e.target.value)}
                        style={{ padding: '4px 6px', background: '#fff' }}
                      />
                      <textarea
                        rows={4}
                        placeholder="Nội dung lời nhắn gửi Minh Thuận..."
                        value={msgBody}
                        onChange={(e) => setMsgBody(e.target.value)}
                        style={{ padding: '4px 6px', background: '#fff', resize: 'vertical' }}
                      />
                      <button type="submit" className="news-action-btn">
                        ✉ Mở ứng dụng Mail để gửi
                      </button>
                    </form>
                  </div>
                </div>

                {/* Mục Ghi Công / Credits */}
                <div className="news-box" style={{ marginTop: '16px', marginBottom: 0 }}>
                  <h3 className="news-box-title">Lời Cảm Ơn &amp; Ghi Công (3D Credits)</h3>
                  <p className="news-p" style={{ marginBottom: '6px' }}>
                    Chân thành cảm ơn các tác giả mô hình 3D đã góp phần tạo nên không gian bàn làm việc Windows 98 này:
                  </p>
                  <div className="news-tags">
                    <span className="news-tag">★ Ren Viro Store</span>
                    <span className="news-tag">★ Matthew Grant Johnson</span>
                    <span className="news-tag">★ Arrangemonk</span>
                    <span className="news-tag">★ Voidy Entertainment</span>
                    <span className="news-tag">★ dark_igorek</span>
                    <span className="news-tag">★ Visthétique</span>
                  </div>
                </div>
              </section>
            )}

            <footer className="news-footer">
              <span>© 1998–2026 THE MINH THUAN CHRONICLE</span>
              <span>3D CREDITS: REN VIRO STORE · MATTHEW GRANT JOHNSON · ARRANGEMONK · VOIDY ENTERTAINMENT · DARK_IGOREK · VISTHÉTIQUE</span>
            </footer>
          </article>
        )}
      </div>

      {/* --- HÀNG 4: THANH TRẠNG THÁI INTERNET EXPLORER 5.0 --- */}
      <div className="ie-status-bar">
        <div className="ie-status-field" style={{ flexGrow: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
          <span>
            {isLoading
              ? `Đang kết nối dial-up 56K... (${progress}%)`
              : isSearching
                ? `Đang tìm kiếm "${submittedQuery}"...`
                : `Done · ${addressInput}`}
          </span>
        </div>
        <div className="ie-status-field">
          <span>{zoomPct}%</span>
        </div>
        <div className="ie-status-field">
          <span>Internet</span>
        </div>
      </div>
    </div>
  );
}

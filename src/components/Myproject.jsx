import { useEffect, useMemo, useState } from 'react';

const LANG_COLORS = {
  JavaScript: '#eab308',
  TypeScript: '#3b82f6',
  Python: '#2563eb',
  Rust: '#ea580c',
  'C#': '#16a34a',
  'C++': '#ec4899',
  Dart: '#06b6d4',
  Java: '#b45309',
  HTML: '#dc2626',
  CSS: '#7c3aed',
};

export default function Myproject({ username = 'Thuantran520' }) {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedLang, setSelectedLang] = useState('All');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [selectedId, setSelectedId] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
        return res.json();
      })
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setRepos(list);
        setSelectedId((prev) => prev ?? list[0]?.id ?? null);
        setError(null);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Failed to load repos');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [username, refreshTick]);

  const handleRefresh = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((t) => t + 1);
  };

  const languages = useMemo(() => {
    const langs = Array.from(new Set(repos.map((r) => r.language).filter(Boolean)));
    return ['All', ...langs];
  }, [repos]);

  const filteredRepos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return repos.filter((r) => {
      const langOk = selectedLang === 'All' || r.language === selectedLang;
      const queryOk =
        !q ||
        r.name.toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q) ||
        (r.language || '').toLowerCase().includes(q);
      return langOk && queryOk;
    });
  }, [repos, selectedLang, query]);

  const activeRepo = useMemo(() => {
    return filteredRepos.find((r) => r.id === selectedId) || filteredRepos[0] || null;
  }, [filteredRepos, selectedId]);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#c0c0c0' }}>
      {/* Win98 Explorer Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          padding: '4px 6px',
          borderBottom: '1px solid #808080',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontWeight: 'bold' }}>Address:</span>
        <input
          type="text"
          readOnly
          value={`C:\\Users\\${username}\\Projects`}
          style={{ width: '175px', backgroundColor: '#fff', color: '#000', fontSize: '11px' }}
        />
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', flexGrow: 1, minWidth: '115px' }}>
          <img src="/icons/search.png" alt="" width="15" height="15" style={{ flexShrink: 0, imageRendering: 'pixelated' }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm repo..."
            style={{ width: '100%', backgroundColor: '#fff', color: '#000', fontSize: '11px' }}
          />
        </div>
        {/* Custom authentic Win98 dropdown (replaces modern native OS <select> popup) */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setLangMenuOpen((o) => !o)}
            style={{
              minWidth: '88px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '6px',
              padding: '2px 6px',
              fontSize: '11px',
              backgroundColor: '#fff',
              color: '#000',
              border: '2px inset #dfdfdf',
              boxShadow: 'none',
              height: '22px',
            }}
          >
            <span>{selectedLang}</span>
            <span
              style={{
                background: '#c0c0c0',
                border: '1px outset #fff',
                padding: '0 3px',
                fontSize: '9px',
                lineHeight: '14px',
              }}
            >
              ▼
            </span>
          </button>

          {langMenuOpen && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                minWidth: '100%',
                background: '#fff',
                border: '1px solid #000',
                zIndex: 500,
                boxShadow: '2px 2px 0 rgba(0,0,0,0.35)',
                maxHeight: '160px',
                overflowY: 'auto',
              }}
            >
              {languages.map((lang) => {
                const isCur = lang === selectedLang;
                return (
                  <div
                    key={lang}
                    onClick={() => {
                      setSelectedLang(lang);
                      setLangMenuOpen(false);
                    }}
                    style={{
                      padding: '3px 8px',
                      fontSize: '11px',
                      cursor: 'pointer',
                      backgroundColor: isCur ? '#000080' : '#fff',
                      color: isCur ? '#fff' : '#000',
                      whiteSpace: 'nowrap',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#000080';
                      e.currentTarget.style.color = '#fff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = isCur ? '#000080' : '#fff';
                      e.currentTarget.style.color = isCur ? '#fff' : '#000';
                    }}
                  >
                    {lang}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setViewMode((m) => (m === 'grid' ? 'list' : 'grid'))}
          style={{ minWidth: '58px' }}
          title="Đổi chế độ hiển thị"
        >
          {viewMode === 'grid' ? '☰ List' : '▦ Grid'}
        </button>
        <button type="button" onClick={handleRefresh} style={{ minWidth: '58px' }}>
          ↺ Tải lại
        </button>
      </div>

      {/* Main 2-Pane Explorer Body */}
      <div style={{ flexGrow: 1, minHeight: 0, display: 'flex', gap: '4px', padding: '4px' }}>
        {/* Left Pane: Repo Grid / List */}
        <div
          style={{
            flex: '1.35 1 0',
            overflowY: 'auto',
            backgroundColor: '#fff',
            border: '2px inset #808080',
            padding: '8px',
          }}
        >
          {loading && <div>Đang tải repositories từ GitHub...</div>}
          {!loading && error && (
            <div>
              <p style={{ color: '#b91c1c', marginTop: 0 }}>Lỗi tải dữ liệu: {error}</p>
              <button type="button" onClick={handleRefresh}>
                Thử lại
              </button>
            </div>
          )}
          {!loading && !error && filteredRepos.length === 0 && (
            <div style={{ color: '#666' }}>Không tìm thấy dự án nào khớp từ khóa.</div>
          )}

          {!loading && !error && viewMode === 'grid' && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))',
                gap: '8px',
              }}
            >
              {filteredRepos.map((repo) => {
                const isSelected = activeRepo?.id === repo.id;
                const dotColor = LANG_COLORS[repo.language] || '#6b7280';
                return (
                  <div
                    key={repo.id}
                    onClick={() => setSelectedId(repo.id)}
                    onDoubleClick={() => window.open(repo.html_url, '_blank', 'noopener,noreferrer')}
                    style={{
                      padding: '8px',
                      border: isSelected ? '2px solid #000080' : '1px solid #d4d4d4',
                      backgroundColor: isSelected ? '#e8eefc' : '#fafafa',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '12px', color: '#000080', wordBreak: 'break-word' }}>
                      📁 {repo.name}
                    </div>
                    <div
                      style={{
                        fontSize: '11px',
                        color: '#444',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        minHeight: '28px',
                      }}
                    >
                      {repo.description || 'Chưa có mô tả.'}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', color: '#555', marginTop: 'auto' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: dotColor, display: 'inline-block' }} />
                        {repo.language || 'Misc'}
                      </span>
                      <span>⭐ {repo.stargazers_count}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && !error && viewMode === 'list' && (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {filteredRepos.map((repo) => {
                const isSelected = activeRepo?.id === repo.id;
                return (
                  <li
                    key={repo.id}
                    onClick={() => setSelectedId(repo.id)}
                    onDoubleClick={() => window.open(repo.html_url, '_blank', 'noopener,noreferrer')}
                    style={{
                      padding: '6px 8px',
                      borderBottom: '1px solid #eee',
                      backgroundColor: isSelected ? '#000080' : 'transparent',
                      color: isSelected ? '#fff' : '#000',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '8px',
                    }}
                  >
                    <span style={{ fontWeight: 700 }}>📁 {repo.name}</span>
                    <span style={{ fontSize: '11px', opacity: 0.85 }}>
                      {repo.language || 'Misc'} · ⭐ {repo.stargazers_count}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right Pane: Selected Project Details */}
        {activeRepo && (
          <div
            style={{
              flex: '0.85 1 0',
              minWidth: '175px',
              backgroundColor: '#f4efe4',
              border: '2px inset #808080',
              padding: '10px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontFamily: "'Lora', Georgia, serif",
            }}
          >
            <div style={{ borderBottom: '2px solid #1c1917', paddingBottom: '6px' }}>
              <div style={{ fontSize: '10px', fontFamily: "'IBM Plex Mono', monospace", color: '#7c2d12', fontWeight: 700 }}>
                PROJECT INSPECTOR
              </div>
              <div style={{ fontSize: '14px', fontWeight: 900, wordBreak: 'break-word', marginTop: '2px' }}>
                {activeRepo.name}
              </div>
            </div>

            <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5, color: '#292524' }}>
              {activeRepo.description || 'Dự án mã nguồn mở trên GitHub của Trần Phan Minh Thuận.'}
            </p>

            <div style={{ fontSize: '11px', fontFamily: "'IBM Plex Mono', monospace", display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <div>• Ngôn ngữ: <b>{activeRepo.language || 'N/A'}</b></div>
              <div>• Stars: <b>⭐ {activeRepo.stargazers_count}</b> · Forks: <b>{activeRepo.forks_count}</b></div>
              <div>• Cập nhật: <b>{new Date(activeRepo.updated_at).toLocaleDateString('vi-VN')}</b></div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: 'auto' }}>
              <button
                type="button"
                style={{ fontWeight: 'bold' }}
                onClick={() => window.open(activeRepo.html_url, '_blank', 'noopener,noreferrer')}
              >
                Mở trên GitHub ↗
              </button>
              {activeRepo.homepage && (
                <button
                  type="button"
                  onClick={() => window.open(activeRepo.homepage, '_blank', 'noopener,noreferrer')}
                >
                  🌐 Xem Live Demo ↗
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Classic Win98 Explorer Status Bar */}
      <div className="status-bar" style={{ padding: '2px 6px' }}>
        <p className="status-bar-field">{filteredRepos.length} object(s)</p>
        <p className="status-bar-field">Double-click repo để mở GitHub</p>
      </div>
    </div>
  );
}

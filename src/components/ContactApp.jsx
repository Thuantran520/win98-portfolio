import { useState } from 'react';

const EMAIL = 'tranphanminhthuan2674@gmail.com';
const GITHUB_URL = 'https://github.com/Thuantran520';
const FACEBOOK_URL = 'https://www.facebook.com/';
const SENT_STORAGE_KEY = 'win98_contact_sent_v1';

export default function ContactApp() {
  const [view, setView] = useState('compose'); // 'compose' | 'channels' | 'sent'
  const [sender, setSender] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState(`Sẵn sàng · ${EMAIL}`);
  const [sentList, setSentList] = useState(() => {
    try {
      const raw = localStorage.getItem(SENT_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const saveToSent = (subj, content, via) => {
    const entry = {
      id: Date.now(),
      from: sender.trim() || 'Khách ghé thăm',
      subject: subj,
      body: content,
      via,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const next = [entry, ...sentList].slice(0, 12);
    setSentList(next);
    try {
      localStorage.setItem(SENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota
    }
  };

  const buildPayload = () => {
    const subj = subject.trim() || 'Liên hệ từ Win98 3D Portfolio';
    const fromLine = sender.trim() ? `Người gửi: ${sender.trim()}\n\n` : '';
    const msg = `${fromLine}${body.trim() || 'Chào Minh Thuận, mình muốn trao đổi về cơ hội hợp tác / dự án.'}`;
    return { subj, msg };
  };

  const handleSendMailto = (e) => {
    e.preventDefault();
    const { subj, msg } = buildPayload();
    saveToSent(subj, msg, 'Mail App');
    setStatusMsg('Đã mở ứng dụng Mail mặc định...');
    window.open(
      `mailto:${EMAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleSendGmail = () => {
    const { subj, msg } = buildPayload();
    saveToSent(subj, msg, 'Gmail Web');
    setStatusMsg('Đã mở trang soạn thư Gmail Web...');
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      EMAIL
    )}&su=${encodeURIComponent(subj)}&body=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(EMAIL);
    setCopied(true);
    setStatusMsg(`Đã copy địa chỉ ${EMAIL}`);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#c0c0c0',
        fontFamily: '"MS Sans Serif", Tahoma, sans-serif',
        fontSize: '12px',
        color: '#000',
      }}
    >
      {/* Classic Outlook Express 98 Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '4px',
          padding: '4px 6px',
          borderBottom: '1px solid #808080',
          boxShadow: 'inset 0 -1px 0 #fff',
        }}
      >
        <button
          type="button"
          onClick={() => setView('compose')}
          style={{
            minWidth: 'auto',
            padding: '2px 8px',
            fontWeight: view === 'compose' ? 'bold' : 'normal',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <img src="/icons/mail.png" alt="" width="14" height="14" style={{ imageRendering: 'pixelated' }} />
          Soạn thư
        </button>
        <button
          type="button"
          onClick={handleCopyEmail}
          style={{ minWidth: 'auto', padding: '2px 8px' }}
        >
          {copied ? '✓ Đã copy Email' : 'Copy Email'}
        </button>
        <button
          type="button"
          onClick={handleSendGmail}
          style={{ minWidth: 'auto', padding: '2px 8px' }}
        >
          Mở Gmail Web ↗
        </button>
        <button
          type="button"
          onClick={() => window.open(GITHUB_URL, '_blank', 'noopener,noreferrer')}
          style={{ minWidth: 'auto', padding: '2px 8px' }}
        >
          GitHub ↗
        </button>
        <button
          type="button"
          onClick={() => window.open(FACEBOOK_URL, '_blank', 'noopener,noreferrer')}
          style={{
            minWidth: 'auto',
            padding: '2px 8px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <img src="/icons/facebook.png" alt="" width="14" height="14" style={{ imageRendering: 'pixelated' }} />
          Facebook ↗
        </button>
      </div>

      {/* Main 2-pane Outlook Express Body */}
      <div style={{ flexGrow: 1, minHeight: 0, display: 'flex', gap: '6px', padding: '6px' }}>
        {/* Left Folder Sidebar */}
        <div
          style={{
            width: '132px',
            flexShrink: 0,
            background: '#fff',
            border: '2px inset #808080',
            padding: '4px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          <div style={{ fontWeight: 'bold', fontSize: '11px', color: '#444', padding: '2px 4px 4px', borderBottom: '1px solid #ddd' }}>
            Outlook Express
          </div>
          {[
            { id: 'compose', label: 'Soạn thư mới' },
            { id: 'channels', label: 'Kênh liên hệ' },
            { id: 'sent', label: `Đã gửi (${sentList.length})` },
          ].map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                style={{
                  minWidth: 'auto',
                  width: '100%',
                  textAlign: 'left',
                  padding: '4px 6px',
                  boxShadow: 'none',
                  border: 'none',
                  background: active ? '#000080' : 'transparent',
                  color: active ? '#fff' : '#000',
                  fontWeight: active ? 'bold' : 'normal',
                  cursor: 'pointer',
                  fontSize: '11.5px',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Right Content Area */}
        <div
          style={{
            flexGrow: 1,
            minWidth: 0,
            background: '#fff',
            border: '2px inset #808080',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {view === 'compose' && (
            <form
              onSubmit={handleSendMailto}
              style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
            >
              <div
                style={{
                  background: '#e5e5e5',
                  borderBottom: '1px solid #808080',
                  padding: '6px 8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '5px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '58px', fontWeight: 'bold', fontSize: '11px' }}>Đến (To):</span>
                  <input
                    type="text"
                    readOnly
                    value={`Trần Phan Minh Thuận <${EMAIL}>`}
                    style={{ flexGrow: 1, background: '#f5f5f5', color: '#000080', fontWeight: 'bold' }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '58px', fontSize: '11px' }}>Từ (From):</span>
                  <input
                    type="text"
                    placeholder="Tên hoặc email của bạn..."
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    style={{ flexGrow: 1, background: '#fff', color: '#000' }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '58px', fontSize: '11px' }}>Tiêu đề:</span>
                  <input
                    type="text"
                    placeholder="Vd: Cơ hội thực tập / Dự án Freelance / Trao đổi kỹ thuật"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    style={{ flexGrow: 1, background: '#fff', color: '#000' }}
                  />
                </div>
              </div>

              <textarea
                placeholder="Nhập lời nhắn gửi Minh Thuận tại đây..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                style={{
                  flexGrow: 1,
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  resize: 'none',
                  padding: '8px 10px',
                  fontFamily: 'Tahoma, sans-serif',
                  fontSize: '12.5px',
                  lineHeight: 1.5,
                  background: '#fff',
                  color: '#000',
                }}
              />

              <div
                style={{
                  background: '#c0c0c0',
                  borderTop: '1px solid #808080',
                  padding: '5px 8px',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '6px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSender('');
                    setSubject('');
                    setBody('');
                    setStatusMsg('Đã xóa nội dung soạn thảo');
                  }}
                  style={{ minWidth: 'auto', padding: '3px 10px' }}
                >
                  Xóa trắng
                </button>
                <button
                  type="button"
                  onClick={handleSendGmail}
                  style={{ minWidth: 'auto', padding: '3px 10px' }}
                >
                  Gửi qua Gmail Web
                </button>
                <button
                  type="submit"
                  style={{ minWidth: 'auto', padding: '3px 12px', fontWeight: 'bold' }}
                >
                  Gửi (Mail App)
                </button>
              </div>
            </form>
          )}

          {view === 'channels' && (
            <div style={{ padding: '12px 14px', overflowY: 'auto', lineHeight: 1.6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', borderBottom: '1px solid #ccc', paddingBottom: '8px' }}>
                <img src="/icons/mail.png" alt="" width="24" height="24" style={{ imageRendering: 'pixelated' }} />
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '14px' }}>Trần Phan Minh Thuận</div>
                  <div style={{ fontSize: '11px', color: '#555' }}>Software Engineering · ĐH Nguyễn Tất Thành</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ background: '#f4f4f4', border: '1px solid #bbb', padding: '8px 10px' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '11px', color: '#000080' }}>EMAIL TRỰC TIẾP</div>
                  <div style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '12px', margin: '3px 0 6px' }}>
                    {EMAIL}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button type="button" onClick={handleCopyEmail} style={{ minWidth: 'auto', padding: '2px 8px' }}>
                      {copied ? '✓ Đã copy!' : 'Copy Email'}
                    </button>
                    <button type="button" onClick={handleSendGmail} style={{ minWidth: 'auto', padding: '2px 8px' }}>
                      Soạn trên Gmail ↗
                    </button>
                  </div>
                </div>

                <div style={{ background: '#f4f4f4', border: '1px solid #bbb', padding: '8px 10px' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '11px', color: '#000080' }}>GITHUB PORTFOLIO</div>
                  <div style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '12px', margin: '3px 0 6px' }}>
                    github.com/Thuantran520
                  </div>
                  <button
                    type="button"
                    onClick={() => window.open(GITHUB_URL, '_blank', 'noopener,noreferrer')}
                    style={{ minWidth: 'auto', padding: '2px 8px' }}
                  >
                    Mở trang GitHub ↗
                  </button>
                </div>

                <div style={{ background: '#f4f4f4', border: '1px solid #bbb', padding: '8px 10px' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '11px', color: '#000080', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <img src="/icons/facebook.png" alt="" width="14" height="14" style={{ imageRendering: 'pixelated' }} />
                    FACEBOOK
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#333', margin: '3px 0 6px' }}>
                    Kết nối trực tiếp qua Facebook cá nhân
                  </div>
                  <button
                    type="button"
                    onClick={() => window.open(FACEBOOK_URL, '_blank', 'noopener,noreferrer')}
                    style={{ minWidth: 'auto', padding: '2px 8px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <img src="/icons/facebook.png" alt="" width="13" height="13" style={{ imageRendering: 'pixelated' }} />
                    Mở Facebook ↗
                  </button>
                </div>

                <div style={{ fontSize: '11.5px', color: '#333', paddingTop: '2px' }}>
                  <b>Trạng thái:</b> Sẵn sàng cho cơ hội thực tập, dự án freelance &amp; hợp tác phát triển phần mềm.
                </div>
              </div>
            </div>
          )}

          {view === 'sent' && (
            <div style={{ padding: '8px 10px', overflowY: 'auto', height: '100%' }}>
              {sentList.length === 0 ? (
                <div style={{ color: '#666', textAlign: 'center', marginTop: '36px' }}>
                  Chưa có thư nào được gửi trong phiên này.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {sentList.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        border: '1px solid #ccc',
                        background: '#fafafa',
                        padding: '6px 8px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '11.5px' }}>
                        <span>{item.subject}</span>
                        <span style={{ color: '#555', fontWeight: 'normal' }}>
                          {item.via} · {item.time}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#444', marginTop: '3px', whiteSpace: 'pre-wrap' }}>
                        {item.body}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Win98 Status Bar */}
      <div className="status-bar" style={{ margin: '0 4px 2px' }}>
        <p className="status-bar-field">{statusMsg}</p>
        <p className="status-bar-field" style={{ flexGrow: 0, whiteSpace: 'nowrap' }}>
          Online
        </p>
      </div>
    </div>
  );
}

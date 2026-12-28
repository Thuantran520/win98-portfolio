import { useMemo, useState } from 'react';

const STORAGE_KEY = 'win98_certificates_custom_v1';

// Bạn có thể chỉnh sửa trực tiếp danh sách chứng chỉ thật của bạn tại đây
// (hoặc thêm ảnh vào public/certificates/... và điền đường dẫn vào trường `image`)
const DEFAULT_CERTIFICATES = [
  {
    id: 'cert-gcloud-network',
    title: 'Set Up a Google Cloud Network',
    issuer: 'Google Cloud (Credly)',
    date: '12/2026',
    category: 'Google Cloud',
    credentialId: '89566a21-444f-4046-9dd7-27155cdd8e2a',
    verifyUrl: 'https://www.credly.com/badges/89566a21-444f-4046-9dd7-27155cdd8e2a',
    image: '',
    skills: ['Google Cloud', 'VPC Networking', 'Cloud Armor'],
    summary: 'Google Cloud Skill Badge xác nhận kỹ năng thiết lập mạng VPC, subnet, firewall rules và định tuyến trên Google Cloud Platform.',
  },
  {
    id: 'cert-gcloud-lb',
    title: 'Implementing Cloud Load Balancing for Compute Engine',
    issuer: 'Google Cloud (Credly)',
    date: '11/2025',
    category: 'Google Cloud',
    credentialId: 'f2ac9989-fe4b-4323-9d0b-930d771cb46e',
    verifyUrl: 'https://www.credly.com/badges/f2ac9989-fe4b-4323-9d0b-930d771cb46e',
    image: '',
    skills: ['Google Cloud', 'Load Balancing', 'Compute Engine'],
    summary: 'Google Cloud Skill Badge xác nhận kỹ năng triển khai Network Load Balancer và HTTP(S) Load Balancer cho Compute Engine.',
  },
  {
    id: 'cert-mos-word',
    title: 'MOS: Word 2019 Associate (1000/1000)',
    issuer: 'Microsoft / Certiport',
    date: '06/2026',
    category: 'Tin học MOS',
    credentialId: 'nBuG-uTbz',
    verifyUrl: '/certificates/mos-word-2019.pdf',
    image: '',
    skills: ['Microsoft Word 2019', 'MOS', '1000/1000'],
    summary: 'Chứng chỉ quốc tế Microsoft Office Specialist: Word 2019 Associate đạt điểm tuyệt đối 1000/1000. Tra cứu mã nBuG-uTbz tại verify.certiport.com.',
  },
  {
    id: 'cert-mos-excel',
    title: 'MOS: Excel 2019 Associate (981/1000)',
    issuer: 'Microsoft / Certiport',
    date: '07/2026',
    category: 'Tin học MOS',
    credentialId: 'wEA2X-48X9',
    verifyUrl: '/certificates/mos-excel-2019.pdf',
    image: '',
    skills: ['Microsoft Excel 2019', 'MOS', '981/1000'],
    summary: 'Chứng chỉ quốc tế Microsoft Office Specialist: Excel 2019 Associate đạt 981/1000. Tra cứu mã wEA2X-48X9 tại verify.certiport.com.',
  },
  {
    id: 'cert-mos-ppt',
    title: 'MOS: Office PowerPoint 2016 (721/1000)',
    issuer: 'Microsoft / Certiport',
    date: '04/2022',
    category: 'Tin học MOS',
    credentialId: 'w9wqV-FMpS',
    verifyUrl: '/certificates/mos-powerpoint-2016.pdf',
    image: '',
    skills: ['Microsoft PowerPoint 2016', 'MOS'],
    summary: 'Chứng chỉ quốc tế Microsoft Office Specialist: Office PowerPoint 2016. Tra cứu mã w9wqV-FMpS tại verify.certiport.com.',
  },
  {
    id: 'cert-fcc-rwd',
    title: 'Responsive Web Design',
    issuer: 'freeCodeCamp',
    date: 'Đã đạt',
    category: 'Web & Lập trình',
    credentialId: 'minhthuan/responsive-web-design',
    verifyUrl: 'https://www.freecodecamp.org/certification/minhthuan/responsive-web-design',
    image: '',
    skills: ['HTML5', 'CSS3', 'Responsive Design'],
    summary: 'Chứng chỉ Responsive Web Design của freeCodeCamp (300 giờ thực hành HTML5, CSS3, Flexbox, Grid).',
  },
  {
    id: 'cert-ph-cpp',
    title: 'C++ Programming',
    issuer: 'Programming Hub',
    date: '09/2025',
    category: 'Programming Hub',
    credentialId: 'PH-CPP-2025',
    verifyUrl: '/certificates/ph-cpp.pdf',
    image: '',
    skills: ['C++', 'OOP', 'DSA'],
    summary: 'Chứng chỉ hoàn thành khóa học lập trình C++ trên Programming Hub.',
  },
  {
    id: 'cert-ph-python',
    title: 'Python 3 Programming',
    issuer: 'Programming Hub',
    date: '09/2025',
    category: 'Programming Hub',
    credentialId: 'PH-PYTHON3-2025',
    verifyUrl: '/certificates/ph-python3.pdf',
    image: '',
    skills: ['Python 3', 'Scripting', 'Automation'],
    summary: 'Chứng chỉ hoàn thành khóa học lập trình Python 3 trên Programming Hub.',
  },
  {
    id: 'cert-ph-eh',
    title: 'Ethical Hacking',
    issuer: 'Programming Hub',
    date: '09/2025',
    category: 'Programming Hub',
    credentialId: 'PH-ETHICAL-HACKING-2025',
    verifyUrl: '/certificates/ph-ethical-hacking.pdf',
    image: '',
    skills: ['Security', 'Networking', 'Ethical Hacking'],
    summary: 'Chứng chỉ hoàn thành khóa học Ethical Hacking trên Programming Hub.',
  },
  {
    id: 'cert-ph-it',
    title: 'IT Basics',
    issuer: 'Programming Hub',
    date: '09/2025',
    category: 'Programming Hub',
    credentialId: 'PH-IT-BASIC-2025',
    verifyUrl: '/certificates/ph-it-basics.pdf',
    image: '',
    skills: ['IT Basics', 'Computer Systems'],
    summary: 'Chứng chỉ hoàn thành khóa học IT Basics trên Programming Hub.',
  },
  {
    id: 'cert-ph-chatgpt',
    title: 'ChatGPT / AI Productivity',
    issuer: 'Programming Hub',
    date: '09/2025',
    category: 'Programming Hub',
    credentialId: 'PH-CHATGPT-2025',
    verifyUrl: '/certificates/ph-chatgpt.pdf',
    image: '',
    skills: ['ChatGPT', 'Prompting', 'AI'],
    summary: 'Chứng chỉ hoàn thành khóa học ChatGPT trên Programming Hub.',
  },
];

export default function CertificatesApp() {
  const [customCerts, setCustomCerts] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const allCerts = useMemo(() => [...customCerts, ...DEFAULT_CERTIFICATES], [customCerts]);
  const [selectedId, setSelectedId] = useState(() => DEFAULT_CERTIFICATES[0].id);
  const [category, setCategory] = useState('Tất cả');
  const [query, setQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const handleCopyId = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(code);
      setTimeout(() => setCopiedId((prev) => (prev === code ? null : prev)), 1800);
    } catch {
      // Fallback if clipboard API is unavailable
    }
  };

  // Add form state
  const [formTitle, setFormTitle] = useState('');
  const [formIssuer, setFormIssuer] = useState('');
  const [formDate, setFormDate] = useState('2026');
  const [formUrl, setFormUrl] = useState('');
  const [formImage, setFormImage] = useState('');

  const categories = useMemo(() => {
    const set = new Set(['Tất cả', ...allCerts.map((c) => c.category)]);
    return Array.from(set);
  }, [allCerts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allCerts.filter((c) => {
      const matchCat = category === 'Tất cả' || c.category === category;
      const matchQ =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        (c.skills || []).some((s) => s.toLowerCase().includes(q));
      return matchCat && matchQ;
    });
  }, [allCerts, category, query]);

  const activeCert = filtered.find((c) => c.id === selectedId) || filtered[0] || null;

  const handleAddCert = (e) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    const newItem = {
      id: `custom-${Date.now()}`,
      title: formTitle.trim(),
      issuer: formIssuer.trim() || 'Tổ chức cấp chứng chỉ',
      date: formDate.trim() || '2026',
      category: 'Chứng chỉ',
      credentialId: `CERT-${String(Date.now()).slice(-5)}`,
      verifyUrl: formUrl.trim(),
      image: formImage.trim(),
      skills: ['Verified'],
      summary: 'Chứng chỉ được thêm trực tiếp từ Windows 98 Certificate Viewer.',
      isCustom: true,
    };
    const next = [newItem, ...customCerts];
    setCustomCerts(next);
    setSelectedId(newItem.id);
    setShowAddForm(false);
    setFormTitle('');
    setFormIssuer('');
    setFormUrl('');
    setFormImage('');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota
    }
  };

  const handleDeleteCustom = (id) => {
    const next = customCerts.filter((c) => c.id !== id);
    setCustomCerts(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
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
      {/* Top Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          padding: '4px 6px',
          borderBottom: '1px solid #808080',
          boxShadow: 'inset 0 -1px 0 #fff',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', flexGrow: 1, minWidth: '120px' }}>
          <img src="/icons/search.png" alt="" width="14" height="14" style={{ imageRendering: 'pixelated' }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm chứng chỉ, kỹ năng..."
            style={{ width: '100%', background: '#fff', color: '#000', fontSize: '11px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              style={{
                minWidth: 'auto',
                padding: '2px 7px',
                fontSize: '11px',
                fontWeight: category === cat ? 'bold' : 'normal',
                background: category === cat ? '#000080' : undefined,
                color: category === cat ? '#fff' : undefined,
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((s) => !s)}
          style={{ minWidth: 'auto', padding: '2px 8px', fontSize: '11px', fontWeight: 'bold' }}
        >
          {showAddForm ? 'Đóng form' : '+ Thêm'}
        </button>
      </div>

      {/* Optional Add Certificate Drawer */}
      {showAddForm && (
        <form
          onSubmit={handleAddCert}
          style={{
            background: '#dfdfdf',
            borderBottom: '1px solid #808080',
            padding: '6px 8px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '5px',
          }}
        >
          <input
            type="text"
            required
            placeholder="Tên chứng chỉ (vd: AWS Cloud Practitioner)"
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            style={{ background: '#fff', color: '#000', fontSize: '11px' }}
          />
          <input
            type="text"
            placeholder="Đơn vị cấp (vd: Coursera / Google / Cisco)"
            value={formIssuer}
            onChange={(e) => setFormIssuer(e.target.value)}
            style={{ background: '#fff', color: '#000', fontSize: '11px' }}
          />
          <input
            type="text"
            placeholder="Link xác thực (tùy chọn)"
            value={formUrl}
            onChange={(e) => setFormUrl(e.target.value)}
            style={{ background: '#fff', color: '#000', fontSize: '11px' }}
          />
          <div style={{ display: 'flex', gap: '4px' }}>
            <input
              type="text"
              placeholder="Năm (vd: 2026)"
              value={formDate}
              onChange={(e) => setFormDate(e.target.value)}
              style={{ width: '74px', background: '#fff', color: '#000', fontSize: '11px' }}
            />
            <input
              type="text"
              placeholder="Link ảnh chứng chỉ (tùy chọn)"
              value={formImage}
              onChange={(e) => setFormImage(e.target.value)}
              style={{ flexGrow: 1, background: '#fff', color: '#000', fontSize: '11px' }}
            />
            <button type="submit" style={{ minWidth: 'auto', padding: '2px 8px', fontWeight: 'bold' }}>
              Lưu
            </button>
          </div>
        </form>
      )}

      {/* Main 2-Pane Split View */}
      <div style={{ flexGrow: 1, minHeight: 0, display: 'flex', gap: '6px', padding: '6px' }}>
        {/* Left Certificate List */}
        <div
          style={{
            width: '190px',
            flexShrink: 0,
            background: '#fff',
            border: '2px inset #808080',
            overflowY: 'auto',
            padding: '4px',
            display: 'flex',
            flexDirection: 'column',
            gap: '3px',
          }}
        >
          {filtered.length === 0 ? (
            <div style={{ padding: '16px 8px', color: '#666', textAlign: 'center', fontSize: '11px' }}>
              Không tìm thấy chứng chỉ nào.
            </div>
          ) : (
            filtered.map((cert) => {
              const isSelected = activeCert?.id === cert.id;
              return (
                <button
                  key={cert.id}
                  type="button"
                  onClick={() => setSelectedId(cert.id)}
                  style={{
                    minWidth: 'auto',
                    minHeight: 'auto',
                    height: 'auto',
                    width: '100%',
                    flexShrink: 0,
                    textAlign: 'left',
                    padding: '6px 7px',
                    lineHeight: 1.25,
                    boxShadow: 'none',
                    border: isSelected ? '1px dotted #fff' : '1px solid transparent',
                    background: isSelected ? '#000080' : 'transparent',
                    color: isSelected ? '#fff' : '#000',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <img
                    src="/icons/certificate.png"
                    alt=""
                    width="18"
                    height="18"
                    style={{ flexShrink: 0, imageRendering: 'pixelated' }}
                  />
                  <div style={{ minWidth: 0, flexGrow: 1 }}>
                    <div
                      style={{
                        fontWeight: 'bold',
                        fontSize: '11.5px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {cert.title}
                    </div>
                    <div
                      style={{
                        fontSize: '10px',
                        opacity: isSelected ? 0.85 : 0.65,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {cert.issuer} · {cert.date}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Certificate Frame Viewer */}
        <div
          style={{
            flexGrow: 1,
            minWidth: 0,
            background: '#2b2620',
            border: '2px inset #808080',
            padding: '12px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: activeCert?.verifyUrl?.endsWith('.pdf') ? 'flex-start' : 'center',
          }}
        >
          {activeCert ? (
              <div
                style={{
                  width: '100%',
                  maxWidth: '720px',
                  flexShrink: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  background: '#faf6ec',
                  color: '#1b1712',
                  border: '4px double #7c5c22',
                  outline: '2px solid #c5a059',
                  padding: '22px 26px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
                  textAlign: 'left',
                }}
              >
              {activeCert.image && (
                <img
                  src={activeCert.image}
                  alt={activeCert.title}
                  style={{
                    width: '100%',
                    maxHeight: '240px',
                    objectFit: 'contain',
                    border: '1px solid #b89b5e',
                    marginBottom: '12px',
                    background: '#fff',
                  }}
                />
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img
                    src="/icons/certificate.png"
                    alt=""
                    width="38"
                    height="38"
                    style={{ imageRendering: 'pixelated', flexShrink: 0 }}
                  />
                  <div>
                    <div
                      style={{
                        fontSize: '11px',
                        letterSpacing: '1.8px',
                        textTransform: 'uppercase',
                        color: '#7c5c22',
                        fontWeight: 'bold',
                      }}
                    >
                      CERTIFICATE OF ACHIEVEMENT · {activeCert.date}
                    </div>
                    <h3
                      style={{
                        margin: '3px 0 4px',
                        fontFamily: "'Playfair Display', Georgia, serif",
                        fontSize: '21px',
                        fontWeight: 700,
                        color: '#111',
                      }}
                    >
                      {activeCert.title}
                    </h3>
                    <div style={{ fontSize: '13.5px', color: '#444' }}>
                      Cấp cho <b>Trần Phan Minh Thuận</b> · {activeCert.issuer}
                    </div>
                  </div>
                </div>

                {activeCert.verifyUrl && (
                  <button
                    type="button"
                    onClick={() => window.open(activeCert.verifyUrl, '_blank', 'noopener,noreferrer')}
                    style={{
                      minWidth: 'auto',
                      padding: '6px 14px',
                      fontSize: '12.5px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    {activeCert.verifyUrl.endsWith('.pdf') ? 'Mở PDF gốc ↗' : 'Xem chứng chỉ ↗'}
                  </button>
                )}
              </div>

              {activeCert.summary && (
                <p style={{ fontSize: '13.5px', lineHeight: 1.5, color: '#2b251c', margin: '10px 0' }}>
                  {activeCert.summary}
                </p>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  paddingTop: '8px',
                  marginBottom: activeCert.verifyUrl?.endsWith('.pdf') ? '10px' : '0',
                  borderTop: '1px solid #d7c7a0',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '12px', color: '#555', userSelect: 'text', WebkitUserSelect: 'text' }}>
                    ID: <b>{activeCert.credentialId}</b>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyId(activeCert.credentialId)}
                    style={{
                      minWidth: 'auto',
                      padding: '2px 8px',
                      fontSize: '11px',
                      cursor: 'pointer',
                    }}
                  >
                    {copiedId === activeCert.credentialId ? '✓ Đã copy' : 'Copy mã'}
                  </button>
                </div>
                {activeCert.skills?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    {activeCert.skills.map((s) => (
                      <span
                        key={s}
                        style={{
                          fontSize: '11.5px',
                          padding: '2px 8px',
                          border: '1px solid #9c7d3c',
                          background: '#f3ead3',
                          fontWeight: 'bold',
                        }}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
                {activeCert.isCustom && (
                  <button
                    type="button"
                    onClick={() => handleDeleteCustom(activeCert.id)}
                    style={{ minWidth: 'auto', padding: '2px 7px', fontSize: '11px', color: '#991b1b' }}
                  >
                    Xóa
                  </button>
                )}
              </div>

              {activeCert.verifyUrl?.endsWith('.pdf') && (
                <iframe
                  title={activeCert.title}
                  src={`${activeCert.verifyUrl}#toolbar=0&navpanes=0`}
                  style={{
                    width: '100%',
                    height: '320px',
                    border: '2px inset #b89b5e',
                    background: '#fff',
                  }}
                />
              )}
            </div>
          ) : (
            <div style={{ color: '#ccc', fontSize: '12.5px' }}>Chọn một chứng chỉ ở danh sách bên trái để xem chi tiết.</div>
          )}
        </div>
      </div>

      {/* Bottom Win98 Status Bar */}
      <div className="status-bar" style={{ margin: '0 4px 2px' }}>
        <p className="status-bar-field">Tổng cộng: {filtered.length} chứng chỉ</p>
        <p className="status-bar-field" style={{ flexGrow: 0, whiteSpace: 'nowrap' }}>
          Verified Portfolio
        </p>
      </div>
    </div>
  );
}

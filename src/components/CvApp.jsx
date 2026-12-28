export default function CvApp() {
  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = '/CV_TranPhanMinhThuan.pdf';
    a.download = 'CV_TranPhanMinhThuan.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#c0c0c0',
        fontFamily: '"Segoe UI", Arial, sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          padding: '6px 8px',
          borderBottom: '1px solid #808080',
          background: '#dfdfdf',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <img
            src="/icons/certificate.png"
            alt=""
            width="18"
            height="18"
            style={{ imageRendering: 'pixelated' }}
          />
          <b style={{ fontSize: '12px', color: '#000' }}>CV_TranPhanMinhThuan.pdf</b>
          <span style={{ fontSize: '11px', color: '#444' }}>(1 trang A4)</span>
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            onClick={handleDownload}
            style={{
              minWidth: 'auto',
              padding: '4px 12px',
              fontSize: '12px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            ⬇ Tải CV (PDF)
          </button>
          <button
            type="button"
            onClick={() => window.open('/CV_TranPhanMinhThuan.pdf', '_blank', 'noopener,noreferrer')}
            style={{
              minWidth: 'auto',
              padding: '4px 10px',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            Mở tab mới ↗
          </button>
        </div>
      </div>

      <iframe
        title="CV Trần Phan Minh Thuận"
        src="/CV_TranPhanMinhThuan.pdf#toolbar=1&navpanes=0"
        style={{
          width: '100%',
          flexGrow: 1,
          border: '2px inset #808080',
          background: '#525659',
        }}
      />
    </div>
  );
}

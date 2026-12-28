import './NewspaperMode.css';

export default function NewspaperMode({ onSwitchTo2D, onSwitchTo3D }) {
  return (
    <div className="np-root">
      <div className="np-topbar">
        <div className="np-topbar-inner">
          <nav className="np-nav">
            <a href="#np-about">Giới thiệu</a>
            <a href="#np-projects">Dự án</a>
            <a href="#np-skills">Kỹ năng</a>
            <a href="#np-certs">Chứng chỉ</a>
          </nav>
          <div className="np-switchers">
            <a
              href="/CV_TranPhanMinhThuan.pdf"
              download="CV_TranPhanMinhThuan.pdf"
              className="np-btn outline"
              style={{
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                border: '1px solid #1c1917',
                fontFamily: '"IBM Plex Mono", Consolas, monospace',
                fontSize: '11px',
                fontWeight: 700,
                padding: '6px 11px',
                borderRadius: '3px',
                color: '#1c1917',
                background: '#ffffff',
              }}
            >
              [ ⬇ TẢI CV PDF ]
            </a>
            <button type="button" className="np-btn outline" onClick={onSwitchTo2D}>
              [ WIN98 2D ]
            </button>
            <button type="button" className="np-btn" onClick={onSwitchTo3D}>
              [ 3D DESK ]
            </button>
          </div>
        </div>
      </div>

      <main className="np-paper">
        <header className="np-masthead">
          <div className="np-edition">THE MINH THUAN CHRONICLE · PHIÊN BẢN ĐỌC NHANH</div>
          <h1>TRẦN PHAN MINH THUẬN</h1>
          <div className="np-subtitle">Thực tập sinh Systems / Rust / Backend</div>
          <div className="np-meta-bar">
            <span>TP. Hồ Chí Minh</span>
            <span>SĐT: 0363606327</span>
            <span>
              Email: <a href="mailto:minhthuan.swe@gmail.com">minhthuan.swe@gmail.com</a>
            </span>
            <span>
              GitHub:{' '}
              <a href="https://github.com/Thuantran520" target="_blank" rel="noopener noreferrer">
                github.com/Thuantran520
              </a>
            </span>
          </div>
        </header>

        <section id="np-about" className="np-lead-grid">
          <div>
            <div className="np-kicker">TRANG NHẤT · HỒ SƠ KỸ SƯ PHẦN MỀM</div>
            <h2>Lập trình hệ thống độ trễ thấp với Rust, WebHID &amp; Backend ASP.NET Core</h2>
            <p className="np-p">
              Mình là <b>Trần Phan Minh Thuận</b>, sinh viên ngành Kỹ thuật phần mềm (Software Engineering) tại{' '}
              <b>Đại học Nguyễn Tất Thành (NTTU)</b>. Mình tập trung xây dựng các sản phẩm chạy thật từ tầng hệ thống đến
              backend: ứng dụng điều khiển máy tính từ xa bằng <b>Rust</b> (DirectX 11/DXGI, WebTransport/QUIC), đóng góp
              mã nguồn mở trên <b>OpenMouse-Project</b> (WebHID/TypeScript), lập trình nhúng <b>ESP32-S3</b> và phát triển
              RESTful API với <b>ASP.NET Core 8 / SQL Server / Redis</b>.
            </p>
            <p className="np-p">
              Nếu bạn muốn xem giao diện tương tác cổ điển, có thể chuyển sang chế độ <b>Win98 2D</b> hoặc{' '}
              <b>3D Desk</b> ở thanh trên cùng.
            </p>
          </div>

          <aside className="np-factbox">
            <h3>Tóm tắt nhanh</h3>
            <ul>
              <li>
                <b>Trường:</b> ĐH Nguyễn Tất Thành (NTTU)
              </li>
              <li>
                <b>Chuyên ngành:</b> Software Engineering
              </li>
              <li>
                <b>Định hướng:</b> Systems · Rust · Backend
              </li>
              <li>
                <b>Ngôn ngữ chính:</b> Rust, C++, C#, Python, TypeScript
              </li>
              <li>
                <b>Open Source:</b> Member @ OpenMouse-Project
              </li>
              <li>
                <b>Chứng chỉ:</b> MOS (Word/Excel/PPT) · Google Cloud
              </li>
            </ul>
            <blockquote
              style={{
                marginTop: '12px',
                paddingTop: '10px',
                borderTop: '1px solid #d6d0c4',
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontStyle: 'italic',
                fontSize: '13.5px',
                color: '#292524',
              }}
            >
              &ldquo;Simplicity is prerequisite for reliability.&rdquo; — Edsger W. Dijkstra
            </blockquote>
          </aside>
        </section>

        <section id="np-projects" className="np-section">
          <h2 className="np-section-title">Dự án &amp; Đóng góp mã nguồn mở</h2>
          <div className="np-articles">
            <article className="np-article lead">
              <div className="np-kicker">DỰ ÁN CHÍNH · RUST / NETWORKING</div>
              <h3>RMD — Ứng dụng điều khiển máy tính từ xa (Remote Desktop)</h3>
              <div className="np-tech-line">
                Rust, DirectX 11 / DXGI, WebTransport / QUIC, Electron, PaddleOCR v4 ·{' '}
                <a href="https://github.com/Thuantran520/RMD-Releases" target="_blank" rel="noopener noreferrer">
                  github.com/Thuantran520/RMD-Releases ↗
                </a>
              </div>
              <p>
                Phần mềm Remote Desktop độ trễ thấp trên Windows 10/11 (Release v1.0.2), tối ưu cho cả làm việc lẫn chơi
                game 3D tốc độ cao.
              </p>
              <ul>
                <li>
                  Thu màn hình qua <b>DirectX 11 / DXGI Desktop Duplication</b> và truyền tải qua{' '}
                  <b>WebTransport / QUIC over UDP</b> (hỗ trợ IPv4/IPv6, Relay P2P).
                </li>
                <li>
                  Đồng bộ khung hình <b>60Hz–240Hz+</b>, TrueColor 4:4:4, Relative Pointer Lock, ký số Authenticode +
                  SHA-256, auto-updater và overlay dịch phụ đề game (PaddleOCR v4, SQLite, LLM API).
                </li>
              </ul>
            </article>

            <article className="np-article">
              <div className="np-kicker">MÃ NGUỒN MỞ · WEBHID</div>
              <h3>OpenMouse-Project</h3>
              <div className="np-tech-line">
                TypeScript, WebHID ·{' '}
                <a href="https://github.com/OpenMouse-Project/openmouse" target="_blank" rel="noopener noreferrer">
                  OpenMouse-Project/openmouse ↗
                </a>
              </div>
              <ul>
                <li>
                  <b>PR #1963 &amp; #2177 (Merged):</b> Đọc giao thức thiết bị và xây dựng giao diện điều khiển, đèn
                  receiver, DPI lighting cho chuột <b>Attack Shark V2 Air</b>.
                </li>
                <li>
                  <b>PR #2253 (Open, 7/7 checks pass):</b> Triển khai hỗ trợ bàn phím cơ <b>Dareu EK75 PRO</b> (keymap
                  editor, lighting preview, macro studio, USB bridge).
                </li>
              </ul>
            </article>

            <article className="np-article">
              <div className="np-kicker">BACKEND · E-COMMERCE</div>
              <h3>DuThuyenVietAPI</h3>
              <div className="np-tech-line">
                C#, ASP.NET Core 8.0, EF Core 8, SQL Server ·{' '}
                <a href="https://github.com/Thuantran520/DuThuyenVietAPI" target="_blank" rel="noopener noreferrer">
                  github.com/Thuantran520/DuThuyenVietAPI ↗
                </a>
              </div>
              <ul>
                <li>
                  Xây dựng RESTful API với <b>ASP.NET Core 8.0</b>, <b>EF Core 8</b>, <b>SQL Server</b>; xác thực{' '}
                  <b>Identity + JWT</b>, phân quyền <b>RBAC 7 vai trò</b> và chống brute-force.
                </li>
                <li>
                  Tích hợp thanh toán <b>VNPAY Sandbox</b> (HMAC-SHA512/IPN/QueryDR), <b>PayPal REST API v2</b> và vé
                  điện tử QR.
                </li>
              </ul>
            </article>

            <article className="np-article">
              <div className="np-kicker">NHÚNG &amp; IOT · ESP32-S3</div>
              <h3>IOT-Smarthome</h3>
              <div className="np-tech-line">
                ESP32-S3, C/C++, SQLite, Telegram Bot ·{' '}
                <a href="https://github.com/Thuantran520/IOT-Smarthome" target="_blank" rel="noopener noreferrer">
                  github.com/Thuantran520/IOT-Smarthome ↗
                </a>
              </div>
              <ul>
                <li>
                  Lập trình firmware trên <b>YD-ESP32-S3-N16R8</b> đọc cảm biến DHT11, LDR 5528, chạy chế độ AUTO/MANUAL
                  và lưu lịch NTP (GMT+7) vào Flash NVS.
                </li>
                <li>Hiển thị Web Dashboard (SQLite) và gửi cảnh báo an ninh qua Telegram Bot.</li>
              </ul>
            </article>

            <article className="np-article">
              <div className="np-kicker">CÁC DỰ ÁN KHÁC</div>
              <h3>Website Đặt Vé · ScholarFlow · Win98 3D</h3>
              <ul>
                <li>
                  <b>Website Đặt Vé Xem Phim</b> (
                  <a
                    href="https://github.com/Thuantran520/website-mua-ve-xem-phim"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub ↗
                  </a>
                  ): Scrum Master / Backend Dev; dùng <b>Redis</b> xử lý đặt ghế đồng thời và tích hợp MoMo/VNPay.
                </li>
                <li>
                  <b>ScholarFlow</b> (
                  <a href="https://github.com/Thuantran520/ScholarFlow" target="_blank" rel="noopener noreferrer">
                    GitHub ↗
                  </a>
                  ): Tiện ích trình duyệt trích xuất metadata PDF và tạo trích dẫn IEEE/APA/BibTeX.
                </li>
                <li>
                  <b>Win98 3D Portfolio</b> (
                  <a href="https://github.com/Thuantran520/win98-portfolio" target="_blank" rel="noopener noreferrer">
                    GitHub ↗
                  </a>
                  ): Website cá nhân mô phỏng máy tính Windows 98 3D bằng React 19 và Three.js.
                </li>
              </ul>
            </article>
          </div>
        </section>

        <section id="np-skills" className="np-section">
          <h2 className="np-section-title">Kỹ năng kỹ thuật</h2>
          <div className="np-skills-grid">
            <div className="np-skill-card">
              <strong>Ngôn ngữ lập trình</strong>
              Rust, C++, C#, Python, TypeScript / JavaScript, SQL
            </div>
            <div className="np-skill-card">
              <strong>Systems &amp; Networking</strong>
              Linux, WebTransport / QUIC, WebHID, DirectX 11 / DXGI
            </div>
            <div className="np-skill-card">
              <strong>Backend &amp; Database</strong>
              ASP.NET Core 8, EF Core 8, Redis, SQL Server, SQLite
            </div>
            <div className="np-skill-card">
              <strong>Công cụ, Nhúng &amp; Ngoại ngữ</strong>
              Git / GitHub Actions, Docker, ESP32-S3, Arduino · Tiếng Anh đọc hiểu tài liệu kỹ thuật tốt (ôn thi IELTS
              5.5–6.0)
            </div>
          </div>
        </section>

        <section id="np-certs" className="np-section">
          <h2 className="np-section-title">Chứng chỉ &amp; Bằng chứng xác thực</h2>
          <ul className="np-certs-list">
            <li>
              <b>Microsoft Office Specialist (MOS):</b>{' '}
              <a href="/certificates/mos-word-2019.pdf" target="_blank" rel="noopener noreferrer">
                Word 2019 Associate (1000/1000 · nBuG-uTbz) ↗
              </a>{' '}
              ·{' '}
              <a href="/certificates/mos-excel-2019.pdf" target="_blank" rel="noopener noreferrer">
                Excel 2019 Associate (981/1000 · wEA2X-48X9) ↗
              </a>{' '}
              ·{' '}
              <a href="/certificates/mos-powerpoint-2016.pdf" target="_blank" rel="noopener noreferrer">
                PowerPoint 2016 (w9wqV-FMpS) ↗
              </a>{' '}
              — Xác thực:{' '}
              <a href="https://verify.certiport.com" target="_blank" rel="noopener noreferrer">
                verify.certiport.com
              </a>
            </li>
            <li>
              <b>Google Cloud:</b> Set Up a Google Cloud Network (12/2026) —{' '}
              <a
                href="https://www.credly.com/badges/89566a21-444f-4046-9dd7-27155cdd8e2a"
                target="_blank"
                rel="noopener noreferrer"
              >
                Xem bằng chứng Credly ↗
              </a>
            </li>
            <li>
              <b>Google Cloud:</b> Implementing Cloud Load Balancing for Compute Engine (11/2025) —{' '}
              <a
                href="https://www.credly.com/badges/f2ac9989-fe4b-4323-9d0b-930d771cb46e"
                target="_blank"
                rel="noopener noreferrer"
              >
                Xem bằng chứng Credly ↗
              </a>
            </li>
            <li>
              <b>freeCodeCamp:</b>{' '}
              <a
                href="https://www.freecodecamp.org/certification/minhthuan/responsive-web-design"
                target="_blank"
                rel="noopener noreferrer"
              >
                Responsive Web Design ↗
              </a>
            </li>
            <li>
              <b>Programming Hub (09/2025):</b>{' '}
              <a href="/certificates/ph-cpp.pdf" target="_blank" rel="noopener noreferrer">
                C++ ↗
              </a>{' '}
              ·{' '}
              <a href="/certificates/ph-python3.pdf" target="_blank" rel="noopener noreferrer">
                Python 3 ↗
              </a>{' '}
              ·{' '}
              <a href="/certificates/ph-ethical-hacking.pdf" target="_blank" rel="noopener noreferrer">
                Ethical Hacking ↗
              </a>{' '}
              ·{' '}
              <a href="/certificates/ph-it-basics.pdf" target="_blank" rel="noopener noreferrer">
                IT Basics ↗
              </a>{' '}
              ·{' '}
              <a href="/certificates/ph-chatgpt.pdf" target="_blank" rel="noopener noreferrer">
                ChatGPT ↗
              </a>
            </li>
          </ul>
        </section>

        <footer className="np-footer">
          <span>Trần Phan Minh Thuận · takathuan.id.vn</span>
          <span>
            <a href="https://github.com/Thuantran520" target="_blank" rel="noopener noreferrer">
              github.com/Thuantran520
            </a>
          </span>
        </footer>
      </main>
    </div>
  );
}

import { useState, useRef, useEffect } from 'react';

export default function Terminal({ closeApp, onOpenApp }) {
  const nextIdRef = useRef(10);
  const inputRef = useRef(null);
  const scrollContainerRef = useRef(null);

  const [history, setHistory] = useState([
    { id: 0, text: 'Microsoft(R) Windows DOS' },
    { id: 1, text: '(C)Copyright Microsoft Corp 1981-1998.' },
    { id: 2, text: 'Gõ "help" để xem danh sách lệnh (hỗ trợ phím ↑ / ↓).' },
  ]);

  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState([]);
  const [cmdIndex, setCmdIndex] = useState(-1);

  // Scroll ONLY the terminal container directly (never use scrollIntoView inside 3D CSS <Html>)
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [history]);

  const makeLine = (text) => ({ id: nextIdRef.current++, text });

  const handleKeyDown = async (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = cmdIndex === -1 ? cmdHistory.length - 1 : Math.max(0, cmdIndex - 1);
      setCmdIndex(nextIdx);
      setInput(cmdHistory[nextIdx]);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cmdIndex === -1) return;
      if (cmdIndex >= cmdHistory.length - 1) {
        setCmdIndex(-1);
        setInput('');
      } else {
        const nextIdx = cmdIndex + 1;
        setCmdIndex(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
      return;
    }

    if (e.key !== 'Enter') return;

    const raw = input.trim();
    const cmd = raw.toLowerCase();

    if (raw) {
      setCmdHistory((prev) => [...prev, raw]);
    }
    setCmdIndex(-1);

    if (cmd === 'clear' || cmd === 'cls') {
      setHistory([]);
      setInput('');
      return;
    }

    if (cmd === 'exit') {
      closeApp();
      return;
    }

    const lines = [makeLine(`C:\\Windows\\System32> ${input}`)];

    if (cmd === 'help') {
      [
        'Các lệnh hỗ trợ:',
        ' > whoami        - Thông tin cá nhân',
        ' > neofetch      - Thông số hệ thống & hồ sơ',
        ' > skills        - Kỹ năng & công nghệ',
        ' > projects      - Tải danh sách repo từ GitHub',
        ' > open <app>    - Mở app (browser | projects | minesweeper | wordle | snake | chess)',
        ' > credits       - Ghi công các tác giả mô hình 3D',
        ' > clear / cls   - Xóa màn hình',
        ' > exit          - Đóng Terminal',
      ].forEach((t) => lines.push(makeLine(t)));
    } else if (cmd === 'whoami') {
      lines.push(
        makeLine(
          'Trần Phan Minh Thuận - Software Engineering Student. Đam mê build project thực chiến, không thích lý thuyết suông.'
        )
      );
    } else if (cmd === 'neofetch') {
      [
        '  ____  __  __ _____   thuan@win98-portfolio',
        ' |  _ \\|  \\/  |_   _|  ---------------------',
        ' | |_) | |\\/| | | |    OS: Windows 98 SE (3D Web)',
        ' |  __/| |  | | | |    Role: Software Engineering',
        ' |_|   |_|  |_| |_|    Stack: C++, Python, JS, Rust, React, Flutter',
        '                       GitHub: github.com/Thuantran520',
      ].forEach((t) => lines.push(makeLine(t)));
    } else if (cmd === 'skills') {
      [
        '> Ngôn ngữ: C++, Python, JavaScript, Rust',
        '> Công nghệ: Flutter, React, Three.js',
        '> Chuyên môn: DSA, CLI tools, Automation, System Admin',
      ].forEach((t) => lines.push(makeLine(t)));
    } else if (cmd === 'credits') {
      [
        '=== 3D ASSETS CREDITS ===',
        'Cảm ơn các tác giả đã chia sẻ mô hình 3D:',
        ' * Ren Viro Store',
        ' * Matthew Grant Johnson',
        ' * Arrangemonk',
        ' * Voidy Entertainment',
        ' * dark_igorek',
        ' * Visthétique',
      ].forEach((t) => lines.push(makeLine(t)));
    } else if (cmd.startsWith('open ')) {
      const target = cmd.slice(5).trim();
      const map = { browser: 'browser', ie: 'browser', projects: 'projects', certificates: 'certificates', certs: 'certificates', cert: 'certificates', contact: 'contact', mail: 'contact', minesweeper: 'minesweeper', mine: 'minesweeper', wordle: 'wordle', snake: 'snake', chess: 'chess' };
      if (map[target] && onOpenApp) {
        onOpenApp(map[target]);
        lines.push(makeLine(`Đang mở ${target}...`));
      } else {
        lines.push(makeLine(`Không tìm thấy app '${target}'. Thử: open browser | open projects | open certs | open contact | open minesweeper | open wordle | open snake | open chess`));
      }
    } else if (cmd === 'projects') {
      try {
        const res = await fetch('https://api.github.com/users/Thuantran520/repos?per_page=100&sort=updated');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const repos = await res.json();
        if (Array.isArray(repos) && repos.length > 0) {
          repos.forEach((r, i) => {
            const nameLine = `${i + 1}. ${r.name}${r.description ? ` - ${r.description}` : ''}`;
            lines.push(makeLine(nameLine));
            lines.push(makeLine(`   ${r.html_url}`));
          });
        } else {
          lines.push(makeLine('Không tìm thấy project nào.'));
        }
      } catch {
        lines.push(makeLine('Không thể tải dự án từ GitHub.'));
      }
    } else if (cmd !== '') {
      lines.push(makeLine(`'${cmd}' is not recognized as an internal or external command.`));
    }

    setHistory((prev) => [...prev, ...lines]);
    setInput('');
  };

  return (
    <div
      ref={scrollContainerRef}
      style={{
        padding: '6px 8px',
        height: '100%',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: '"Courier New", Consolas, monospace',
        lineHeight: 1.45,
      }}
      onClick={() => inputRef.current?.focus({ preventScroll: true })}
    >
      {history.map((line) => (
        <div key={line.id} style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {line.text}
        </div>
      ))}

      <div style={{ display: 'flex', alignItems: 'center' }}>
        <span>C:\Windows\System32&gt;&nbsp;</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          spellCheck="false"
          style={{
            flexGrow: 1,
            background: 'transparent',
            border: 'none',
            color: '#0f0',
            outline: 'none',
            fontFamily: 'inherit',
            fontSize: 'inherit',
            boxShadow: 'none',
            padding: 0,
            margin: 0,
          }}
        />
      </div>
    </div>
  );
}

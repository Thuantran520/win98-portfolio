import { useState, useRef, useEffect } from 'react';

const DOS_THEMES = {
  '0a': { bg: '#000000', fg: '#00ff00', name: 'Matrix Green' },
  '0f': { bg: '#000000', fg: '#f4f4f5', name: 'Classic White' },
  '0e': { bg: '#000000', fg: '#fbbf24', name: 'Amber CRT' },
  '0b': { bg: '#000000', fg: '#38bdf8', name: 'DOS Cyan' },
  '1f': { bg: '#000080', fg: '#ffffff', name: 'Norton Blue' },
  '0c': { bg: '#000000', fg: '#f87171', name: 'Red Alert' },
};

const VIRTUAL_FS = {
  'C:\\USERS\\THUAN': {
    dirs: ['PROJECTS', 'GAMES', 'SYSTEM32'],
    files: {
      'ABOUT.TXT': [
        '=== HO SO CA NHAN ===',
        'Ho ten      : Tran Phan Minh Thuan',
        'Truong      : DH Nguyen Tat Thanh (Nam 3 - Software Engineering)',
        'Dinh huong  : Backend, Automation & AI Applications',
        'So thich    : Choi game, code side-project, cau ca cuoi tuan',
        'GitHub      : https://github.com/Thuantran520',
      ],
      'SKILLS.TXT': [
        '=== KY NANG & CONG NGHE ===',
        '[Languages]  C++ (DSA), Python, JavaScript, Rust, C#, Dart',
        '[Frameworks] React 19, Three.js / R3F, Flutter, Vite',
        '[Systems]    CLI Tools, Automation, Networking, Linux/Win Admin',
      ],
      'RESUME.TXT': [
        '=== TOM TAT DU AN TIEU BIEU ===',
        '1. RMD (Rust / WebTransport)    - Remote Desktop do tre thap (Windows 10/11)',
        '2. OpenMouse-Project (WebHID)   - Dong gop ma nguon mo (PR #1963, #2177, #2253)',
        '3. DuThuyenVietAPI (C# / SQL)   - Web API dat du thuyen ASP.NET Core 8.0',
        '4. IOT-Smarthome (ESP32-S3)     - Nha thong minh + Web Dashboard + Telegram',
        '5. Win98 3D Portfolio (React)   - Ban lam viec 3D + HDH Win98',
      ],
      'README.TXT': [
        'Chao mung ban den voi Windows 98 MS-DOS Prompt!',
        'Meo: Nhan phim TAB de tu dong goi y lenh / ten file.',
        'Thu go: "neofetch", "tree", "color 0e", "ping github.com", "open space".',
      ],
    },
  },
  'C:\\USERS\\THUAN\\PROJECTS': {
    dirs: [],
    files: {
      'RMD.TXT': ['RMD (Rust): Remote Desktop su dung DXGI Desktop Duplication & WebTransport/QUIC.'],
      'OPENMOUSE.TXT': ['OpenMouse-Project (TypeScript/WebHID): Ho tro Attack Shark V2 Air & Dareu EK75 PRO.'],
      'WIN98_3D.TXT': ['Win98 3D Portfolio: React 19 + Three.js + 98.css + WebAudio SFX.'],
      'IOT_SMARTHOME.TXT': ['IOT-Smarthome (ESP32-S3): Cam bien DHT11/LDR, NTP GMT+7, SQLite & Telegram Bot.'],
    },
  },
  'C:\\USERS\\THUAN\\GAMES': {
    dirs: [],
    files: {
      'MINESWEEPER.EXE': ['Go "open minesweeper" de mo game Go Min.'],
      'WORDLE.EXE': ['Go "open wordle" de mo game Doan Chu Wordle 98.'],
      'SNAKE.EXE': ['Go "open snake" de mo game Ran San Moi Nokia co dien.'],
      'SPACE.EXE': ['Go "open space" de mo game Ban May Bay Pixel trang den.'],
      'CHESS.EXE': ['Go "open chess" de mo game Co Vua (Dau May / 2 Nguoi).'],
    },
  },
  'C:\\USERS\\THUAN\\SYSTEM32': {
    dirs: [],
    files: {
      'KERNEL32.DLL': ['[BINARY] Microsoft Windows 98 SE Core Kernel (3D Web Edition).'],
      'CONFIG.SYS': ['DEVICE=C:\\WINDOWS\\HIMEM.SYS', 'DOS=HIGH,UMB', 'FILES=60'],
    },
  },
};

const APP_MAP = {
  browser: 'browser',
  ie: 'browser',
  projects: 'projects',
  certificates: 'certificates',
  certs: 'certificates',
  cert: 'certificates',
  contact: 'contact',
  mail: 'contact',
  minesweeper: 'minesweeper',
  mine: 'minesweeper',
  wordle: 'wordle',
  snake: 'snake',
  space: 'spaceshooter',
  spaceshooter: 'spaceshooter',
  chess: 'chess',
};

const ALL_COMMANDS = [
  'help', 'whoami', 'neofetch', 'skills', 'projects', 'open', 'dir', 'ls',
  'cd', 'type', 'cat', 'tree', 'ver', 'date', 'time', 'color', 'echo',
  'ping', 'calc', 'matrix', 'fortune', 'history', 'credits', 'clear', 'cls', 'exit',
];

const QUOTES = [
  '"Talk is cheap. Show me the code." — Linus Torvalds',
  '"First, solve the problem. Then, write the code." — John Johnson',
  '"Simplicity is prerequisite for reliability." — Edsger W. Dijkstra',
  '"640K ought to be enough for anybody." — Classic 1981 Computing Lore',
  '"Code de giai quyet viec that — tu dong hoa moi thu co the." — Minh Thuan',
];

function safeEvalMath(expr) {
  const cleaned = expr.replace(/\^/g, '**').trim();
  if (!cleaned || !/^[0-9+\-*/().%\s*]+$/.test(cleaned)) {
    return null;
  }
  try {
    const val = Function(`"use strict"; return (${cleaned});`)();
    if (typeof val !== 'number' || !Number.isFinite(val)) return null;
    return val;
  } catch {
    return null;
  }
}

export default function Terminal({ closeApp, onOpenApp }) {
  const nextIdRef = useRef(10);
  const inputRef = useRef(null);
  const scrollContainerRef = useRef(null);

  const [cwd, setCwd] = useState('C:\\USERS\\THUAN');
  const [themeCode, setThemeCode] = useState('0a');
  const [history, setHistory] = useState([
    { id: 0, text: 'Microsoft(R) Windows 98 MS-DOS Prompt [Version 4.10.2222]' },
    { id: 1, text: '(C)Copyright Microsoft Corp 1981-1998. Custom Shell by Minh Thuan.' },
    { id: 2, text: 'Go "help" de xem lenh | Phim TAB de goi y | Phim ↑/↓ xem lich su.' },
  ]);

  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState([]);
  const [cmdIndex, setCmdIndex] = useState(-1);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [history]);

  const makeLine = (text) => ({ id: nextIdRef.current++, text });
  const theme = DOS_THEMES[themeCode] || DOS_THEMES['0a'];

  const handleTabComplete = () => {
    const trimmed = input.trimStart();
    if (!trimmed) return;
    const parts = trimmed.split(/\s+/);

    if (parts.length === 1) {
      const match = ALL_COMMANDS.find((c) => c.startsWith(parts[0].toLowerCase()));
      if (match) setInput(match + ' ');
      return;
    }

    const head = parts[0].toLowerCase();
    const arg = parts[1].toLowerCase();

    if (head === 'open') {
      const match = Object.keys(APP_MAP).find((k) => k.startsWith(arg));
      if (match) setInput(`open ${match}`);
    } else if (head === 'cd') {
      const node = VIRTUAL_FS[cwd];
      const match = node?.dirs.find((d) => d.toLowerCase().startsWith(arg));
      if (match) setInput(`cd ${match}`);
    } else if (head === 'type' || head === 'cat') {
      const node = VIRTUAL_FS[cwd];
      const match = Object.keys(node?.files || {}).find((f) => f.toLowerCase().startsWith(arg));
      if (match) setInput(`${head} ${match}`);
    }
  };

  const handleKeyDown = async (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      handleTabComplete();
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setHistory([]);
      return;
    }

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
    const parts = raw.split(/\s+/);
    const cmd = (parts[0] || '').toLowerCase();
    const argStr = raw.slice(cmd.length).trim();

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

    const lines = [makeLine(`${cwd}> ${input}`)];

    if (cmd === 'help') {
      [
        '=== DANH SACH LENH MS-DOS (HO TRO PHIM TAB) ===',
        ' [Ho So & Portfolio]',
        '  whoami          - Thong tin ca nhan',
        '  neofetch        - Thong so he thong & profile',
        '  skills          - Ky nang & cong nghe',
        '  projects        - Tai danh sach repo truc tiep tu GitHub',
        '  open <app>      - Mo app (browser|projects|certs|contact|minesweeper|wordle|snake|space|chess)',
        ' [Thu Muc & Tap Tin Ao]',
        '  dir / ls        - Liet ke thu muc & file hien tai',
        '  cd <dir>        - Di chuyen thu muc (vd: cd games, cd .., cd \\)',
        '  type <file>     - Doc noi dung file (vd: type about.txt)',
        '  tree            - Hien thi cay thu muc',
        ' [He Thong & Tien Ich]',
        '  color <code>    - Doi mau chu (0a|0f|0e|0b|1f|0c)',
        '  ping <host>     - Mo phong ping mang (vd: ping github.com)',
        '  calc <expr>     - May tinh nhanh (vd: calc 2^10 + 1998)',
        '  ver / date / time - Phien ban HDH, ngay & gio hien tai',
        '  echo <text>     - In chu ra man hinh',
        '  matrix / fortune - Hieu ung Matrix & cau noi hay',
        '  history / credits / cls / exit',
      ].forEach((t) => lines.push(makeLine(t)));
    } else if (cmd === 'whoami') {
      lines.push(
        makeLine(
          'Tran Phan Minh Thuan - Software Engineering Student (NTTU). Dam me Backend, Automation & AI.'
        )
      );
    } else if (cmd === 'neofetch') {
      [
        '  ____  __  __ _____   thuan@win98-portfolio',
        ' |  _ \\|  \\/  |_   _|  ---------------------',
        ' | |_) | |\\/| | | |    OS: Windows 98 SE (3D Web)',
        ' |  __/| |  | | | |    Shell: MS-DOS Prompt v4.10',
        ' |_|   |_|  |_| |_|    Role: Software Engineering',
        '                       Stack: C++, Python, JS, Rust, C#, React, Flutter',
        '                       Theme: ' + theme.name + ' (' + themeCode + ')',
        '                       GitHub: github.com/Thuantran520',
      ].forEach((t) => lines.push(makeLine(t)));
    } else if (cmd === 'skills') {
      [
        '> Ngon ngu : C++, Python, JavaScript, Rust, C#, Dart',
        '> Cong nghe: React 19, Three.js / R3F, Flutter, Vite',
        '> Dinh huong: Backend, Automation, AI, DSA, CLI Tools',
      ].forEach((t) => lines.push(makeLine(t)));
    } else if (cmd === 'ver') {
      lines.push(makeLine('Microsoft Windows 98 SE [Version 4.10.2222 A - 3D Web Edition]'));
    } else if (cmd === 'date') {
      lines.push(makeLine(`Current date is: ${new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit' })}`));
    } else if (cmd === 'time') {
      lines.push(makeLine(`Current time is: ${new Date().toLocaleTimeString('vi-VN', { hour12: false })}`));
    } else if (cmd === 'echo') {
      lines.push(makeLine(argStr || 'ECHO is on.'));
    } else if (cmd === 'dir' || cmd === 'ls') {
      const node = VIRTUAL_FS[cwd];
      lines.push(makeLine(` Volume in drive C is WIN98_THUAN`));
      lines.push(makeLine(` Directory of ${cwd}`));
      lines.push(makeLine(''));
      node.dirs.forEach((d) => {
        lines.push(makeLine(`06/12/2026  11:00 PM    <DIR>          ${d}`));
      });
      const fileEntries = Object.entries(node.files);
      fileEntries.forEach(([name, content]) => {
        const size = String(content.join('\n').length * 8).padStart(12, ' ');
        lines.push(makeLine(`06/12/2026  11:00 PM  ${size} ${name}`));
      });
      lines.push(makeLine(`               ${fileEntries.length} File(s)   ${node.dirs.length} Dir(s)`));
    } else if (cmd === 'cd') {
      if (!argStr || argStr === '.') {
        lines.push(makeLine(cwd));
      } else if (argStr === '\\' || argStr === '/' || argStr === '~') {
        setCwd('C:\\USERS\\THUAN');
      } else if (argStr === '..') {
        if (cwd !== 'C:\\USERS\\THUAN') {
          setCwd('C:\\USERS\\THUAN');
        }
      } else {
        const upper = argStr.toUpperCase();
        const target = `${cwd}\\${upper}`;
        if (VIRTUAL_FS[target]) {
          setCwd(target);
        } else {
          lines.push(makeLine(`The system cannot find the path specified: ${argStr}`));
        }
      }
    } else if (cmd === 'type' || cmd === 'cat') {
      if (!argStr) {
        lines.push(makeLine('Cu phap: type <ten_file> (vd: type about.txt)'));
      } else {
        const node = VIRTUAL_FS[cwd];
        const key = Object.keys(node.files).find((f) => f.toLowerCase() === argStr.toLowerCase());
        if (key) {
          node.files[key].forEach((t) => lines.push(makeLine(t)));
        } else {
          lines.push(makeLine(`File not found - ${argStr}`));
        }
      }
    } else if (cmd === 'tree') {
      [
        'C:\\USERS\\THUAN',
        '├── ABOUT.TXT',
        '├── SKILLS.TXT',
        '├── RESUME.TXT',
        '├── README.TXT',
        '├── PROJECTS\\',
        '│   ├── PC_SHIELD.TXT',
        '│   ├── WIN98_3D.TXT',
        '│   └── SYNC_TOOL.TXT',
        '├── GAMES\\',
        '│   ├── MINESWEEPER.EXE',
        '│   ├── WORDLE.EXE',
        '│   ├── SNAKE.EXE',
        '│   ├── SPACE.EXE',
        '│   └── CHESS.EXE',
        '└── SYSTEM32\\',
        '    ├── KERNEL32.DLL',
        '    └── CONFIG.SYS',
      ].forEach((t) => lines.push(makeLine(t)));
    } else if (cmd === 'color') {
      const code = argStr.toLowerCase();
      if (!code) {
        setThemeCode('0a');
        lines.push(makeLine('Da dat lai mau mac dinh: 0a (Matrix Green).'));
      } else if (DOS_THEMES[code]) {
        setThemeCode(code);
        lines.push(makeLine(`Da chuyen mau man hinh sang ${code} (${DOS_THEMES[code].name}).`));
      } else {
        lines.push(makeLine('Ma mau hop le: 0a (Xanh la), 0f (Trang), 0e (Vang CRT), 0b (Xanh duong nhat), 1f (Xanh Norton), 0c (Do).'));
      }
    } else if (cmd === 'ping') {
      const host = argStr || 'takathuan.id.vn';
      const ip = host.includes('github') ? '140.82.121.4' : host.includes('google') ? '142.250.190.78' : '103.98.19.98';
      const times = [11, 14, 12, 13];
      lines.push(makeLine(`Pinging ${host} [${ip}] with 32 bytes of data:`));
      times.forEach((ms) => {
        lines.push(makeLine(`Reply from ${ip}: bytes=32 time=${ms}ms TTL=56`));
      });
      lines.push(makeLine(`Ping statistics for ${ip}: Sent = 4, Received = 4, Lost = 0 (0% loss)`));
    } else if (cmd === 'calc') {
      const val = safeEvalMath(argStr);
      if (val === null) {
        lines.push(makeLine('Cu phap khong hop le. Vi du: calc (1998 + 28) * 2 hoac calc 2^10'));
      } else {
        lines.push(makeLine(`${argStr} = ${val}`));
      }
    } else if (cmd === 'matrix') {
      const glyphs = '01ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ';
      lines.push(makeLine('>>> ENTERING THE MATRIX (1999) <<<'));
      for (let r = 0; r < 6; r++) {
        let row = ' ';
        for (let c = 0; c < 46; c++) {
          row += Math.random() > 0.35 ? glyphs[Math.floor(Math.random() * glyphs.length)] : ' ';
        }
        lines.push(makeLine(row));
      }
      lines.push(makeLine('Wake up, Neo... Follow the white rabbit.'));
    } else if (cmd === 'fortune' || cmd === 'quote') {
      lines.push(makeLine(QUOTES[Math.floor(Math.random() * QUOTES.length)]));
    } else if (cmd === 'history') {
      if (cmdHistory.length === 0) {
        lines.push(makeLine('Chua co lich su lenh nao.'));
      } else {
        cmdHistory.forEach((c, idx) => lines.push(makeLine(` ${String(idx + 1).padStart(2, ' ')}  ${c}`)));
      }
    } else if (cmd === 'credits') {
      [
        '=== 3D ASSETS CREDITS ===',
        'Cam on cac tac gia da chia se mo hinh 3D:',
        ' * Ren Viro Store',
        ' * Matthew Grant Johnson',
        ' * Arrangemonk',
        ' * Voidy Entertainment',
        ' * dark_igorek',
        ' * Visthetique',
      ].forEach((t) => lines.push(makeLine(t)));
    } else if (cmd === 'open') {
      const target = argStr.toLowerCase();
      if (APP_MAP[target] && onOpenApp) {
        onOpenApp(APP_MAP[target]);
        lines.push(makeLine(`Dang mo ${target}...`));
      } else {
        lines.push(
          makeLine(
            `Khong tim thay app '${target}'. Thu: open browser | open projects | open certs | open contact | open minesweeper | open wordle | open snake | open space | open chess`
          )
        );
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
          lines.push(makeLine('Khong tim thay project nao.'));
        }
      } catch {
        lines.push(makeLine('Khong the tai du an tu GitHub.'));
      }
    } else if (cmd !== '') {
      lines.push(makeLine(`'${cmd}' is not recognized as an internal or external command. Go "help" de xem danh sach lenh.`));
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
        backgroundColor: theme.bg,
        color: theme.fg,
      }}
      onClick={() => inputRef.current?.focus({ preventScroll: true })}
    >
      {history.map((line) => (
        <div key={line.id} style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {line.text}
        </div>
      ))}

      <div style={{ display: 'flex', alignItems: 'center' }}>
        <span style={{ flexShrink: 0 }}>{cwd}&gt;&nbsp;</span>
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
            minWidth: 0,
            background: 'transparent',
            border: 'none',
            color: theme.fg,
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

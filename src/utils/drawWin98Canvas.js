// Draws an authentic Windows 98 Desktop onto a 2D canvas for the 3D curved CRT mesh texture

export function drawWin98Screen(ctx, width, height, { powerOn, blinkOn, clockText }) {
  ctx.clearRect(0, 0, width, height);

  if (!powerOn) {
    // Powered-off curved CRT dark glass
    const grad = ctx.createRadialGradient(
      width * 0.45,
      height * 0.4,
      20,
      width * 0.5,
      height * 0.5,
      width * 0.65
    );
    grad.addColorStop(0, '#1e2528');
    grad.addColorStop(0.65, '#0c1012');
    grad.addColorStop(1, '#040607');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NO SIGNAL', width / 2, height / 2 - 12);

    ctx.fillStyle = '#4ade80';
    ctx.font = '20px "Courier New", monospace';
    ctx.fillText('Click PC Tower or [Power On] to boot', width / 2, height / 2 + 28);
    ctx.textAlign = 'left';
    return;
  }

  // 1. Classic Win98 Teal Desktop background
  ctx.fillStyle = '#008080';
  ctx.fillRect(0, 0, width, height);

  // 2. Desktop Icons (Left column)
  const icons = [
    { label: 'Terminal.exe', color: '#111827', accent: '#22c55e', symbol: 'C:\\>' },
    { label: 'My Projects', color: '#facc15', accent: '#ca8a04', symbol: 'DIR' },
    { label: 'Internet', color: '#38bdf8', accent: '#0284c7', symbol: 'e' },
    { label: 'Flappy Bird', color: '#fb923c', accent: '#ea580c', symbol: 'PLAY' },
  ];

  icons.forEach((ic, idx) => {
    const x = 42;
    const y = 44 + idx * 102;

    // Icon box
    ctx.fillStyle = ic.color;
    ctx.fillRect(x + 14, y, 44, 40);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 14, y, 44, 40);
    ctx.fillStyle = ic.accent;
    ctx.fillRect(x + 18, y + 4, 36, 10);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(ic.symbol, x + 36, y + 30);

    // Label with crisp Win98 shadow
    ctx.font = '14px Tahoma, sans-serif';
    ctx.fillStyle = '#000000';
    ctx.fillText(ic.label, x + 37, y + 59);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(ic.label, x + 36, y + 58);
  });
  ctx.textAlign = 'left';

  // 3. Open Terminal.exe Window (center)
  const wx = 195;
  const wy = 95;
  const ww = 660;
  const wh = 470;

  // Outer Win98 bevel frame
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh);
  ctx.lineTo(wx, wy);
  ctx.lineTo(wx + ww, wy);
  ctx.stroke();
  ctx.strokeStyle = '#404040';
  ctx.beginPath();
  ctx.moveTo(wx + ww, wy);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.lineTo(wx, wy + wh);
  ctx.stroke();

  // Blue gradient title bar
  const tbGrad = ctx.createLinearGradient(wx + 4, wy + 4, wx + ww - 4, wy + 4);
  tbGrad.addColorStop(0, '#000080');
  tbGrad.addColorStop(1, '#1084d0');
  ctx.fillStyle = tbGrad;
  ctx.fillRect(wx + 5, wy + 5, ww - 10, 32);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px Tahoma, sans-serif';
  ctx.fillText('Terminal.exe', wx + 16, wy + 26);

  // Title bar controls (_, [], X)
  ['_', '□', '×'].forEach((sym, i) => {
    const bx = wx + ww - 84 + i * 25;
    const by = wy + 10;
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(bx, by, 21, 21);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, 21, 21);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(sym, bx + 6, by + 15);
  });

  // Black DOS body
  ctx.fillStyle = '#000000';
  ctx.fillRect(wx + 8, wy + 42, ww - 16, wh - 50);

  // Green DOS text
  ctx.fillStyle = '#22ff22';
  ctx.font = '18px "Courier New", monospace';
  const lines = [
    'Microsoft(R) Windows DOS',
    '(C)Copyright Microsoft Corp 1981-1998.',
    '',
    'C:\\Windows\\System32> whoami',
    'Tran Phan Minh Thuan - Software Engineering',
    '',
    'C:\\Windows\\System32> status',
    '> 3D Win98 Portfolio Ready!',
    '> Click CRT screen to zoom in & interact.',
    '',
    `C:\\Windows\\System32> ${blinkOn ? '_' : ''}`,
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, wx + 22, wy + 76 + i * 32);
  });

  // 4. Classic Win98 Taskbar at bottom
  const th = 46;
  const ty = height - th;
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(0, ty, width, th);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, ty, width, 3);

  // Start button
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(8, ty + 8, 92, 30);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(8, ty + 8, 92, 30);
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 16px Tahoma, sans-serif';
  ctx.fillText('Start', 38, ty + 28);
  // Tiny 4-color Windows flag
  ctx.fillStyle = '#ef4444'; ctx.fillRect(16, ty + 15, 7, 7);
  ctx.fillStyle = '#22c55e'; ctx.fillRect(24, ty + 15, 7, 7);
  ctx.fillStyle = '#3b82f6'; ctx.fillRect(16, ty + 23, 7, 7);
  ctx.fillStyle = '#facc15'; ctx.fillRect(24, ty + 23, 7, 7);

  // Active taskbar tab
  ctx.fillStyle = '#dfdfdf';
  ctx.fillRect(114, ty + 8, 170, 30);
  ctx.strokeStyle = '#808080';
  ctx.strokeRect(114, ty + 8, 170, 30);
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 14px Tahoma, sans-serif';
  ctx.fillText('Terminal.exe', 128, ty + 28);

  // Clock tray
  ctx.strokeStyle = '#808080';
  ctx.strokeRect(width - 102, ty + 8, 92, 30);
  ctx.fillStyle = '#000000';
  ctx.font = '15px Tahoma, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(clockText, width - 56, ty + 28);
  ctx.textAlign = 'left';

  // 5. Subtle CRT scanlines + curved edge vignette baked onto glass texture
  ctx.fillStyle = 'rgba(0, 0, 0, 0.10)';
  for (let y = 0; y < height; y += 4) {
    ctx.fillRect(0, y, width, 1);
  }
  const vig = ctx.createRadialGradient(
    width / 2,
    height / 2,
    width * 0.32,
    width / 2,
    height / 2,
    width * 0.68
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
}

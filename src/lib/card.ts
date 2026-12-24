/** Draws a shareable GREYFILES card on a canvas and downloads it as PNG. */
export function downloadCard(opts: {
  heading: string;
  title: string;
  lines: string[];
  filename: string;
  accent?: string;
}) {
  const accent = opts.accent ?? "#f59e0b";
  const canvas = document.createElement("canvas");
  // 1080x1080 works natively on Instagram, WhatsApp status and X
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#09090b";
  ctx.fillRect(0, 0, 1080, 1080);

  // faint grid like archive paper
  ctx.strokeStyle = "rgba(255,255,255,0.03)";
  for (let i = 0; i < 1080; i += 36) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1080);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1080, i);
    ctx.stroke();
  }

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, 984, 984);

  ctx.fillStyle = accent;
  ctx.font = "600 26px monospace";
  ctx.fillText(opts.heading, 96, 140);

  ctx.fillStyle = "#f4f4f5";
  ctx.font = "64px Georgia, serif";
  wrap(ctx, opts.title, 96, 300, 880, 76);

  ctx.fillStyle = "#a1a1aa";
  ctx.font = "28px monospace";
  opts.lines.forEach((line, i) => ctx.fillText(line, 96, 560 + i * 52));

  // stamp
  ctx.save();
  ctx.translate(820, 880);
  ctx.rotate(-0.18);
  ctx.strokeStyle = "#b91c1c";
  ctx.lineWidth = 5;
  ctx.strokeRect(-150, -48, 300, 96);
  ctx.fillStyle = "#b91c1c";
  ctx.font = "700 34px monospace";
  ctx.textAlign = "center";
  ctx.fillText("GREYFILES", 0, 12);
  ctx.restore();

  ctx.fillStyle = "#71717a";
  ctx.font = "24px monospace";
  ctx.fillText("Can you do better? Take the call.", 96, 980);

  const link = document.createElement("a");
  link.download = opts.filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(" ");
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y);
}

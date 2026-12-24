/**
 * Generates a valid single-page PDF 1.4 Blob in pure TypeScript (no external dependencies)
 * so downloading an archive file produces an authentic openable PDF document.
 */
function escapePdfText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[^\x20-\x7E]/g, " ");
}

function wrapLines(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function downloadArchivePdf(opts: {
  filename: string;
  reportId: string;
  classification: string;
  mission: string;
  objectLine: string;
  paragraphs: string[];
  stampText: string;
  accessLevel: string;
}) {
  const commands: string[] = [];

  // Light archival paper background
  commands.push("0.91 0.89 0.85 rg 0 0 612 792 re f");
  // Header metadata
  commands.push("0.12 0.12 0.12 rg");
  commands.push(`BT /F1 9 Tf 64 736 Td (${escapePdfText(`REPORT: ${opts.reportId}`)}) Tj ET`);
  commands.push(`BT /F1 9 Tf 410 736 Td (${escapePdfText(`ACCESS: ${opts.accessLevel.toUpperCase()}`)}) Tj ET`);

  // Classification title + divider rules
  commands.push("0.2 0.2 0.2 RG 1 w 64 714 m 548 714 l S");
  commands.push(`BT /F2 16 Tf 220 692 Td (${escapePdfText(opts.classification.toUpperCase())}) Tj ET`);
  commands.push("64 680 m 548 680 l S");

  // Mission / Object
  commands.push(`BT /F1 10 Tf 64 654 Td (${escapePdfText(`Mission: ${opts.mission}`)}) Tj ET`);
  commands.push(`BT /F1 10 Tf 64 636 Td (${escapePdfText(`Object: ${opts.objectLine}`)}) Tj ET`);

  // Body paragraphs
  let y = 598;
  for (const para of opts.paragraphs) {
    const wrapped = wrapLines(para, 76);
    for (const line of wrapped) {
      if (y < 96) break;
      commands.push(`BT /F1 10 Tf 64 ${y} Td (${escapePdfText(line)}) Tj ET`);
      y -= 15;
    }
    y -= 10;
  }

  // Footer
  commands.push("0.35 0.35 0.35 rg");
  commands.push(`BT /F1 9 Tf 64 72 Td (${escapePdfText("Authorized: INTELLIGENCE ARCHIVE // GREYFILES")}) Tj ET`);

  // Red stamp box
  commands.push("0.62 0.14 0.14 RG 2.5 w 190 290 230 56 re S");
  commands.push("0.62 0.14 0.14 rg");
  commands.push(`BT /F2 22 Tf 214 310 Td (${escapePdfText(opts.stampText.toUpperCase())}) Tj ET`);

  const streamContent = commands.join("\n");
  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n",
    "6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = opts.filename.endsWith(".pdf") ? opts.filename : `${opts.filename}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

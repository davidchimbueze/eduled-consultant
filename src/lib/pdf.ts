/**
 * Minimal, dependency-free PDF 1.4 generator for institutional briefings.
 */

interface PdfSection {
  heading: string;
  lines: readonly string[];
}

function escapePdfText(input: string): string {
  return input
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[^\x20-\x7E]/g, "-");
}

function wrapLine(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const wrapped: string[] = [];
  let current = "";

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      wrapped.push(current);
      current = word;
    }
  }
  if (current) wrapped.push(current);
  return wrapped;
}

export function generatePdfBuffer(
  title: string,
  subtitle: string,
  sections: readonly PdfSection[],
  footerNote: string
): Uint8Array {
  const ops: string[] = [];
  let y = 755;

  const drawText = (
    text: string,
    x: number,
    size: number,
    font: "F1" | "F2" = "F1",
    color = "0.06 0.09 0.16"
  ) => {
    ops.push(`BT`);
    ops.push(`/${font} ${size} Tf`);
    ops.push(`${color} rg`);
    ops.push(`1 0 0 1 ${x} ${y} Tm`);
    ops.push(`(${escapePdfText(text)}) Tj`);
    ops.push(`ET`);
  };

  // Brand header
  drawText("EDULED CONSULTANT", 56, 10, "F2", "0.57 0.25 0.05");
  y -= 24;
  for (const line of wrapLine(title, 54)) {
    drawText(line, 56, 18, "F2");
    y -= 22;
  }
  y -= 4;
  for (const line of wrapLine(subtitle, 82)) {
    drawText(line, 56, 10, "F1", "0.28 0.33 0.41");
    y -= 14;
  }

  // Horizontal rule
  y -= 6;
  ops.push(`0.88 0.86 0.82 RG 1 w 56 ${y} m 556 ${y} l S`);
  y -= 22;

  for (const section of sections) {
    if (y < 95) break;
    drawText(section.heading, 56, 12, "F2", "0.06 0.09 0.16");
    y -= 16;
    for (const rawLine of section.lines) {
      for (const line of wrapLine(rawLine, 84)) {
        if (y < 75) break;
        drawText(line, 56, 10, "F1", "0.20 0.25 0.33");
        y -= 14;
      }
      y -= 4;
    }
    y -= 10;
  }

  // Footer
  ops.push(`0.88 0.86 0.82 RG 0.5 w 56 54 m 556 54 l S`);
  y = 38;
  drawText(footerNote, 56, 8, "F1", "0.39 0.45 0.55");

  const streamContent = ops.join("\n");
  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
    `6 0 obj\n<< /Length ${Buffer.byteLength(streamContent, "utf8")} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return new TextEncoder().encode(pdf);
}

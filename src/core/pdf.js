function pdfEscape(text) {
  return String(text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function pageStream(title, lines, pageIndex, pageCount) {
  const contentLines = [`BT /F1 16 Tf 48 750 Td (${pdfEscape(title)}) Tj ET`];
  contentLines.push(`BT /F1 10 Tf 48 732 Td (${pdfEscape(`Page ${pageIndex + 1} of ${pageCount}`)}) Tj ET`);
  lines.forEach((line, index) => {
    const y = 710 - index * 14;
    contentLines.push(`BT /F1 11 Tf 48 ${y} Td (${pdfEscape(line).slice(0, 90)}) Tj ET`);
  });
  return contentLines.join("\n");
}

export function buildPdf(lines, title = "Bracket") {
  const rows = Array.isArray(lines) ? lines : [];
  const perPage = 46;
  const pages = [];
  for (let i = 0; i < Math.max(rows.length, 1); i += perPage) pages.push(rows.slice(i, i + perPage));
  const objects = [];
  const pageIds = [];
  const fontId = 3 + pages.length * 2;
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  pages.forEach((pageLines, index) => {
    const pageId = 3 + index * 2;
    const contentId = pageId + 1;
    pageIds.push(pageId);
    const stream = pageStream(title, pageLines, index, pages.length);
    objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${fontId} 0 R >> >> >>`;
    objects[contentId] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  });
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`;
  objects[fontId] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  let body = "%PDF-1.4\n";
  const offsets = [0];
  for (let id = 1; id <= fontId; id += 1) {
    offsets[id] = body.length;
    body += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xref = body.length;
  body += `xref\n0 ${fontId + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= fontId; id += 1) {
    body += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  }
  body += `trailer\n<< /Size ${fontId + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return body;
}

export function pdfLooksValid(bytes) {
  const text = typeof bytes === "string" ? bytes : Buffer.from(bytes).toString("latin1");
  return text.startsWith("%PDF-1.4") && text.includes("%%EOF") && text.includes("/Type /Catalog") && text.includes("xref");
}

export function pdfPageCount(bytes) {
  const text = typeof bytes === "string" ? bytes : Buffer.from(bytes).toString("latin1");
  const match = text.match(/\/Type \/Pages \/Kids \[[^\]]*\] \/Count (\d+)/);
  return match ? Number(match[1]) : 0;
}

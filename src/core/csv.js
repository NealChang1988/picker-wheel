export function csvCell(value, kind = "text") {
  let text = value == null ? "" : String(value);
  if (kind !== "number" && /^[=+\-@\t]/.test(text)) text = `'${text}`;
  if (/[",\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv(rows) {
  const lines = rows.map((row) => row.map((cell) => {
    if (cell && typeof cell === "object" && Object.prototype.hasOwnProperty.call(cell, "value")) {
      return csvCell(cell.value, cell.kind || "text");
    }
    return csvCell(cell, "text");
  }).join(","));
  return `\uFEFF${lines.join("\r\n")}`;
}

export function parseCsv(text) {
  let source = String(text);
  if (source.charCodeAt(0) === 0xfeff) source = source.slice(1);
  const rows = [];
  let row = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          current += '"';
          i += 1;
        } else quoted = false;
      } else current += char;
      continue;
    }
    if (char === '"') {
      quoted = true;
      continue;
    }
    if (char === ",") {
      row.push(current);
      current = "";
      continue;
    }
    if (char === "\r" && source[i + 1] === "\n") {
      row.push(current);
      rows.push(row);
      row = [];
      current = "";
      i += 1;
      continue;
    }
    if (char === "\n") {
      row.push(current);
      rows.push(row);
      row = [];
      current = "";
      continue;
    }
    current += char;
  }
  if (current.length || row.length) {
    row.push(current);
    rows.push(row);
  }
  return rows;
}

export function escapeCsvField(field: unknown): string {
  if (field === null || field === undefined) {
    return "";
  }
  const str = String(field);
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

export function buildCsv(rows: unknown[][]): string {
  return "\ufeff" + rows.map((row) => row.map(escapeCsvField).join(",")).join("\r\n");
}

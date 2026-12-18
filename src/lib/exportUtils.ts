import Papa from 'papaparse';

export function downloadCsv<T extends object>(rows: T[], filename: string): void {
  const csv = Papa.unparse(rows);
  downloadTextFile(csv, filename, 'text/csv;charset=utf-8;');
}

export function downloadTextFile(
  content: string,
  filename: string,
  mimeType = 'text/plain;charset=utf-8;'
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

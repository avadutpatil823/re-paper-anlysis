/**
 * Utility to parse Markdown tables into structured JS objects.
 */
export function parseMarkdownTable(markdownText) {
  if (!markdownText || typeof markdownText !== 'string') {
    return { isTable: false, headers: [], rows: [] };
  }

  const lines = markdownText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  // Find line indices that look like table rows containing pipe characters '|'
  const tableLines = lines.filter((line) => line.startsWith('|') && line.endsWith('|'));

  if (tableLines.length < 2) {
    // Fallback parsing for non-table markdown structured by headings
    return parseSectionMarkdown(markdownText);
  }

  // First line is header
  const rawHeaders = tableLines[0];
  const headers = rawHeaders
    .split('|')
    .slice(1, -1)
    .map((h) => h.trim());

  // Second line is usually delimiter (| --- | --- |)
  let startIndex = 1;
  if (tableLines[1].replace(/[\s|:-]/g, '').length === 0) {
    startIndex = 2;
  }

  const rows = [];
  for (let i = startIndex; i < tableLines.length; i++) {
    const cells = tableLines[i]
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());

    if (cells.length === 0) continue;

    const rowObj = {};
    headers.forEach((header, index) => {
      rowObj[header] = cells[index] || '';
    });
    rows.push(rowObj);
  }

  return {
    isTable: headers.length > 0 && rows.length > 0,
    headers,
    rows,
  };
}

/**
 * Fallback parser for markdown structured with headings/sections.
 */
function parseSectionMarkdown(text) {
  const sections = text.split(/(?=\n#{2,3}\s)/g);
  const rows = [];

  sections.forEach((sec) => {
    const lines = sec.trim().split('\n');
    if (lines.length === 0) return;

    const heading = lines[0].replace(/^#{2,3}\s*/, '').trim();
    const body = lines.slice(1).join('\n').trim();

    if (heading) {
      rows.push({
        Criteria: heading,
        Details: body,
      });
    }
  });

  return {
    isTable: false,
    headers: ['Criteria', 'Details'],
    rows,
  };
}

/**
 * Format cell content into list items if it contains bullet points or line breaks.
 */
export function formatCellItems(cellText) {
  if (!cellText) return [];

  // Check if string contains bullet delimiters like *, -, •, or numbered items
  const items = cellText
    .split(/(?:<br\s*\/?>|\n|;\s*|\s*[-*•]\s+)/g)
    .map((item) => item.trim().replace(/^[-*•\d+.]\s*/, ''))
    .filter((item) => item.length > 0);

  return items.length > 0 ? items : [cellText];
}

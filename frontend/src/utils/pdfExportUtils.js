import html2pdf from 'html2pdf.js';

/**
 * Deep section normalizer to parse out embedded JSON objects, arrays, brackets, or markdown fences.
 */
export function normalizeSectionContent(val) {
  if (val === null || val === undefined) return '';

  // If it's an Array
  if (Array.isArray(val)) {
    return val.map((item) => normalizeSectionContent(item)).join('\n\n');
  }

  // If it's an Object
  if (typeof val === 'object') {
    return Object.entries(val)
      .map(([k, v]) => `${labelize(k)}:\n${normalizeSectionContent(v)}`)
      .join('\n\n');
  }

  let str = String(val).trim();

  // 1. Try direct JSON parse if string is enclosed in brackets
  if ((str.startsWith('[') && str.endsWith(']')) || (str.startsWith('{') && str.endsWith('}'))) {
    try {
      const parsed = JSON.parse(str);
      return normalizeSectionContent(parsed);
    } catch {
      // ignore JSON parse error
    }
  }

  // 2. Extract embedded JSON Object if present
  const jsonMatchObj = str.match(/\{[\s\S]*\}/);
  if (jsonMatchObj) {
    try {
      const parsed = JSON.parse(jsonMatchObj[0]);
      const formattedParts = Object.entries(parsed)
        .map(([k, v]) => `${labelize(k)}:\n${normalizeSectionContent(v)}`)
        .join('\n\n');
      str = str.replace(jsonMatchObj[0], formattedParts).trim();
    } catch {
      // ignore
    }
  }

  // 3. Extract embedded JSON Array if present
  const jsonMatchArr = str.match(/\[\s*(?:"[^"]*"\s*,?\s*)+\]/);
  if (jsonMatchArr) {
    try {
      const parsed = JSON.parse(jsonMatchArr[0]);
      if (Array.isArray(parsed)) {
        str = str.replace(jsonMatchArr[0], parsed.join('\n\n')).trim();
      }
    } catch {
      // ignore
    }
  }

  // 4. Remove markdown fences, hash headings, and raw brackets
  str = str
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .replace(/^\[\s*"/g, '')
    .replace(/"\s*\]$/g, '')
    .replace(/^#+\s*/gm, '')
    .trim();

  return str;
}

function labelize(key) {
  const spaced = key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ');
  return CharacterUpper(spaced);
}

function CharacterUpper(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Main High-Precision PDF Generator & Download Engine
 */
export async function downloadPdfDocument({
  title = 'Research Paper Analysis',
  paperTitle = 'Untitled Paper',
  date = new Date().toLocaleDateString(),
  sections = [], // Array of { label, content } or string
  filename = 'paper_analysis.pdf',
}) {
  // 1. Normalize input sections array
  let itemsToRender = [];
  if (Array.isArray(sections) && sections.length > 0) {
    itemsToRender = sections.map((s) => ({
      label: s.label || s.Section || s.title || 'Analysis Section',
      content: s.content || s.Details || s.text || s.description || '',
    }));
  } else if (typeof sections === 'string' && sections.trim().length > 0) {
    const blocks = sections.split(/(?=\n#{1,3}\s)/g);
    itemsToRender = blocks.map((b) => {
      const lines = b.trim().split('\n');
      const heading = lines[0].replace(/^#{1,3}\s*/, '').trim();
      const body = lines.slice(1).join('\n').trim();
      return {
        label: heading || 'Analysis Summary',
        content: body || lines[0],
      };
    });
  }

  // Filter empty items
  itemsToRender = itemsToRender.filter(
    (item) => item.content && String(item.content).trim().length > 0
  );

  // 2. Build High-Priority Foreground Capture Layer (z-index: 9999999)
  const wrapper = document.createElement('div');
  wrapper.style.position = 'fixed';
  wrapper.style.top = '0';
  wrapper.style.left = '0';
  wrapper.style.width = '100vw';
  wrapper.style.height = '100vh';
  wrapper.style.backgroundColor = 'rgba(15, 23, 42, 0.85)';
  wrapper.style.zIndex = '9999999';
  wrapper.style.display = 'flex';
  wrapper.style.flexDirection = 'column';
  wrapper.style.alignItems = 'center';
  wrapper.style.justifyContent = 'center';
  wrapper.style.overflowY = 'auto';
  wrapper.style.padding = '20px';

  // Loading Banner
  const statusBadge = document.createElement('div');
  statusBadge.style.color = '#ffffff';
  statusBadge.style.fontSize = '14px';
  statusBadge.style.fontWeight = '700';
  statusBadge.style.marginBottom = '16px';
  statusBadge.style.fontFamily = 'system-ui, -apple-system, sans-serif';
  statusBadge.innerHTML = '✨ Generating Publication PDF Document...';
  wrapper.appendChild(statusBadge);

  const container = document.createElement('div');
  container.style.backgroundColor = '#ffffff';
  container.style.width = '790px';
  container.style.boxSizing = 'border-box';
  container.style.borderRadius = '8px';
  container.style.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.25)';
  container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
  container.style.color = '#0f172a';

  // 3. Build HTML Template with Smart Paragraph & Bullet List rendering
  const sectionsHtml = itemsToRender
    .map(({ label, content }) => {
      const normalized = normalizeSectionContent(content);
      const lines = normalized.split('\n').filter((l) => l.trim().length > 0);

      // Check if content is bullet points or narrative paragraphs
      const hasBulletMarkers = lines.some((l) => /^\s*[-*•]\s+/.test(l.trim()));

      let bodyHtml = '';

      if (hasBulletMarkers) {
        const bulletItems = lines
          .map((l) => l.trim().replace(/^[-*•]\s*/, ''))
          .filter((l) => l.length > 0);

        bodyHtml = `<ul style="margin: 6px 0 0 0; padding-left: 0; list-style: none;">
          ${bulletItems
            .map(
              (item) => `
            <li style="margin-bottom: 6px; font-size: 11px; line-height: 1.6; color: #334155; display: flex; align-items: flex-start; gap: 8px;">
              <span style="display: inline-block; width: 5px; height: 5px; background-color: #4f46e5; border-radius: 50%; margin-top: 6px; flex-shrink: 0;"></span>
              <span style="flex: 1;">${escapeHtml(item)}</span>
            </li>
          `
            )
            .join('')}
        </ul>`;
      } else {
        // Narrative prose paragraphs (e.g. Literature Review, Citations, Descriptions)
        const paragraphs = normalized
          .split(/(?:\r?\n){2,}/)
          .map((p) => p.trim())
          .filter((p) => p.length > 0);

        bodyHtml = paragraphs
          .map(
            (p) =>
              `<p style="margin: 0 0 8px 0; font-size: 11px; line-height: 1.6; color: #334155; text-align: justify; word-break: break-word;">${escapeHtml(
                p
              )}</p>`
          )
          .join('');
      }

      return `
        <div style="margin-bottom: 14px; page-break-inside: avoid; border: 1px solid #cbd5e1; border-radius: 8px; overflow: hidden; background-color: #ffffff;">
          <div style="padding: 8px 12px; background-color: #f8fafc; border-bottom: 1px solid #cbd5e1; border-left: 4px solid #4f46e5;">
            <h3 style="margin: 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #0f172a;">
              ${escapeHtml(label)}
            </h3>
          </div>
          <div style="padding: 10px 14px;">
            ${bodyHtml}
          </div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <div style="padding: 28px; background-color: #ffffff;">
      <!-- Header Cover Banner -->
      <div style="border-bottom: 2px solid #4f46e5; padding-bottom: 12px; margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px;">
          <div>
            <span style="display: inline-block; padding: 2px 6px; background-color: #e0e7ff; color: #3730a3; font-size: 9px; font-weight: 700; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">
              Research Artifact Export
            </span>
            <h1 style="margin: 0; font-size: 18px; font-weight: 800; color: #0f172a; line-height: 1.3;">
              ${escapeHtml(paperTitle)}
            </h1>
          </div>
        </div>
        <p style="margin: 2px 0 0 0; font-size: 11px; font-weight: 600; color: #4f46e5;">
          ${escapeHtml(title)}
        </p>
        <p style="margin: 4px 0 0 0; font-size: 9px; color: #64748b;">
          Generated by Intelligent Research Paper Analyzer &bull; ${escapeHtml(date)}
        </p>
      </div>

      <!-- Main Body Sections -->
      <div>
        ${sectionsHtml || '<p style="font-size: 11px; color: #64748b;">No section content available.</p>'}
      </div>

      <!-- Footer -->
      <div style="margin-top: 20px; padding-top: 10px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 9px; color: #94a3b8;">
        Intelligent Research Paper Analyzer &bull; Neural Intelligence Engine
      </div>
    </div>
  `;

  wrapper.appendChild(container);
  document.body.appendChild(wrapper);

  try {
    const safeFilename = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;

    const opt = {
      margin: [0.25, 0.25, 0.25, 0.25],
      filename: safeFilename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false,
        scrollX: 0,
        scrollY: 0,
        windowWidth: 790,
      },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
    };

    // Trigger direct automatic download
    await html2pdf().set(opt).from(container).save();
    return true;
  } catch (err) {
    console.error('html2pdf generation error:', err);
    return false;
  } finally {
    // Remove wrapper after download completes
    setTimeout(() => {
      try {
        if (document.body.contains(wrapper)) {
          document.body.removeChild(wrapper);
        }
      } catch {
        // ignore
      }
    }, 1200);
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

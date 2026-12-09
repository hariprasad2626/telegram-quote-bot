/**
 * Multi-Document Daily Quote Parser
 * Ported from Python parser.py to Node.js
 */

// Regex patterns
const SECTION_PATTERN = /^Section\s+(\d+)/i;
const Q_PATTERN = /^(\d+)\.\s+(.*)/;

/**
 * Parse markdown/text content into sections using Section headers
 * @param {string} content - The markdown/text content
 * @returns {Array} Array of section objects with id, section, q_num, question, answer
 */
export function parseMarkdownSections(content) {
  const paragraphs = content
    .split('\n')
    .map(p => p.trim())
    .filter(p => p.length > 0);

  const sections = [];
  let current_section_name = 'Main';

  let i = 0;
  while (i < paragraphs.length) {
    const p = paragraphs[i];

    // Check for section header
    const section_match = p.match(SECTION_PATTERN);
    if (section_match) {
      current_section_name = `Section ${section_match[1]}`;
      i += 1;
      continue;
    }

    // Check for question
    const m = p.match(Q_PATTERN);
    if (m) {
      const q_num = parseInt(m[1], 10);
      const q_text = m[2];

      const answer_lines = [];
      let j = i + 1;
      while (j < paragraphs.length) {
        const next_p = paragraphs[j];
        if (Q_PATTERN.test(next_p) || SECTION_PATTERN.test(next_p)) {
          break;
        }
        answer_lines.push(next_p);
        j += 1;
      }

      sections.push({
        id: sections.length + 1,
        section: current_section_name,
        q_num: q_num,
        question: q_text,
        answer: answer_lines.join('\n\n')
      });
      i = j;
    } else {
      i += 1;
    }
  }

  return sections;
}

/**
 * Parse paragraphs from ODT into structured Q&A sections
 * @param {Array} paragraphs - Array of paragraph strings
 * @returns {Array} Array of section objects
 */
export function parseSections(paragraphs) {
  const sections = [];
  let current_cat = 'Association';

  let i = 0;
  while (i < paragraphs.length) {
    const p = paragraphs[i];
    const m = p.match(Q_PATTERN);

    if (m) {
      const q_num = parseInt(m[1], 10);
      const q_text = m[2];

      if (q_num === 1 && i > 1) {
        const prev_text = paragraphs[i - 1];
        if (prev_text === 'The Spiritual Master') {
          current_cat = prev_text;
        }
      }

      const answer_lines = [];
      let j = i + 1;
      while (j < paragraphs.length) {
        const next_p = paragraphs[j];
        if (Q_PATTERN.test(next_p)) {
          break;
        }
        if (j + 1 < paragraphs.length && Q_PATTERN.test(paragraphs[j + 1])) {
          if (Q_PATTERN.exec(paragraphs[j + 1])[1] === '1') {
            if (next_p === 'The Spiritual Master') {
              break;
            }
          }
        }
        answer_lines.push(next_p);
        j += 1;
      }

      sections.push({
        id: sections.length + 1,
        category: current_cat,
        q_num: q_num,
        question: q_text,
        answer: answer_lines.join('\n\n')
      });
      i = j;
    } else {
      i += 1;
    }
  }

  return sections;
}

/**
 * Select daily section for a document based on state
 * @param {string} doc_name - Document name
 * @param {Array} sections - Array of sections from the document
 * @param {Object} state - Current state object
 * @returns {Object} The selected section
 */
export function selectDailySection(doc_name, sections, state) {
  const today = new Date().toISOString().split('T')[0];
  const start_date_str = state.start_date;

  if (!start_date_str) {
    state.start_date = today;
  }

  const start_date = new Date(start_date_str);
  const today_date = new Date(today);
  const days_since_start = Math.floor((today_date - start_date) / (1000 * 60 * 60 * 24));

  // Calculate document hash
  let doc_hash = 0;
  for (let i = 0; i < doc_name.length; i++) {
    doc_hash += doc_name.charCodeAt(i);
  }
  doc_hash = doc_hash % 100;

  const section_idx = (days_since_start + doc_hash) % sections.length;

  return sections[section_idx];
}

/**
 * Calculate section index for a document
 * @param {string} doc_name - Document name
 * @param {number} total_sections - Total number of sections
 * @param {Object} state - Current state
 * @returns {number} Section index (1-based)
 */
export function getSectionForDocument(doc_name, total_sections, state) {
  const today = new Date().toISOString().split('T')[0];
  const start_date_str = state.start_date;

  if (!start_date_str) {
    state.start_date = today;
  }

  const start_date = new Date(start_date_str);
  const today_date = new Date(today);
  const days_since_start = Math.floor((today_date - start_date) / (1000 * 60 * 60 * 24));

  let doc_hash = 0;
  for (let i = 0; i < doc_name.length; i++) {
    doc_hash += doc_name.charCodeAt(i);
  }
  doc_hash = doc_hash % 100;

  const section_idx = (days_since_start + doc_hash) % total_sections + 1;

  return section_idx;
}
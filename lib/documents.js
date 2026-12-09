/**
 * Document Management Library
 * Read documents from GitHub or parse local files
 */

import { getFileContent } from './config.js';
import { parseMarkdownSections, parseSections } from './parser.js';
import AdmZip from 'adm-zip';
import { XMLParser } from 'fast-xml-parser';

/**
 * Read a document from GitHub content API
 * @param {string} filePath - Path to document in repo (e.g., 'documents/Amrta Vani.md')
 * @returns {Promise<string>} Document content
 */
export async function readDocument(filePath) {
  try {
    const content = await getFileContent(filePath);
    return content;
  } catch (error) {
    console.error(`Failed to read document ${filePath}:`, error.message);
    throw error;
  }
}

/**
 * Parse a document and return sections
 * @param {string} filePath - Path to document
 * @param {string} content - Document content (optional, will fetch if not provided)
 * @returns {Promise<Array>} Array of sections
 */
export async function parseDocument(filePath, content = null) {
  if (!content) {
    content = await readDocument(filePath);
  }

  const lowerPath = filePath.toLowerCase();

  if (lowerPath.endsWith('.odt')) {
    return parseODTContent(content);
  } else {
    return parseMarkdownSections(content);
  }
}

/**
 * Parse ODT content (passed as buffer/string)
 * @param {string|Buffer} odtData - ODT file content (base64 or binary)
 * @returns {Array} Array of sections
 */
export function parseODTContent(odtData) {
  try {
    let buffer;
    if (typeof odtData === 'string') {
      // Assume it's a base64 encoded string
      buffer = Buffer.from(odtData, 'base64');
    } else if (Buffer.isBuffer(odtData)) {
      buffer = odtData;
    } else {
      throw new Error('Invalid ODT data format');
    }

    const zip = new AdmZip(buffer);
    const contentXml = zip.readAsText('content.xml');

    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
      textNodeName: '#text'
    });

    const xml = parser.parse(contentXml);

    // Extract paragraphs
    const paragraphs = [];
    const body = xml['office:document-content']?.['office:body']?.['office:text'];
    
    if (body) {
      const items = body['text:p'] || (Array.isArray(body['#text']) ? body['#text'] : [body['#text']]);
      for (const p of items) {
        const text = typeof p === 'object' ? (p['#text'] || '') : p;
        if (text && text.trim()) {
          paragraphs.push(text.trim());
        }
      }
    }

    return parseSections(paragraphs);
  } catch (error) {
    console.error('Failed to parse ODT:', error.message);
    return [];
  }
}

/**
 * Get section hash for a document name
 * @param {string} docName 
 * @returns {number} Hash value (0-99)
 */
export function getDocumentHash(docName) {
  let hash = 0;
  for (let i = 0; i < docName.length; i++) {
    hash += docName.charCodeAt(i);
  }
  return hash % 100;
}
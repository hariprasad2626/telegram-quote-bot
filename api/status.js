/**
 * API: Status Endpoint
 * GET /api/status - Returns config and state
 * Protected by API_KEY header or query parameter
 */

import { loadConfig, loadState } from '../lib/config.js';
import { getFileContent } from '../lib/config.js';
import { parseMarkdownSections } from '../lib/parser.js';

export default async function handler(req, res) {
  // Verify API_KEY
  const apiKey = req.headers['authorization']?.replace('Bearer ', '') || 
                 req.headers['x-api-key'] ||
                 req.query.key;
  
  if (apiKey !== process.env.API_KEY) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized - Invalid or missing API_KEY'
    });
  }

  try {
    console.log('📊 Status requested');

    // Load config and state
    const config = await loadConfig();
    const state = await loadState();

    // Enrich documents with section counts
    const enrichedDocuments = [];
    
    for (const doc of (config.documents || [])) {
      try {
        const content = await getFileContent(`documents/${doc.file}`);
        const sections = parseMarkdownSections(content);
        
        enrichedDocuments.push({
          ...doc,
          section_count: sections.length,
          last_idx: state.documents?.[doc.name]?.last_idx || 1,
          last_sent: state.documents?.[doc.name]?.last_sent || null,
          enabled: doc.enabled !== false
        });
      } catch (docError) {
        console.error(`Failed to get section count for ${doc.name}:`, docError.message);
        enrichedDocuments.push({
          ...doc,
          section_count: 0,
          last_idx: state.documents?.[doc.name]?.last_idx || 1,
          last_sent: state.documents?.[doc.name]?.last_sent || null,
          enabled: doc.enabled !== false
        });
      }
    }

    return res.json({
      success: true,
      config: {
        ...config,
        documents: enrichedDocuments
      },
      state: state,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Status check failed:', error);
    return res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}
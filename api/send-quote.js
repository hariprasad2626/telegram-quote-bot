/**
 * API: Send Quote Endpoint
 * POST /api/send-quote - Manual trigger to send a quote
 * Protected by API_KEY header or query parameter
 */

import { loadConfig, loadState, saveState } from '../lib/config.js';
import { sendMessage, formatMessage } from '../lib/telegram.js';
import { parseMarkdownSections, getSectionForDocument } from '../lib/parser.js';
import { getFileContent } from '../lib/config.js';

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

  // Get document name from request body or query
  const docName = req.body?.document || req.query.document;
  
  if (!docName) {
    return res.status(400).json({
      success: false,
      error: 'Missing document parameter'
    });
  }

  try {
    console.log(`📤 Manual send requested for: ${docName}`);

    // Load config and state
    const config = await loadConfig();
    const state = await loadState();

    const doc = config.documents?.find(d => d.name === docName);
    
    if (!doc) {
      return res.status(404).json({
        success: false,
        error: `Document not found: ${docName}`
      });
    }

    // Get document content
    const content = await getFileContent(`documents/${doc.file}`);
    const sections = parseMarkdownSections(content);

    if (sections.length === 0) {
      return res.status(500).json({
        success: false,
        error: `No sections found in ${doc.file}`
      });
    }

    // Calculate section index
    const section_idx = getSectionForDocument(doc.name, sections.length, state);
    const section = sections[section_idx - 1];

    // Format and send message
    const message = formatMessage(doc.name, section, sections.length);
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID || config.delivery?.chat_id;

    const success = await sendMessage(botToken, chatId, message);

    if (success) {
      // Update state
      if (!state.documents) {
        state.documents = {};
      }

      state.documents[doc.name] = {
        last_idx: section_idx,
        last_sent: new Date().toISOString()
      };

      await saveState(state);

      return res.json({
        success: true,
        message: `Sent quote from ${doc.name}`,
        section: section_idx,
        total_sections: sections.length,
        timestamp: new Date().toISOString()
      });
    } else {
      return res.status(500).json({
        success: false,
        error: 'Failed to send message via Telegram'
      });
    }

  } catch (error) {
    console.error('❌ Send quote failed:', error);
    return res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}
/**
 * API: Cron Endpoint
 * GET /api/cron - Daily scheduled delivery at 03:30 UTC
 * Protected by CRON_SECRET
 */

import { loadConfig, loadState, saveState } from '../lib/config.js';
import { sendMessage, formatMessage } from '../lib/telegram.js';
import { parseMarkdownSections, getSectionForDocument } from '../lib/parser.js';
import { getFileContent } from '../lib/config.js';

export default async function handler(req, res) {
  // Verify CRON_SECRET
  const cronSecret = req.headers['cron-secret'] || req.query.secret;
  
  if (cronSecret !== process.env.CRON_SECRET) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized - Invalid or missing CRON_SECRET'
    });
  }

  try {
    console.log('🚀 Starting daily cron delivery...');

    // Load config and state from GitHub
    const config = await loadConfig();
    const state = await loadState();

    const documents = config.documents || [];
    const enabled_docs = documents.filter(d => d.enabled !== false);

    const sent = [];
    const errors = [];

    // Process each enabled document
    for (const doc of enabled_docs) {
      try {
        console.log(`\n--- Processing: ${doc.name} ---`);
        
        // Get document content from GitHub
        const content = await getFileContent(`documents/${doc.file}`);
        const sections = parseMarkdownSections(content);

        if (sections.length === 0) {
          console.warn(`⚠️  No sections found in ${doc.file}`);
          continue;
        }

        console.log(`✅ Parsed ${sections.length} sections`);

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
          sent.push(doc.name);
          console.log(`✅ Delivered section ${section_idx}/${sections.length} from ${doc.name}`);
        } else {
          errors.push(doc.name);
        }

      } catch (docError) {
        console.error(`❌ Error processing ${doc.name}:`, docError.message);
        errors.push(doc.name);
      }
    }

    console.log('\n✅ Cron delivery completed');

    return res.json({
      success: true,
      sent: sent,
      errors: errors,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Cron delivery failed:', error);
    return res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}
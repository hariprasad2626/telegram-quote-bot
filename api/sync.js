/**
 * API: Sync Endpoint
 * POST /api/sync - GitHub push/pull operations
 * Protected by API_KEY header or query parameter
 */

import { loadConfig, loadState, saveState, getFileContent, getDirectoryContents } from '../lib/config.js';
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

  const action = req.body?.action || req.query.action || 'pull';

  try {
    console.log(`🔄 Sync action requested: ${action}`);

    if (action === 'pull') {
      // Pull latest from GitHub
      const config = await loadConfig();
      const state = await loadState();

      // Get list of documents
      const files = await getDirectoryContents('documents');
      const documentList = Array.isArray(files) 
        ? files.map(f => ({ name: f.name, path: f.path }))
        : [];

      return res.json({
        success: true,
        action: 'pull',
        config: config,
        state: state,
        documents: documentList,
        message: 'Pulled latest from GitHub',
        timestamp: new Date().toISOString()
      });

    } else if (action === 'push') {
      // Push current state to GitHub
      console.log('📤 Pushing current state to GitHub...');
      
      // In a serverless environment, we can read local files but not push directly
      // The state is already stored in GitHub via saveState()
      // This endpoint is for manual sync confirmation
      
      return res.json({
        success: true,
        action: 'push',
        message: 'State already persisted in GitHub via previous operations',
        timestamp: new Date().toISOString()
      });

    } else if (action === 'commit') {
      // Create a commit with current changes
      const state = await loadState();
      await saveState(state);

      return res.json({
        success: true,
        action: 'commit',
        message: 'State committed to GitHub',
        timestamp: new Date().toISOString()
      });

    } else {
      return res.status(400).json({
        success: false,
        error: `Unknown action: ${action}. Use 'pull', 'push', or 'commit'`
      });
    }

  } catch (error) {
    console.error('❌ Sync failed:', error);
    return res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}
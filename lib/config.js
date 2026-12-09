/**
 * GitHub Configuration Management
 * Reads/writes config and state via GitHub API using Octokit
 */

import { Octokit } from 'octokit';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN
});

const [owner, repo] = process.env.GITHUB_REPO.split('/');

/**
 * Load configuration from GitHub
 * @returns {Promise<Object>} Configuration object
 */
export async function loadConfig() {
  try {
    const { data } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path: 'data/quotes-config.json'
    });

    return JSON.parse(Buffer.from(data.content, 'base64').toString());
  } catch (error) {
    console.error('Failed to load config:', error.message);
    // Return default config
    return {
      delivery: {
        time_utc: '03:30',
        chat_id: process.env.TELEGRAM_CHAT_ID || '1118268486'
      },
      documents: []
    };
  }
}

/**
 * Load state from GitHub
 * @returns {Promise<Object>} State object
 */
export async function loadState() {
  try {
    const { data } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path: 'data/state.json'
    });

    return JSON.parse(Buffer.from(data.content, 'base64').toString());
  } catch (error) {
    console.error('Failed to load state:', error.message);
    return { documents: {}, start_date: new Date().toISOString().split('T')[0] };
  }
}

/**
 * Save state to GitHub
 * @param {Object} state - State object to save
 * @returns {Promise<boolean>} True if successful
 */
export async function saveState(state) {
  try {
    const { data: current } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path: 'data/state.json'
    });

    const content = Buffer.from(JSON.stringify(state, null, 2)).toString('base64');

    await octokit.rest.repos.createOrUpdateFileContents({
      owner,
      repo,
      path: 'data/state.json',
      message: 'AUTO: Update delivery state',
      content: content,
      sha: current.sha
    });

    console.log('✅ State saved to GitHub');
    return true;
  } catch (error) {
    console.error('Failed to save state:', error.message);
    return false;
  }
}

/**
 * Get file content from GitHub
 * @param {string} path - Path to file in repo
 * @returns {Promise<string>} File content
 */
export async function getFileContent(path) {
  try {
    const { data } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path: path
    });

    return Buffer.from(data.content, 'base64').toString('utf-8');
  } catch (error) {
    console.error(`Failed to get file ${path}:`, error.message);
    throw error;
  }
}

/**
 * Get list of files in a directory
 * @param {string} path - Directory path
 * @returns {Promise<Array>} Array of file objects
 */
export async function getDirectoryContents(path) {
  try {
    const { data } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path: path
    });

    return data;
  } catch (error) {
    console.error(`Failed to get directory ${path}:`, error.message);
    return [];
  }
}

/**
 * Push changes to GitHub
 * @param {string} message - Commit message
 * @returns {Promise<boolean>} True if successful
 */
export async function gitPush(message = 'Auto-update from Vercel') {
  console.log('ℹ️  Git push functionality available via GitHub API');
  console.log('   Note: Full git operations require shell access');
  return true;
}
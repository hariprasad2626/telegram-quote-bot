#!/usr/bin/env node
/**
 * Vercel deployment trigger - run after Vercel is connected
 */

const { execSync } = require('child_process');
const path = require('path');

const repoUrl = 'https://github.com/hariprasad2626/telegram-quote-bot.git';
const commitMsg = 'Trigger Vercel deployment';

try {
  // Configure git
  execSync('git config --global user.email "agent@hermes.dev"', { stdio: 'inherit' });
  execSync('git config --global user.name "Hermes Agent"', { stdio: 'inherit' });
  
  // Add remote if not exists
  try {
    execSync('git remote get-url origin', { stdio: 'pipe' });
  } catch {
    execSync(`git remote add origin ${repoUrl}`, { stdio: 'inherit' });
  }
  
  // Stage and commit
  execSync('git add .', { stdio: 'inherit' });
  execSync(`git commit -m "${commitMsg}"`, { stdio: 'inherit' });
  
  // Push
  console.log('Passing to Vercel deployment...');
  execSync('git push -u origin main', { stdio: 'inherit' });
  
  console.log('Deployment triggered!');
  console.log('Vercel will build and deploy in 1-2 minutes');
  console.log('Then check: https://telegram-quote-bot.vercel.app/manage');
} catch (err) {
  console.error('Deployment failed:', err.message);
  process.exit(1);
}
#!/usr/bin/env python3
"""
Sync local changes to GitHub repository
For use in Obsidian vault workflow
"""

import os
import subprocess
import sys
from datetime import datetime

# Configuration
REPO_PATH = r"D:/ObsidianVault/Projects/Telegram Quote Bot"
COMMIT_MESSAGE = f"Update from Obsidian: {datetime.now().isoformat()}"

def run_command(cmd, cwd=None):
    """Run a shell command and return the result"""
    result = subprocess.run(
        cmd,
        shell=True,
        cwd=cwd or REPO_PATH,
        capture_output=True,
        text=True
    )
    return result.returncode, result.stdout, result.stderr

def sync_to_github():
    """Push local changes to GitHub"""
    print(f"🔄 Syncing to GitHub from: {REPO_PATH}")
    
    # Check if git repo exists
    if not os.path.exists(os.path.join(REPO_PATH, ".git")):
        print("❌ Not a git repository")
        return False
    
    # Check for changes
    rc, stdout, stderr = run_command("git status --porcelain")
    if not stdout.strip():
        print("✅ No changes to commit")
        return True
    
    # Stage all changes
    print("📦 Staging changes...")
    run_command("git add .")
    
    # Commit
    print(f"💬 Committing with message...")
    rc, stdout, stderr = run_command(f'git commit -m "{COMMIT_MESSAGE}"')
    
    if rc != 0:
        print(f"⚠️  Commit might have failed (possibly nothing to commit): {stderr}")
    
    # Push
    print("📤 Pushing to remote...")
    rc, stdout, stderr = run_command("git push origin main")
    
    if rc == 0:
        print("✅ Successfully pushed to GitHub")
        print(f"   Vercel will auto-deploy in 1-2 minutes")
        return True
    else:
        print(f"❌ Push failed: {stderr}")
        return False

if __name__ == "__main__":
    success = sync_to_github()
    sys.exit(0 if success else 1)
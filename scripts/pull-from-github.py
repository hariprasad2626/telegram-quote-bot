#!/usr/bin/env python3
"""
Pull latest changes from GitHub repository
For use in Obsidian vault workflow
"""

import os
import subprocess
import sys
from datetime import datetime

# Configuration
REPO_PATH = r"D:/ObsidianVault/Projects/Telegram Quote Bot"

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

def pull_from_github():
    """Pull latest changes from GitHub"""
    print(f"📥 Pulling from GitHub from: {REPO_PATH}")
    
    # Check if git repo exists
    if not os.path.exists(os.path.join(REPO_PATH, ".git")):
        print("❌ Not a git repository")
        return False
    
    # Fetch
    print("📡 Fetching latest changes...")
    run_command("git fetch origin")
    
    # Pull
    print("📥 Pulling from remote...")
    rc, stdout, stderr = run_command("git pull origin main")
    
    if rc == 0:
        print("✅ Successfully pulled from GitHub")
        print(stdout)
        return True
    else:
        print(f"❌ Pull failed: {stderr}")
        return False

if __name__ == "__main__":
    success = pull_from_github()
    sys.exit(0 if success else 1)
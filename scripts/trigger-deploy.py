#!/usr/bin/env python3
"""
Trigger Vercel deployment via GitHub API
For use in Obsidian vault workflow
"""

import os
import subprocess
import sys
import urllib.request
import json
from datetime import datetime

# Configuration
REPO_PATH = r"D:/ObsidianVault/Projects/Telegram Quote Bot"
VERCEL_TOKEN = os.environ.get("VERCEL_TOKEN", "")
VERCEL_PROJECT_ID = os.environ.get("VERCEL_PROJECT_ID", "")

def trigger_deployment():
    """Trigger Vercel deployment via GitHub push"""
    print(f"🚀 Triggering deployment from: {REPO_PATH}")
    
    if not VERCEL_TOKEN or not VERCEL_PROJECT_ID:
        print("⚠️  VERCEL_TOKEN and VERCEL_PROJECT_ID not set in environment")
        print("   Using git push method instead...")
        return trigger_via_git_push()
    
    try:
        # Vercel API endpoint for triggering deployments
        url = f"https://api.vercel.com/v1/integrations/deploy/{VERCEL_TOKEN}/{VERCEL_PROJECT_ID}"
        
        data = json.dumps({"project": VERCEL_PROJECT_ID}).encode('utf-8')
        
        req = urllib.request.Request(
            url,
            data=data,
            headers={'Content-Type': 'application/json'},
            method='POST'
        )
        
        with urllib.request.urlopen(req, timeout=30) as response:
            result = json.loads(response.read().decode('utf-8'))
            print("✅ Vercel deployment triggered")
            print(f"   Status: {result.get('status', 'unknown')}")
            return True
            
    except Exception as e:
        print(f"❌ Vercel API failed: {e}")
        return trigger_via_git_push()

def trigger_via_git_push():
    """Trigger deployment by pushing to GitHub (Vercel auto-detected)"""
    print("📤 Pushing to trigger Vercel auto-deployment...")
    
    if not os.path.exists(os.path.join(REPO_PATH, ".git")):
        print("❌ Not a git repository")
        return False
    
    # Commit any pending changes
    commit_message = f"Deploy trigger: {datetime.now().isoformat()}"
    
    subprocess.run("git add .", shell=True, cwd=REPO_PATH, capture_output=True)
    subprocess.run(f'git commit -m "{commit_message}"', shell=True, cwd=REPO_PATH, capture_output=True)
    
    result = subprocess.run(
        "git push origin main",
        shell=True,
        cwd=REPO_PATH,
        capture_output=True,
        text=True
    )
    
    rc = result.returncode
    stdout = result.stdout
    stderr = result.stderr
    
    if rc == 0:
        print("✅ Pushed to GitHub")
        print("   Vercel will auto-deploy in 1-2 minutes")
        return True
    else:
        print(f"❌ Push failed: {stderr}")
        return False

if __name__ == "__main__":
    success = trigger_deployment()
    sys.exit(0 if success else 1)
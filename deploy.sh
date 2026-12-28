#!/bin/bash
# نشر واحد: بناء + بوابات + فحص سكريبتات محلي (يمنع الرفعة) + رفع
set -e
cd "$(dirname "$0")"
python3 build.py
python3 split_data.py
python3 split_med.py
python3 gate.py after.json compare
python3 feature_gate.py
python3 postcheck_local.py
cp index.html tv-preview.html
# لقطة سعر اليوم من نفس الملفات اللي الموقع ناشرها (مش --live)
python3 was/record.py
git add -A
git commit -q -m "${1:-deploy}" || true
GIT_SSH_COMMAND="ssh -i /tmp/k600 -o StrictHostKeyChecking=no" git push -q git@github.com:ilaaltalathum/aqar-wazaef.git main:main main:pages
grep -o '"build_id": "[^"]*"' version.json

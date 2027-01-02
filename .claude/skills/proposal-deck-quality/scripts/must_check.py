# python3 must_check.py deck.html rules.json
# 依頼主に頼まれて入れた中身が消えていないか（must）、出してはいけない言葉が入っていないか（ban）、
# 決めた表記が守られているか（pattern）を確かめる。指摘を受けるたびに rules.json に足す。
import json, re, sys
raw = open(sys.argv[1], encoding='utf-8').read()
rules = json.load(open(sys.argv[2], encoding='utf-8'))
t = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', re.sub(r'<style.*?</style>', ' ', raw, flags=re.S)))
bad = 0
for name, words in rules.get('must', {}).items():
    ws = words if isinstance(words, list) else [words]
    if not any(w in t for w in ws): print('MISSING', name, '←', ' / '.join(ws)); bad += 1
for w in rules.get('ban', []):
    for m in re.finditer(re.escape(w), t): print('BANNED', w, '|', t[max(0, m.start() - 30):m.start() + 30]); bad += 1
for rx, why in rules.get('pattern', {}).items():
    for m in re.finditer(rx, t): print('PATTERN', why, '|', t[max(0, m.start() - 30):m.start() + 30]); bad += 1
print('must ok' if not bad else f'{bad} problems'); sys.exit(1 if bad else 0)

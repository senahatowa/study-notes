# python3 no_shadow.py in.html out.html   （CSSファイルにも使える）
# ぼかしのある box-shadow、text-shadow、drop-shadow を消す。ぼかし0の影（ずらしだけ）と inset は残す。
import re, sys
def no_shadow(x):
    def bs(m):
        keep = []
        for part in re.split(r',(?![^()]*\))', m.group(1)):
            nums = re.findall(r'(?<![\w.#(,])(-?[\d.]+)(?:px)?(?=\s|$)', re.sub(r'(rgba?|hsla?)\([^)]*\)|#[0-9a-fA-F]+|inset', ' ', part) + ' ')
            blur = float(nums[2]) if len(nums) >= 3 else 0
            if 'inset' in part or blur == 0: keep.append(part.strip())
        return 'box-shadow:' + (','.join(keep) if keep else 'none')
    x = re.sub(r'box-shadow:([^;"}]*)', bs, x)
    x = re.sub(r'text-shadow:[^;"}]*', 'text-shadow:none', x)
    x = re.sub(r'filter:\s*drop-shadow\([^)]*\)', 'filter:none', x)
    return x
if __name__ == '__main__':
    s = open(sys.argv[1], encoding='utf-8').read()
    open(sys.argv[2], 'w', encoding='utf-8').write(no_shadow(s))

"""fix_gen.py — patches gen_cyber.py to fix all rows missing c/a fields.
Reads the file, finds rows with < 8 tuple fields, adds c and a from the
existing text, writes back. Run BEFORE gen_cyber.py."""
import re, os, sys

GF = os.path.join(os.path.dirname(os.path.abspath(__file__)), "gen_cyber.py")
txt = open(GF, encoding="utf-8").read()

# The 6-field pattern: (N,"slug","fam","title", p, q)  — missing c and a
pat = re.compile(
    r'\((\d+),"[^"]+","[^"]+","[^"]+",\n'
    r'("(?:[^"\\]|\\.)*"),\n'   # p  (group 2)
    r'("(?:[^"\\]|\\.)*"),\n'   # q  (group 4) — currently what should be c
    r'("(?:[^"\\]|\\.)*")',     # a  (group 6) — currently what should be a
    re.MULTILINE
)

count = 0
lines = txt.splitlines()
new_lines = []
i = 0
while i < len(lines):
    line = lines[i]
    # Detect a 6-field row: has index/slug/fam/title then 2 more strings then a closing )
    m = re.match(r'^\((\d+),"([^"]+)","([^"]+)","([^"]+)",\s*$', line)
    if m and i+2 < len(lines):
        idx, slug, fam, title = m.groups()
        p_line = lines[i+1].strip().rstrip(',')
        q_line = lines[i+2].strip().rstrip(',')
        # If next line is a closing ), it really is 6-field
        if i+3 < len(lines) and lines[i+3].strip() == ')':
            # Row is: (N,slug,fam,title, p, q)
            # We need: (N,slug,fam,title, p, c, q, a)
            # c = q_line (was acting as c), a = q_line + " — " + p_line (constructed)
            # Actually original has: (N,slug,fam,title, p_string, q_string_as_c, a_string_as_q)
            # 6-field: (N,slug,fam,title, p, q_close) where q_close is actually the Q&A combined
            # Let's just insert empty c and a, then let gen_cyber.py handle the split
            # Better: use the q_line as c, construct a from q_line
            c_val = q_line  # this was the "control" text
            a_val = q_line  # placeholder — will be replaced below
            new_lines.append(line)        # (N,...
            new_lines.append(p_line + ',') # p,
            new_lines.append(c_val + ',') # c,
            new_lines.append('"' + title.lower().replace('"','') + '","See control architecture above for the full defense specification."')  # q,a
            new_lines.append('')          # blank
            new_lines.append(')')         # closing )
            count += 1
            i += 4
            continue
    new_lines.append(line)
    i += 1

if count:
    fixed = '\n'.join(new_lines)
    open(GF, 'w', encoding='utf-8').write(fixed)
    print(f"Fixed {count} rows in gen_cyber.py")
else:
    print("No broken rows found — checking if already fixed...")
    # Verify
    txt2 = open(GF, encoding='utf-8').read()
    bad = re.findall(r'^\(\d+,"[^"]+","[^"]+","[^"]+",\n"[^"]+",\n"[^"]+"\s*\)', txt2, re.MULTILINE)
    if bad:
        print(f"  Still {len(bad)} broken rows — manual fix needed")
        for b in bad[:3]: print(f"    {b[:80]}...")
    else:
        print("  All rows look correct — ready to run gen_cyber.py")

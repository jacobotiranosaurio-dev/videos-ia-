import re, sys
# Lee la página de Shorts de un canal (guardada en HTML) y saca: id | vistas | título
html = open(sys.argv[1], encoding="utf-8").read()
pat = re.compile(r'"entityId":"shorts-shelf-item-([\w-]{11})","accessibilityText":"((?:[^"\\]|\\.)*?), ([\d.,]+) (thousand |million |)views')
mult = {"thousand ": 1e3, "million ": 1e6, "": 1}
rows = {}
for vid, title, num, m in pat.findall(html):
    rows.setdefault(vid, (int(float(num.replace(",", "")) * mult[m]), title))
for vid, (n, t) in sorted(rows.items(), key=lambda x: -x[1][0]):
    print(f"{vid}|{n}|{t}")

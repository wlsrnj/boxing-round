"""Give each script an address that changes with its content, so phones never mix old and new files."""
import hashlib, re
FILES = ("common.js", "moves.js", "day.js", "figure.js", "react.js", "rope.js", "planner.js", "lifts.js", "gym-planner.js", "record.js")
for page in ("index.html", "gym.html"):
    h = open(page, encoding="utf8").read()
    for f in FILES:
        h = re.sub('src="' + re.escape(f) + r"\?\w+", 'src="' + f + "?" + hashlib.sha1(open(f, "rb").read().replace(b"\r\n", b"\n")).hexdigest()[:8], h)
    open(page, "w", encoding="utf8", newline="\n").write(h); print(page, re.findall(r'src="(\S+?)"', h))

"""Give each script an address that changes with its content, so phones never mix old and new files."""
import hashlib, re
h = open("index.html", encoding="utf8").read()
for f in ("moves.js", "day.js", "react.js", "rope.js", "planner.js"):
    h = re.sub(re.escape(f) + r"\?\w+", f + "?" + hashlib.sha1(open(f, "rb").read()).hexdigest()[:8], h)
open("index.html", "w", encoding="utf8", newline="\n").write(h); print(re.findall(r'src="(\S+?)"', h))

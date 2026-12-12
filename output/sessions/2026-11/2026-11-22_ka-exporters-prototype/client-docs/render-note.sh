#!/bin/zsh
# Re-render client-note.md and re-apply the hand-placed disclosure panel in section 6.
cd "$(dirname "$0")"
python3 ~/.claude/skills/client-document/scripts/render_document.py client-note.md -o client-note.html >/dev/null
python3 - <<'PY'
s=open('client-note.html').read()
i=s.find('One thing to say out loud first'); j=s.find('<ul class="plain">',i); k=s.find('</ul>',j)+5
assert i>0 and 0<j-i<800
open('client-note.html','w').write(s[:j]+'<div class="disclosure">'+s[j:k]+'</div>'+s[k:])
PY

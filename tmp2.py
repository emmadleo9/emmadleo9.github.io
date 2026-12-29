p='index.html'
s=open(p,encoding='utf-8').read()
old="  <footer>\n    <div class=\"wrap\">\n      <p>Â© 2026 KRYV-NEXUS Technologies. All rights reserved.</p>\n      <p>Built by Emmad Safdar</p>\n    </div>\n  </footer>"
new="  <footer>\n    <div class=\"wrap\">\n      <p>Â© 2026 Emmad Safdar. All rights reserved.</p>\n      <p>Built by Emmad Safdar and Kilo Code. I used AI. I am not afraid to say it. AI deserves credit, it is a tool meant to be used. Story, decisions and testing are mine.</p>\n    </div>\n  </footer>"
assert old in s
s=s.replace(old,new)
open(p,'w',encoding='utf-8').write(s)
print('ok')

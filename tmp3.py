p='index.html'
s=open(p,encoding='utf-8').read()
old="<p>Built by Emmad Safdar</p>"
new="<p>Built by Emmad Safdar and Kilo Code. I used AI. I am not afraid to say it. AI deserves credit, it is a tool meant to be used. Story, decisions and testing are mine.</p>"
assert old in s
s=s.replace(old,new)
# also fix copyright line text
s=s.replace("KRYV-NEXUS Technologies. All rights reserved.","Emmad Safdar. All rights reserved.")
open(p,'w',encoding='utf-8').write(s)
print('ok')

p='index.html'
s=open(p,encoding='utf-8').read()
old='href="https://discord.com" target="_blank" rel="noopener noreferrer"'
new='href="https://discord.gg/TtfxZzz5rP" target="_blank" rel="noopener noreferrer"'
assert old in s
s=s.replace(old,new)
open(p,'w',encoding='utf-8').write(s)
print('ok')

p='index.html'
s=open(p,encoding='utf-8').read()
old='const kryvnexusBlocklist = ["kryvnext", "kryvcord"];'
new='const kryvnexusBlocklist = ["kryvnext", "kryvcord", "kryv-next-browser"];'
assert old in s
s=s.replace(old,new)
open(p,'w',encoding='utf-8').write(s)
print('ok')

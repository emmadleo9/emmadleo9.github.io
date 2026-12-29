p='index.html'
s=open(p,encoding='utf-8').read()
old='''          <article class="project-card reveal">
            <div class="project-meta">
              <span class="project-type">OSINT Dashboard</span>
              <span class="status">In Development</span>
            </div>
            <h3>Krynara-OS OSINT HUD v4.6</h3>
            <p>Tactical OSINT command dashboard: live world, weather, devices, social, AI studio, HUD system monitor.</p>
            <div class="stack-tags">
              <span class="stack-tag">TypeScript</span>
              <span class="stack-tag">OSINT</span>
              <span class="stack-tag">HUD</span>
            </div>
            <span class="project-number">PROJECT 03</span>
          </article>
'''
assert old in s
s=s.replace(old,'')
open(p,'w',encoding='utf-8').write(s)
print('ok')

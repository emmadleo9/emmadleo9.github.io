import re
p='index.html'
s=open(p,encoding='utf-8').read()

old='''            <div class="project-meta">
              <span class="project-type">Operating System</span>
              <span class="status">Concept</span>
            </div>
            <h3>Krynara OS</h3>
            <p>An experimental privacy-focused operating system concept exploring a more intentional, controlled computing environment.</p>
            <div class="stack-tags">
              <span class="stack-tag">TypeScript</span>
              <span class="stack-tag">OSINT Command OS</span>
              <span class="stack-tag">HUD System</span>
            </div>
            <a class="project-link" href="https://github.com/emmadleo9/Krynara-OS" target="_blank" rel="noopener noreferrer">View on GitHub <span class="external-arrow" aria-hidden="true"></span></a>
            <span class="project-number">PROJECT 02</span>'''
new='''            <div class="project-meta">
              <span class="project-type">Operating System</span>
              <span class="status">In Development</span>
            </div>
            <h3>Krynara OS (Pangolin Edition)</h3>
            <p>Privacy OS for old laptops and PCs. Linux 6.6.100 LTS minimal x86_64 kernel, GRUB BIOS boot passed in QEMU, booted to userspace with custom init, Buildroot rootfs, hybrid ISO, UEFI boot debugging in progress.</p>
            <div class="stack-tags">
              <span class="stack-tag">Linux 6.6.100 LTS</span>
              <span class="stack-tag">GRUB</span>
              <span class="stack-tag">Buildroot</span>
              <span class="stack-tag">QEMU</span>
            </div>
            <a class="project-link" href="https://github.com/emmadleo9/Krynara-OS" target="_blank" rel="noopener noreferrer">View on GitHub <span class="external-arrow" aria-hidden="true"></span></a>
            <span class="project-number">PROJECT 02</span>'''
assert old in s
s=s.replace(old,new)

anchor='''          <article class="project-card reveal">
            <div class="project-meta">
              <span class="project-type">Privacy Research</span>'''
new_cards='''          <article class="project-card reveal">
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
          <article class="project-card reveal">
            <div class="project-meta">
              <span class="project-type">Browser</span>
              <span class="status">In Development</span>
            </div>
            <h3>KryvNex Browser</h3>
            <p>Privacy browser fork work based on Firefox/Gecko, MozillaBuild and Mach build setup, in development.</p>
            <div class="stack-tags">
              <span class="stack-tag">Firefox/Gecko</span>
              <span class="stack-tag">MozillaBuild</span>
              <span class="stack-tag">Mach</span>
            </div>
            <span class="project-number">PROJECT 05</span>
          </article>
'''
s=s.replace(anchor,new_cards+anchor,1)

old='''            <p>Experimental Flutter VPN client for Android with manual WireGuard setup, automatic public-config discovery, and sing-box-powered three-hop routing.</p>'''
new='''            <p>Flutter VPN, Android and Windows v1.5.1. Watch / Browse / Ghost presets, 3-hop design, 3 different protocols, 3 different countries, 7-min rotation, kill switch, DNS over HTTPS, leak testing, manual and auto mode, WireGuard and sing-box. Free. Private. We Never Watch You.</p>'''
assert old in s
s=s.replace(old,new)

old='''            <p>Original research into whether a VPN alone protects identity, and how distributed volunteer networks might improve network resilience and privacy.</p>'''
new='''            <p>Original research into whether a VPN alone protects identity. Topics: DNS leaks - how DNS can deanonymize VPN users; browser fingerprinting - tracking beyond IP; MAC vs IMEI tracking - device-level identifiers. ORCID link below.</p>'''
assert old in s
s=s.replace(old,new)

open(p,'w',encoding='utf-8').write(s)
print("done")

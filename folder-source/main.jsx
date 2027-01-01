import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import Folder from './Folder.jsx';

const GH = 'https://github.com/emmadleo9/';
// Only the projects listed here appear in the folders.
const COMPANY = [
  { title: 'Krynara-OS', description: 'Privacy OS for old PCs', url: GH + 'Krynara-OS' },
  { title: 'Krynara-HUD', description: 'Local-first control screen', url: GH + 'Krynara-HUD' },
  { title: 'Kryvnox VPN', description: 'Experimental VPN client', url: GH + 'Kryvnox_VPN' },
  { title: 'KryvNex Browser', description: 'Privacy browser', url: GH + 'KryvNex-Browser' },
];
const SOLO = [
  { title: 'Privacy Research', description: 'What a VPN hides', url: GH + 'research' },
  { title: 'Portfolio', description: 'This website', url: GH + 'emmadleo9.github.io' },
  { title: 'Kryvcord', description: 'Discord Phoenix plugin platform', url: GH + 'Kryvcord' },
];

function App() {
  const solo = SOLO;
  const [small, setSmall] = useState(window.innerWidth < 700);
  useEffect(() => {
    const onResize = () => setSmall(window.innerWidth < 700);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return [['Solo', 'My solo projects', solo], ['KRYV-NEXUS', 'Company work in progress', COMPANY]].map(([label, caption, items]) => (
    <figure className="folder-slot" key={label}>
      <Folder
        label={label}
        items={items}
        size={small ? 1 : 1.15}
        layout="bloom"
        color="#14532d"
        paperColor="#0b140e"
        draggable={false}
        zoomOnClick={false}
        onItemClick={item => { window.openPage('project.html?p=' + encodeURIComponent(item.url.slice(GH.length))); }}
      />
      <figcaption>{caption}</figcaption>
    </figure>
  ));
}

createRoot(document.getElementById('projectFolders')).render(<App />);

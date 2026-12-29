const VISITOR_API = "https://kryv-visitor.emmadsafdar79.workers.dev/boot";
const bootWelcome = document.getElementById("bootWelcome");
const bootModalWelcome = document.getElementById("bootModalWelcome");
const visitorBadge = document.getElementById("visitorBadge");
const terminalVisitorBadge = document.getElementById("terminalVisitorBadge");

const formatVisitorId = (value) => {
  const numericId = Number(value);
  if (value === null || value === "" || !Number.isFinite(numericId) || numericId < 0) return null;
  return String(Math.trunc(numericId)).padStart(4, "0");
};

const showVisitorBadge = (formattedId) => {
  const label = formattedId ? `USER #${formattedId}` : "GUEST";
  if (visitorBadge) visitorBadge.textContent = label;
  if (terminalVisitorBadge) terminalVisitorBadge.textContent = label;
};

const setWelcomeText = (text) => {
  if (bootWelcome) bootWelcome.textContent = text;
  if (bootModalWelcome) bootModalWelcome.textContent = text;
};

let storedVisitorId = null;
try {
  storedVisitorId = formatVisitorId(localStorage.getItem("kryv_visitor_id"));
} catch (storageError) {
  storedVisitorId = null;
}

if (storedVisitorId) {
  setWelcomeText(`> welcome back, USER #${storedVisitorId}`);
  showVisitorBadge(storedVisitorId);
} else {
  showVisitorBadge(null);
  const visitorController = new AbortController();
  const visitorTimeout = window.setTimeout(() => visitorController.abort(), 1800);
  fetch(VISITOR_API, {
    method: "POST",
    headers: { Accept: "application/json" },
    signal: visitorController.signal,
  })
    .then((response) => {
      if (!response.ok) throw new Error(`Visitor API responded ${response.status}`);
      return response.json();
    })
    .then((data) => {
      const formattedId = formatVisitorId(data ? data.id : null);
      if (!formattedId) throw new Error("Visitor API returned no valid id");
      try {
        localStorage.setItem("kryv_visitor_id", String(Math.trunc(Number(data.id))));
      } catch (storageError) {}
      setWelcomeText(`> welcome, USER #${formattedId}`);
      showVisitorBadge(formattedId);
    })
    .catch(() => {
      setWelcomeText("> welcome, GUEST");
      showVisitorBadge(null);
    })
    .finally(() => window.clearTimeout(visitorTimeout));
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Dropdown navigation */
const navDropdown = document.getElementById("navDropdown");
const dropdownButton = navDropdown.querySelector(".dropdown-toggle");
const setDropdownOpen = (open) => {
  navDropdown.classList.toggle("open", open);
  dropdownButton.setAttribute("aria-expanded", String(open));
};

dropdownButton.addEventListener("click", () => {
  setDropdownOpen(dropdownButton.getAttribute("aria-expanded") !== "true");
});
document.addEventListener("click", (event) => {
  if (!navDropdown.contains(event.target)) setDropdownOpen(false);
});
navDropdown.querySelectorAll(".dropdown-menu a").forEach((link) => {
  link.addEventListener("click", () => setDropdownOpen(false));
});

/* Copy Email */
const EMAIL = "emmadsafdar79@gmail.com";
const copyEmail = async () => {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(EMAIL);
      return true;
    }
    throw new Error("Clipboard API unavailable");
  } catch (error) {
    const textarea = document.createElement("textarea");
    textarea.value = EMAIL;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "absolute";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch (copyError) { copied = false; }
    textarea.remove();
    return copied;
  }
};

document.querySelectorAll("[data-copy-email]").forEach((button) => {
  button.addEventListener("click", async () => {
    const copied = await copyEmail();
    const feedback = document.getElementById("copyFeedback");
    const originalText = button.textContent;
    button.textContent = copied ? "Copied ✓" : EMAIL;
    if (feedback) feedback.textContent = copied ? `Copied: ${EMAIL}` : `Copy failed — my email is ${EMAIL}`;
    window.setTimeout(() => { button.textContent = originalText; }, 2200);
  });
});

/* Scroll progress & Back to top */
const scrollProgress = document.getElementById("scrollProgress");
const backToTop = document.getElementById("backToTop");
const updateScrollUI = () => {
  const root = document.documentElement;
  const maxScroll = root.scrollHeight - root.clientHeight;
  const scrollY = root.scrollTop || document.body.scrollTop;
  scrollProgress.style.width = maxScroll > 0 ? `${(scrollY / maxScroll) * 100}%` : "0%";
  backToTop.classList.toggle("visible", scrollY > 460);
};
window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();
backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
});

/* Waitlist Mailto Form */
const waitlistForm = document.getElementById("waitlistForm");
if (waitlistForm) {
  waitlistForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const visitorEmail = document.getElementById("waitlistEmail").value.trim();
    if (!visitorEmail) return;
    const subject = encodeURIComponent("Kryvnox-VPN launch updates");
    const body = encodeURIComponent(`Please notify me about Kryvnox-VPN launches.\n\nMy email: ${visitorEmail}`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  });
}

/* Optional Boot Sequence Modal */
const bootOverlay = document.getElementById("bootOverlay");
const openBootBtn = document.getElementById("openBootBtn");
const bootCloseBtn = document.getElementById("bootCloseBtn");
const initBtn = document.getElementById("initBtn");

const setBootOpen = (open) => {
  bootOverlay.classList.toggle("open", open);
  bootOverlay.setAttribute("aria-hidden", String(!open));
  if (open) initBtn.focus();
};
openBootBtn.addEventListener("click", () => setBootOpen(true));
bootCloseBtn.addEventListener("click", () => setBootOpen(false));
bootOverlay.addEventListener("click", (event) => {
  if (event.target === bootOverlay) setBootOpen(false);
});

/* Interactive Terminal */
const terminalOutput = document.getElementById("terminalOutput");
const terminalForm = document.getElementById("terminalForm");
const terminalInput = document.getElementById("terminalInput");
const commandHistory = [];
let historyIndex = -1;

const scrollTerminal = () => { terminalOutput.scrollTop = terminalOutput.scrollHeight; };
const appendLine = (text, className) => {
  const line = document.createElement("p");
  if (className) line.className = className;
  line.textContent = text;
  terminalOutput.appendChild(line);
  scrollTerminal();
};
const appendHTMLLine = (html) => {
  const line = document.createElement("p");
  line.innerHTML = html;
  terminalOutput.appendChild(line);
  scrollTerminal();
};

const runCommand = (rawCommand) => {
  const typed = rawCommand.trim();
  const command = typed.toLowerCase();
  appendLine(`emmad@kryv-nexus:~$ ${typed}`, "echo");
  if (!command) return;
  switch (command) {
    case "clear":
      terminalOutput.textContent = "";
      return;
    case "help":
      appendLine("Available commands:\n  help ..... show this list\n  about .... who is Emmad Safdar\n  projects . selected work\n  now ...... what I am building now\n  research . privacy research direction\n  contact .. socials & links\n  email .... copy my email address\n  vpn ...... Kryvnox-VPN on GitHub\n  kryvcord . Kryvcord on GitHub\n  resume ... open my résumé\n  boot ..... open boot & audio dialog\n  whoami ... print identity\n  clear .... clear the terminal");
      break;
    case "whoami":
      appendLine("Emmad Safdar — Founder & Owner of KRYV-NEXUS Technologies.");
      break;
    case "about":
      appendLine("Indie developer and one-man company in Islamabad / Rawalpindi, Pakistan. I design, code, test, and launch fast, private tools — made in Pakistan, for Pakistan.");
      appendLine("Learning: Ethical Hacking & Red Team (TryHackMe)");
      appendHTMLLine('<a href="#about">→ Read the About section</a>');
      break;
    case "projects":
      appendLine("01 · Kryvnox-VPN — Flutter / WireGuard Android client\n02 · Kryvnara OS — privacy-focused OS concept\n03 · Kryvcord — custom Discord client mod (Vencord)\n04 · Privacy Network Research");
      appendHTMLLine('<a href="#projects">→ See selected work</a>');
      break;
    case "now":
      appendLine("Building Kryvnox-VPN · Exploring Kryvnara OS · Researching privacy beyond a VPN.");
      appendHTMLLine('<a href="#now">→ Currently building</a>');
      break;
    case "research":
      appendLine("Privacy is more than an IP address — DNS requests, fingerprinting, and network behaviour can still reveal context.");
      appendHTMLLine('<a href="#research">→ Research direction</a> · <a href="https://orcid.org/0009-0006-3514-0136" target="_blank" rel="noopener noreferrer">ORCID profile</a>');
      break;
    case "contact":
    case "socials":
    case "links":
      appendHTMLLine('<a href="#links">→ All links</a> · <a href="https://github.com/emmadleo9" target="_blank" rel="noopener noreferrer">GitHub</a> · <a href="https://www.linkedin.com/in/emmad-safdar-a907b42a6" target="_blank" rel="noopener noreferrer">LinkedIn</a> · <a href="https://www.instagram.com/cinder.walker" target="_blank" rel="noopener noreferrer">Instagram</a>');
      break;
    case "email":
      copyEmail().then((copied) => appendLine(copied ? `Copied: ${EMAIL}` : `My email is ${EMAIL}`));
      break;
    case "vpn":
    case "kryvnox":
      appendLine("Opening Kryvnox-VPN on GitHub…");
      window.open("https://github.com/emmadleo9/Kryvnox_VPN", "_blank", "noopener");
      break;
    case "kryvcord":
      appendLine("Opening Kryvcord on GitHub…");
      window.open("https://github.com/emmadleo9/Kryvcord", "_blank", "noopener");
      break;
    case "resume":
    case "cv":
      appendLine("Opening résumé…");
      window.open("resume.html", "_blank", "noopener");
      break;
    case "boot":
      appendLine("Opening boot sequence…");
      setBootOpen(true);
      break;
    case "sudo":
    case "sudo make me a sandwich":
      appendLine("[sudo] permission denied: nice try.");
      break;
    default:
      if (command.startsWith("sudo")) {
        appendLine("[sudo] permission denied: nice try.");
      } else {
        appendLine(`command not found: ${command} — type 'help' for available commands.`);
      }
  }
  while (terminalOutput.children.length > 60 && terminalOutput.firstElementChild) {
    terminalOutput.firstElementChild.remove();
  }
};

terminalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = terminalInput.value;
  if (value.trim()) {
    commandHistory.push(value.trim());
    historyIndex = commandHistory.length;
  }
  runCommand(value);
  terminalInput.value = "";
});

terminalInput.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp" && commandHistory.length) {
    event.preventDefault();
    historyIndex = Math.max(0, historyIndex - 1);
    terminalInput.value = commandHistory[historyIndex];
  } else if (event.key === "ArrowDown" && commandHistory.length) {
    event.preventDefault();
    historyIndex = Math.min(commandHistory.length, historyIndex + 1);
    terminalInput.value = historyIndex >= commandHistory.length ? "" : commandHistory[historyIndex];
  }
});

document.querySelectorAll(".command-chip").forEach((chip) => {
  chip.addEventListener("click", () => runCommand(chip.dataset.command));
});

/* Live GitHub Activity (KRYV-NEXUS only) */
const githubGrid = document.getElementById("githubGrid");
if (githubGrid && "fetch" in window) {
  const controller = "AbortController" in window ? new AbortController() : null;
  const timeoutId = controller ? window.setTimeout(() => controller.abort(), 8000) : null;
  const fetchOptions = controller ? { signal: controller.signal } : undefined;
  fetch("https://api.github.com/users/emmadleo9/repos?sort=pushed&per_page=100", fetchOptions)
    .then((response) => {
      if (timeoutId) window.clearTimeout(timeoutId);
      if (!response.ok) throw new Error(`GitHub API responded ${response.status}`);
      return response.json();
    })
    .then((repos) => {
      if (!Array.isArray(repos) || repos.length === 0) throw new Error("No repositories returned");
      const kryvnexusAllowlist = ["kryvnox_vpn", "krynara-os", "kryvcord", "emmadleo9.github.io"];
      const kryvnexusRepos = repos.filter((repo) => {
        if (repo.fork) return false;
        const repoName = String(repo.name || "").toLowerCase();
        const haystack = `${repoName} ${repo.description || ""}`.toLowerCase();
        return kryvnexusAllowlist.includes(repoName) || haystack.includes("kryv") || haystack.includes("nexus");
      });
      if (kryvnexusRepos.length === 0) {
        githubGrid.innerHTML = '<p class="github-fallback">No public KRYV-NEXUS repositories found yet — see Kryvnox-VPN on <a href="https://github.com/emmadleo9/Kryvnox_VPN" target="_blank" rel="noopener noreferrer">GitHub</a>.</p>';
        return;
      }
      githubGrid.textContent = "";
      kryvnexusRepos.slice(0, 6).forEach((repo) => {
        const card = document.createElement("article");
        card.className = "project-card repo-card";
        const meta = document.createElement("div");
        meta.className = "project-meta";
        const type = document.createElement("span");
        type.className = "project-type";
        type.textContent = "KRYV-NEXUS";
        const language = document.createElement("span");
        language.className = "stack-tag";
        language.textContent = repo.language || "Code";
        meta.append(type, language);
        const title = document.createElement("h3");
        title.textContent = String(repo.name || "Repository").replaceAll("_", "-");
        const description = document.createElement("p");
        description.className = "project-desc";
        description.textContent = repo.description || "No description yet.";
        const repoMeta = document.createElement("div");
        repoMeta.className = "repo-meta";
        const updated = document.createElement("span");
        updated.className = "stack-tag";
        const updatedDate = repo.pushed_at ? new Date(repo.pushed_at) : null;
        updated.textContent = updatedDate && !Number.isNaN(updatedDate.getTime())
          ? `Updated ${updatedDate.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`
          : "Recently updated";
        repoMeta.appendChild(updated);
        if (repo.stargazers_count > 0) {
          const stars = document.createElement("span");
          stars.className = "stack-tag";
          stars.textContent = `★ ${repo.stargazers_count}`;
          repoMeta.appendChild(stars);
        }
        const foot = document.createElement("div");
        foot.className = "project-card-foot";
        const link = document.createElement("a");
        link.className = "text-link";
        link.href = repo.html_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.innerHTML = '<span>View on GitHub</span><span aria-hidden="true">→</span>';
        foot.appendChild(link);
        card.append(meta, title, description, repoMeta, foot);
        githubGrid.appendChild(card);
      });
    })
    .catch(() => {
      if (timeoutId) window.clearTimeout(timeoutId);
      githubGrid.innerHTML = '<p class="github-fallback">Could not load live activity right now — see Kryvnox-VPN on <a href="https://github.com/emmadleo9/Kryvnox_VPN" target="_blank" rel="noopener noreferrer">GitHub</a>.</p>';
    });
}

/* Offline Music Player */
const TRACKS = [
  { title: "John Wick Mode", artist: "Le Castle Vania", src: "music/john-wick.mp3", cover: "images/john-wick.webp" },
  { title: "The Forest Spirit", artist: "Vexento", src: "music/forest-spirit.mp3", cover: "images/forest-spirit.jpg" },
  { title: "Spectre", artist: "Alan Walker", src: "music/spectre.mp3", cover: "images/spectre.jpg" },
  { title: "Mortals", artist: "Warriyo", src: "music/mortals.mp3", cover: "images/mortals.jpg" },
  { title: "Star Walkin", artist: "Lil Nas X", src: "music/star-walkin.mp3", cover: "images/star-walkin.jpg" },
];
const audioPlayer = document.getElementById("audioPlayer");
const playerCover = document.getElementById("playerCover");
const playerTitle = document.getElementById("playerTitle");
const playerArtist = document.getElementById("playerArtist");
const playerHeadLabel = document.getElementById("playerHeadLabel");
const playBtn = document.getElementById("playBtn");
const miniPlayBtn = document.getElementById("miniPlayBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const progressBar = document.getElementById("progressBar");
const volumeBar = document.getElementById("volumeBar");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("durationTime");
const playlistEl = document.getElementById("playlist");
const offlinePlayer = document.getElementById("offlinePlayer");
const playerToggle = document.getElementById("playerToggle");
const playlistButtons = [];
let currentTrack = 0;
let isSeeking = false;

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${String(secs).padStart(2, "0")}`;
};

const PLAY_SVG = '<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M2.5 1.5l8 4.5-8 4.5z"/></svg>';
const PAUSE_SVG = '<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="2" y="1.5" width="3" height="9" rx="0.5"/><rect x="7" y="1.5" width="3" height="9" rx="0.5"/></svg>';
const CHEV_UP_SVG = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 10l4-4 4 4"/></svg>';
const CHEV_DOWN_SVG = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';

const updatePlayIcon = () => {
  const iconMarkup = audioPlayer.paused ? PLAY_SVG : PAUSE_SVG;
  playBtn.innerHTML = iconMarkup;
  miniPlayBtn.innerHTML = iconMarkup;
  offlinePlayer.classList.toggle("is-playing", !audioPlayer.paused);
  playerHeadLabel.textContent = audioPlayer.paused
    ? TRACKS[currentTrack].title
    : `Playing · ${TRACKS[currentTrack].title}`;
};

const loadTrack = (index, autoplay) => {
  currentTrack = (index + TRACKS.length) % TRACKS.length;
  const track = TRACKS[currentTrack];
  audioPlayer.src = track.src;
  playerCover.src = track.cover;
  playerCover.alt = `${track.title} cover`;
  playerTitle.textContent = track.title;
  playerArtist.textContent = track.artist;
  progressBar.value = "0";
  currentTimeEl.textContent = "0:00";
  durationEl.textContent = "0:00";
  playlistButtons.forEach((button, i) => {
    button.classList.toggle("active", i === currentTrack);
    if (i === currentTrack) {
      button.setAttribute("aria-current", "true");
    } else {
      button.removeAttribute("aria-current");
    }
  });
  if (autoplay) audioPlayer.play().catch(() => {});
  updatePlayIcon();
};

TRACKS.forEach((track, index) => {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", `Play ${track.title} by ${track.artist}`);
  const cover = document.createElement("img");
  cover.src = track.cover;
  cover.alt = "";
  cover.width = 68;
  cover.height = 68;
  cover.loading = "lazy";
  const meta = document.createElement("span");
  meta.className = "pl-meta";
  const title = document.createElement("strong");
  title.textContent = track.title;
  const artist = document.createElement("span");
  artist.textContent = track.artist;
  meta.append(title, artist);
  button.append(cover, meta);
  button.addEventListener("click", () => loadTrack(index, true));
  item.appendChild(button);
  playlistEl.appendChild(item);
  playlistButtons.push(button);
});

const togglePlay = () => {
  if (audioPlayer.paused) {
    audioPlayer.play().catch(() => {});
  } else {
    audioPlayer.pause();
  }
};

playBtn.addEventListener("click", togglePlay);
miniPlayBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", () => loadTrack(currentTrack + 1, true));
prevBtn.addEventListener("click", () => {
  if (audioPlayer.currentTime > 3) {
    audioPlayer.currentTime = 0;
    audioPlayer.play().catch(() => {});
  } else {
    loadTrack(currentTrack - 1, true);
  }
});
audioPlayer.addEventListener("ended", () => loadTrack(currentTrack + 1, true));
audioPlayer.addEventListener("play", updatePlayIcon);
audioPlayer.addEventListener("pause", updatePlayIcon);
audioPlayer.addEventListener("error", updatePlayIcon);
audioPlayer.addEventListener("loadedmetadata", () => {
  durationEl.textContent = formatTime(audioPlayer.duration);
});
audioPlayer.addEventListener("timeupdate", () => {
  if (isSeeking) return;
  currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
  if (audioPlayer.duration) {
    progressBar.value = String(Math.round((audioPlayer.currentTime / audioPlayer.duration) * 1000));
  }
});
progressBar.addEventListener("input", () => {
  if (!audioPlayer.duration) return;
  isSeeking = true;
  audioPlayer.currentTime = (Number(progressBar.value) / 1000) * audioPlayer.duration;
  currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
});
progressBar.addEventListener("change", () => { isSeeking = false; });
volumeBar.addEventListener("input", () => {
  audioPlayer.volume = Number(volumeBar.value) / 100;
});

const setPlayerCollapsed = (collapsed) => {
  offlinePlayer.classList.toggle("collapsed", collapsed);
  playerToggle.setAttribute("aria-expanded", String(!collapsed));
  playerToggle.setAttribute("aria-label", collapsed ? "Expand player" : "Collapse player");
  playerToggle.innerHTML = collapsed ? CHEV_UP_SVG : CHEV_DOWN_SVG;
};
playerToggle.addEventListener("click", () => {
  setPlayerCollapsed(!offlinePlayer.classList.contains("collapsed"));
});

initBtn.addEventListener("click", () => {
  setPlayerCollapsed(false);
  audioPlayer.play().catch(() => {});
  setBootOpen(false);
});

/* Escape key closes dropdown or boot modal */
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (bootOverlay.classList.contains("open")) {
    setBootOpen(false);
    openBootBtn.focus();
  } else if (dropdownButton.getAttribute("aria-expanded") === "true") {
    setDropdownOpen(false);
    dropdownButton.focus();
  }
});

audioPlayer.volume = Number(volumeBar.value) / 100;
loadTrack(0, false);
setPlayerCollapsed(true);

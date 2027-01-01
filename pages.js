// Opens project, story and resume pages on top of the home page, so the music keeps playing.
(function () {
  let frame = null;
  const remove = () => {
    if (!frame) return;
    frame.remove();
    frame = null;
    document.documentElement.style.overflow = "";
  };
  const close = () => history.back();
  window.openPage = (url) => {
    remove();
    frame = document.createElement("iframe");
    frame.id = "pageOverlay";
    frame.title = "Page";
    frame.src = url;
    frame.addEventListener("load", () => {
      const doc = frame && frame.contentDocument;
      if (!doc) return;
      doc.addEventListener("click", (e) => {
        const a = e.target.closest("a");
        const href = a && a.getAttribute("href");
        if (href && (href.startsWith("javascript:history") || href.startsWith("index.html") || href === "/")) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      }, true);
      doc.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    });
    document.body.append(frame);
    document.documentElement.style.overflow = "hidden";
    history.pushState({ overlay: true }, "");
  };
  window.addEventListener("popstate", remove);
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="project.html"], a[href^="story.html"], a[href^="resume.html"]');
    if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    window.openPage(a.getAttribute("href"));
  });
})();

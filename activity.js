(function () {
  const section = document.getElementById("activity");
  if (!section) return;
  const shade = { NONE: "#0f1a12", FIRST_QUARTILE: "#14532d", SECOND_QUARTILE: "#1f7a45", THIRD_QUARTILE: "#4ade80", FOURTH_QUARTILE: "#b7ffd2" };
  fetch("activity.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((data) => {
      const calendar = data.contributionCalendar;
      document.getElementById("activityStats").textContent =
        calendar.totalContributions + " contributions · " + data.totalCommitContributions + " commits · " +
        data.totalPullRequestContributions + " pull requests in the last year";
      const graph = document.getElementById("activityGraph");
      graph.style.gridTemplateRows = "18px repeat(7, 12px)";
      graph.style.gridTemplateColumns = "28px";
      const label = (text, column, row) => {
        const el = document.createElement("span");
        el.textContent = text;
        el.style.cssText = "font-size:10px;line-height:12px;white-space:nowrap;color:var(--muted);grid-column:" + column + ";grid-row:" + row;
        graph.append(el);
      };
      ["Mon", "Wed", "Fri"].forEach((name, n) => label(name, 1, n * 2 + 3));
      let month = -1, lastColumn = -9;
      calendar.weeks.forEach((week, i) => {
        const first = new Date(week.contributionDays[0].date + "T00:00:00Z");
        if (first.getUTCMonth() !== month && i - lastColumn > 2 && i < calendar.weeks.length - 1) {
          month = first.getUTCMonth();
          lastColumn = i;
          label(first.toLocaleString("en", { month: "short", timeZone: "UTC" }), i + 2, 1);
        }
        week.contributionDays.forEach((day) => {
          const cell = document.createElement("i");
          cell.style.gridColumn = i + 2;
          cell.style.gridRow = new Date(day.date + "T00:00:00Z").getUTCDay() + 2;
          cell.style.background = shade[day.contributionLevel] || shade.NONE;
          cell.title = day.date + ": " + day.contributionCount;
          cell.style.setProperty("--d", (i * 25 + graph.children.length % 7 * 30) + "ms");
          graph.append(cell);
        });
      });
      const list = document.getElementById("activityRecent");
      (data.recent || []).forEach((commit) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = commit.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = commit.repo;
        item.append(link, " — " + commit.message + " · " + new Date(commit.date).toLocaleDateString());
        list.append(item);
      });
      section.hidden = false;
      graph.scrollLeft = graph.scrollWidth;
      new IntersectionObserver((entries, watch) => {
        if (!entries[0].isIntersecting) return;
        graph.classList.add("show");
        watch.disconnect();
      }).observe(graph);
    })
    .catch(() => {});
})();
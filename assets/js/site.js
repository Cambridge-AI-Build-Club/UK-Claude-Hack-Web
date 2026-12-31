/* Everything the pages do. Settings live in config.js, so there should be no need to edit this. */
(function () {
  "use strict";

  const site = Object.assign({ applications: "soon", socialLinks: [] }, window.SITE);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Settings: swap placeholders for the real thing */

  const link = (href, text) => {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    return a;
  };

  all("[data-fill]").forEach((el) => {
    const key = el.dataset.fill;
    const value = site[key];
    if (!value || !value.length) return;
    if (key === "socialLinks") {
      const parts = value.flatMap((s, i) => (i ? [", ", link(s.link, s.name)] : [link(s.link, s.name)]));
      el.replaceWith(...parts);
    } else if (key.endsWith("Email")) {
      el.replaceWith(link("mailto:" + value, value));
    } else {
      const a = link(value, el.dataset.text);
      if (el.matches(".slot")) a.className = "button";
      el.replaceWith(a);
    }
  });

  const state = ["soon", "open", "closed"].includes(site.applications) ? site.applications : "soon";

  all("[data-cta]").forEach((el) => {
    if (state === "soon") {
      el.textContent = "Register interest";
      if (site.registerInterestForm) el.href = site.registerInterestForm;
    } else if (state === "open") {
      el.textContent = "Apply now";
    } else {
      el.textContent = "Applications closed";
      el.removeAttribute("href");
      el.setAttribute("aria-disabled", "true");
    }
  });

  all("[data-when]").forEach((el) => {
    el.hidden = !el.dataset.when.split(" ").includes(state);
  });

  /* The application form only unlocks once people can read how their details are used */

  const form = document.querySelector("[data-form]");
  if (form && state === "open") {
    const missing = ["applicationEndpoint", "privacyNotice", "codeOfConduct"].filter((k) => !site[k]);
    if (missing.length) {
      console.warn("The application form is still locked. Fill in config.js: " + missing.join(", "));
    } else {
      form.action = site.applicationEndpoint;
      form.querySelector("fieldset").disabled = false;
      document.querySelector("[data-lock]").hidden = true;
    }
  }

  /* Top bar */

  const top = document.querySelector("[data-top]");
  const menu = document.querySelector("[data-menu]");
  const nav = document.getElementById("menu");
  const opening = document.querySelector("[data-hero], .banner");

  const toggle = (open) => {
    menu.setAttribute("aria-expanded", String(open));
    menu.textContent = open ? "Close" : "Menu";
    nav.classList.toggle("is-open", open);
  };
  if (menu) {
    menu.addEventListener("click", () => toggle(menu.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", (e) => e.target.closest("a") && toggle(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
        toggle(false);
        menu.focus();
      }
    });
  }
  if (top && opening) {
    new IntersectionObserver(([entry]) => top.classList.toggle("is-stuck", !entry.isIntersecting), { rootMargin: "-80px 0px 0px" }).observe(opening);
  }

  /* Sun and moon beside the schedule: degrees above the horizon at each hour, London, 20-21 March 2027 */

  const arcs = {
    saturday: {
      sun: [[8, 16.9], [9, 25], [10, 31.7], [11, 36.4], [12, 38.3], [13, 37.2], [14, 33.2], [15, 27], [16, 19.2], [17, 10.5], [18, 1.5]],
      moon: [[19, 25.3], [20, 32.9], [21, 39], [22, 42.9], [23, 43.8], [24, 41.5]],
    },
    sunday: {
      sun: [[7, 8.3], [8, 17.2], [9, 25.4], [10, 32.1], [11, 36.8], [12, 38.7], [13, 37.6], [14, 33.6], [15, 27.3], [16, 19.5]],
      // Midnight is already at the foot of Saturday
      moon: [[1, 36.5], [2, 29.5], [3, 21.3], [4, 12.4], [5, 3.3]],
    },
  };
  Object.entries(arcs).forEach(([day, paths]) => {
    const panel = document.querySelector(".day--" + day);
    if (!panel) return;
    const arc = document.createElement("div");
    arc.className = "day__arc";
    arc.setAttribute("aria-hidden", "true");
    Object.entries(paths).forEach(([body, points]) =>
      points.forEach(([at, up]) => {
        const dot = document.createElement("i");
        dot.className = "is-" + body;
        dot.style.setProperty("--at", at);
        dot.style.setProperty("--up", up);
        arc.append(dot);
      })
    );
    panel.prepend(arc);
  });

  /* Opening picture */

  const hero = document.querySelector("[data-hero]");
  if (!hero) return;
  const hours = hero.querySelector("[data-hours]");
  const labels = hours.querySelector(".hours__labels");
  const [time, note] = hours.querySelector(".hours__card").children;
  const text = hero.querySelector(".hero__text");
  const COUNT = 24;
  const events = { 11: "Hacking starts", 14: "Talks", 19: "Dinner", 21: "Games", 32: "Breakfast" };

  const clock = (i) => String((11 + i) % 24).padStart(2, "0") + ":00";
  const day = (i) => (11 + i < 24 ? "Saturday" : "Sunday");
  const left = (i) => (COUNT - i === 1 ? "1 hour left" : COUNT - i + " hours left");
  const what = (i) => (events[11 + i] ? events[11 + i] + ", " + left(i) : left(i));

  for (let i = 0; i < COUNT; i++) {
    const s = document.createElement("span");
    s.textContent = clock(i).slice(0, 2);
    labels.append(s);
  }

  let view = null;
  let current = null;

  const choose = (i) => {
    if (i === current) return;
    current = i;
    hours.classList.toggle("is-on", i !== null);
    if (i !== null) {
      time.textContent = clock(i);
      note.textContent = day(i) + ". " + what(i);
      hours.style.setProperty("--x", ((i + 0.5) / COUNT) * 100 + "%");
      hours.setAttribute("aria-valuenow", i);
      hours.setAttribute("aria-valuetext", day(i) + " " + clock(i) + ". " + what(i) + ".");
    }
    if (view) view.show(i);
  };

  const under = (e) => {
    const box = hours.getBoundingClientRect();
    return Math.min(COUNT - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * COUNT)));
  };

  // A mouse picks the hour it is over. A finger taps an hour or drags sideways, so scrolling past does nothing.
  let press = null;
  hours.addEventListener("pointerdown", (e) => {
    press = { type: e.pointerType, x: e.clientX, chosen: current, dragging: false };
  });
  hours.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") return choose(under(e));
    if (!press) return;
    if (Math.abs(e.clientX - press.x) > 8) press.dragging = true;
    if (press.dragging) choose(under(e));
  });
  hours.addEventListener("click", (e) => {
    if (!press || press.type === "mouse" || press.dragging) return;
    choose(under(e) === press.chosen ? null : under(e));
  });
  hours.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse" && !hours.matches(":focus-visible")) choose(null);
  });
  document.addEventListener("pointerdown", (e) => {
    if (current !== null && !hours.contains(e.target)) choose(null);
  });
  hours.addEventListener("keydown", (e) => {
    const from = current === null ? Number(hours.getAttribute("aria-valuenow")) : current;
    const to = { ArrowRight: from + 1, ArrowUp: from + 1, ArrowLeft: from - 1, ArrowDown: from - 1, PageUp: from + 6, PageDown: from - 6, Home: 0, End: COUNT - 1 }[e.key];
    if (e.key === "Escape") choose(null);
    if (to === undefined) return;
    e.preventDefault();
    choose(Math.min(COUNT - 1, Math.max(0, to)));
  });
  hours.addEventListener("focus", () => hours.matches(":focus-visible") && choose(Number(hours.getAttribute("aria-valuenow"))));
  hours.addEventListener("blur", () => choose(null));

  const start = () => {
    try {
      view = window.Billingsgate.open(hero.querySelector("canvas"), {
        still: calm,
        // The building fills whatever is left under the words
        place: () => ({ width: hero.clientWidth, height: hero.clientHeight, top: text.offsetTop + text.offsetHeight + 16, foot: labels.offsetHeight }),
        placed: ({ bay, deck }) => hours.style.setProperty("--hours-top", Math.max(text.offsetTop + text.offsetHeight, deck - bay * 6.4) + "px"),
      });
    } catch (error) {
      console.warn("The opening picture could not start, so a still image is shown.", error);
    }
    if (!view) {
      hero.classList.add("is-flat");
      hours.style.display = "none";
      return;
    }
    view.play();

    let width = hero.clientWidth;
    let height = hero.clientHeight;
    let waiting = 0;
    new ResizeObserver(() => {
      if (hero.clientWidth === width && hero.clientHeight === height) return;
      width = hero.clientWidth;
      height = hero.clientHeight;
      cancelAnimationFrame(waiting);
      waiting = requestAnimationFrame(() => view.resize());
    }).observe(hero);

    // Rest when nobody is looking
    let seen = true;
    const attend = () => (seen && !document.hidden ? view.play() : view.pause());
    new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (!seen) choose(null);
      attend();
    }).observe(hero);
    document.addEventListener("visibilitychange", attend);
  };

  // Wait for the headline's typeface, because the building is sized to fit beneath it
  Promise.race([document.fonts ? document.fonts.load('700 100px "Truculenta"') : null, new Promise((r) => setTimeout(r, 1200))]).then(start, start);
})();

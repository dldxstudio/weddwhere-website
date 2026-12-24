(() => {
  const nav = document.querySelector(".nav");
  const dark = document.querySelector("[data-vow]");
  const onNav = () => {
    nav.classList.toggle("stuck", window.scrollY > 12);
    // Over the dark rings section, the bar goes dark too.
    const r = dark && dark.getBoundingClientRect();
    nav.classList.toggle("night", Boolean(r) && r.top < 30 && r.bottom > 30);
  };
  window.addEventListener("scroll", onNav, { passive: true });
  onNav();

  if (!document.documentElement.classList.contains("motion")) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  /** 0 to 1 as k moves from a to b. */
  const span = (k, a, b) => clamp((k - a) / (b - a));

  /* Simple fade-up for ordinary blocks */
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
    { rootMargin: "0px 0px -8% 0px" }
  );
  $$(".rise").forEach((el) => io.observe(el));

  /* Scroll scenes. Each draws itself from k: screens scrolled past its start. */
  const scenes = [];
  const scene = (el, pin, draw) => scenes.push({ el, pin, draw, k: null });
  const wide = window.matchMedia("(min-width: 860px)");

  /** Moves a venue page's photos to position n (0 is the first photo). */
  const swipe = (screen, n) => {
    $(".gal", screen).style.transform = `translate3d(${(-100 * n).toFixed(2)}%, 0, 0)`;
    $$(".dots s", screen).forEach((d, i) => d.classList.toggle("on", i === Math.round(n)));
  };

  /** Scrolls a venue page down by t (0 is the top, 1 shows its last section). */
  const scrollPage = (screen, t) => {
    const page = $(".v-in", screen);
    const room = Math.max(0, page.offsetHeight - screen.clientHeight);
    page.style.transform = `translate3d(0, ${(-room * t).toFixed(1)}px, 0)`;
  };

  const stage = $("[data-stage]");
  if (stage) {
    const wrap = $(".phone-wrap", stage);
    const hero = $(".hero-copy", stage);
    const beats = $$(".beat", stage);
    const [home, quiz, results, venue, saved] = $$(".screen", stage);
    const [budget, guests] = $$(".q", quiz);

    scene(stage, $(".stage-pin", stage), (k, pin) => {
      const w = pin.clientWidth;
      const h = pin.clientHeight;
      const up = ease(span(k, 0, 0.9));
      const toA = ease(span(k, 0.85, 1.45));
      const toQuiz = ease(span(k, 2.3, 2.95));
      const toResults = ease(span(k, 3.8, 4.25));
      const toVenue = ease(span(k, 5.0, 5.65));
      const toSaved = ease(span(k, 6.4, 7.05));

      // Phone: rises flat from the fold, then glides from side to side.
      const centred = (h - wrap.offsetHeight) / 2 + 22;
      const heroTop = Math.max(hero.offsetTop + hero.offsetHeight + 44, h * 0.5);
      const rest = wide.matches ? centred : Math.max(250, h * 0.36);
      const shift = wide.matches ? Math.min(w * 0.21, 290) : 0;
      const side = toA - toQuiz * 2 + toVenue * 2 - toSaved * 2; // 0, 1, -1, 1, -1
      const turn = wide.matches
        ? Math.sin(Math.PI * span(k, 2.3, 2.95)) - Math.sin(Math.PI * span(k, 5.0, 5.65)) + Math.sin(Math.PI * span(k, 6.4, 7.05))
        : 0;
      wrap.style.transform =
        `translate3d(calc(-50% + ${(side * shift).toFixed(1)}px), ${mix(heroTop, rest, up).toFixed(1)}px, 0) perspective(1500px) ` +
        `rotateX(${mix(26, 0, up).toFixed(2)}deg) rotateY(${(turn * 16).toFixed(2)}deg) scale(${mix(0.9, 1, up).toFixed(4)})`;

      const gone = span(k, 0.12, 0.6);
      hero.style.opacity = 1 - gone;
      hero.style.transform = `translate3d(0, ${(-Math.max(0, k) * h * 0.28).toFixed(1)}px, 0) scale(${1 - gone * 0.06})`;
      hero.style.visibility = gone === 1 ? "hidden" : "";

      const windows = [
        [1.1, 1.5, 2.2, 2.5],
        [2.65, 3.0, 3.7, 3.95],
        [3.98, 4.28, 4.9, 5.2],
        [5.35, 5.7, 6.3, 6.6],
        [6.75, 7.1, 99, 100],
      ];
      beats.forEach((b, i) => {
        const [a, c, d, e] = windows[i];
        const enter = ease(span(k, a, c));
        const leave = ease(span(k, d, e));
        const seen = enter * (1 - leave);
        b.style.opacity = seen;
        b.style.setProperty("--y", `${((1 - enter) * 44 - leave * 44).toFixed(1)}px`);
        b.style.visibility = seen === 0 ? "hidden" : "";
      });

      // Inside the phone: Start matching is tapped, then each screen slides over the last.
      home.classList.toggle("tap", k > 2.05 && k < 2.4);
      const slide = (el, enter, leave) => {
        el.style.transform = `translate3d(${((1 - enter) * 101 - leave * 28).toFixed(2)}%, 0, 0)`;
        el.style.visibility = enter === 0 || leave === 1 ? "hidden" : "visible";
      };
      slide(home, 1, toQuiz);
      slide(quiz, toQuiz, toResults);
      slide(results, toResults, toVenue);
      slide(venue, toVenue, toSaved);
      slide(saved, toSaved, 0);

      // The quiz answers itself, then the match appears.
      const next = ease(span(k, 3.22, 3.42));
      budget.classList.toggle("picked", k > 3.04);
      guests.classList.toggle("picked", k > 3.55);
      guests.style.opacity = next;
      guests.style.setProperty("--in", `${((1 - next) * 8).toFixed(2)}%`);
      results.classList.toggle("shown", k > 4.1);
      swipe(venue, ease(span(k, 5.66, 5.86)));
      scrollPage(venue, ease(span(k, 5.92, 6.34)));
      saved.classList.toggle("hearts", k > 7);
    });
  }

  const say = $("[data-say]");
  if (say) {
    const text = $(".say-text", say);
    const plain = text.textContent.trim();
    $$("span", text).forEach((line) => {
      line.setAttribute("aria-hidden", "true");
      line.innerHTML = line.textContent.split(" ").map((t) => `<span class="w">${t}</span>`).join(" ");
    });
    text.insertAdjacentHTML("afterbegin", `<span class="vh">${plain}</span>`);
    const spans = $$(".w", text);
    scene(say, $(".say-pin", say), (k) => {
      const p = span(k, -0.45, 0.8) * (spans.length + 2);
      spans.forEach((s, i) => (s.style.opacity = mix(0.14, 1, clamp((p - i) / 2))));
    });
  }

  const vow = $("[data-vow]");
  if (vow) {
    const panel = $(".vow-panel", vow);
    const left = $$(".r-left", vow);
    const right = $$(".r-right", vow);
    const gem = $(".r-gem", vow);
    const spark = $(".r-spark", vow);
    const copy = $(".vow-copy", vow);
    scene(vow, $(".vow-pin", vow), (k, pin) => {
      // The dark panel opens from a rounded card to the full screen.
      const shut = 1 - ease(span(k, -0.75, 0.15));
      const inset = shut * Math.min(pin.clientWidth * 0.09, 130);
      panel.style.clipPath = `inset(${(inset * 0.5).toFixed(1)}px ${inset.toFixed(1)}px round ${(shut * 56).toFixed(1)}px)`;
      // The two rings come together, then the stone drops in.
      const far = Math.pow(1 - span(k, -0.35, 0.8), 3) * 62;
      left.forEach((g) => g.setAttribute("transform", `translate(${(-far).toFixed(2)} 0)`));
      right.forEach((g) => g.setAttribute("transform", `translate(${far.toFixed(2)} 0)`));
      const drop = ease(span(k, 0.7, 1.05));
      gem.setAttribute("transform", `translate(0 ${(-(1 - drop) * 22).toFixed(2)})`);
      gem.style.opacity = drop;
      const pop = ease(span(k, 1.0, 1.2));
      spark.style.opacity = pop;
      spark.style.transform = `scale(${mix(0.6, 1, pop)})`;
      const c = ease(span(k, 0.85, 1.25));
      copy.style.opacity = c;
      copy.style.transform = `translate3d(0, ${((1 - c) * 36).toFixed(1)}px, 0)`;
    });
  }

  const build = $("[data-build]");
  if (build) {
    const items = $$(".build-copy li", build);
    const [venuePage, spacePage] = $$(".screen", build);
    const page = $(".v-in", venuePage);
    const room = $("[data-tap]", venuePage);
    const back = $(".sp-back", spacePage);
    // Each part of the page fades in on its step (data-blk is the step number).
    const blocks = $$(".blk", venuePage);
    const spacesMark = $('[data-at="spaces"]', venuePage);
    // Step i starts when k reaches 0.5 * i - 0.175.
    const step = (i, from, to) => ease(span(k0, 0.5 * i + from, 0.5 * i + to));
    let k0 = 0;
    scene(build, $(".build-pin", build), (k) => {
      k0 = k;
      const n = Math.floor(k / 0.5 + 0.35);
      items.forEach((li, i) => {
        li.classList.toggle("on", i <= n);
        li.classList.toggle("now", i === clamp(n, 0, items.length - 1));
      });
      blocks.forEach((b) => b.classList.toggle("show", +b.dataset.blk <= n));
      swipe(venuePage, ease(span(k, -0.2, -0.06)) + ease(span(k, 0.0, 0.14)));

      // Venue page scroll: photos and about fit on the first screen, the spaces
      // rise into view, then the page ends on dining and contact.
      const max = Math.max(0, page.offsetHeight - venuePage.clientHeight);
      const spaces = clamp(spacesMark.offsetTop - venuePage.clientHeight * 0.3, 0, max);
      let y = spaces * step(2, -0.3, -0.1);
      y += (max - spaces) * step(4, -0.2, -0.05);
      page.style.transform = `translate3d(0, ${(-y).toFixed(1)}px, 0)`;

      // Packages: tap the first room, its page slides in, then back out for dining.
      room.classList.toggle("tap", k > 1.13 && k < 1.27);
      back.classList.toggle("tap", k > 1.66 && k < 1.74);
      const open = step(3, -0.25, -0.12) * (1 - step(4, -0.3, -0.18));
      spacePage.style.transform = `translate3d(${((1 - open) * 101).toFixed(2)}%, 0, 0)`;
      spacePage.style.visibility = open === 0 ? "hidden" : "visible";
      venuePage.style.transform = `translate3d(${(-open * 28).toFixed(2)}%, 0, 0)`;
    });
  }

  /* About page photo: opens from a small card to full width. */
  const grow = $("[data-grow]");
  if (grow) {
    const figure = $("figure", grow);
    const img = $("img", grow);
    scene(grow, document.documentElement, (k) => {
      const t = ease(span(k, -0.85, -0.1));
      figure.style.transform = `scale(${mix(0.72, 1, t).toFixed(4)})`;
      img.style.transform = `scale(${mix(1.25, 1, t).toFixed(4)})`;
    });
  }

  /* One loop for every scene, with a little easing so a mouse wheel feels smooth. */
  let raf = 0;
  let jump = true;
  const tick = () => {
    raf = 0;
    let moving = false;
    const boxes = scenes.map((s) => [s.el.getBoundingClientRect(), s.pin.clientHeight]);
    scenes.forEach((s, i) => {
      const [r, h] = boxes[i];
      const target = clamp(-r.top / h, -1.2, r.height / h + 0.2);
      let k = s.k === null || jump ? target : s.k + (target - s.k) * 0.16;
      if (Math.abs(target - k) < 0.0008) k = target;
      else moving = true;
      if (k !== s.k || jump) s.draw(k, s.pin);
      s.k = k;
    });
    jump = false;
    if (moving) ask();
  };
  const ask = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const redraw = () => {
    jump = true;
    ask();
  };
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", redraw);
  if (document.fonts) document.fonts.ready.then(redraw);
  tick();
})();

// Catch me up — interactive prototype (speculative concept, not affiliated with ESPN/NBA)
(() => {
  const CARD_MS = 7000;   // auto-advance time per recap card
  const CLIP_MS = 12000;  // simulated highlight length

  const moments = [
    { tag: "Q1 2:10 · Fast start", title: "Lakers open the game on a 12–0 run",
      body: "The Lakers hit their first five shots while the Warriors missed seven straight to start the game.",
      score: ["12", "0"], img: "assets/clip1.jpg", pos: "62% 50%" },
    { tag: "Q2 4:31 · Momentum swing", title: "Warriors go on a 14–2 run to take the lead",
      body: "Three straight threes erased an 8-point deficit before halftime. The Lakers called two timeouts but couldn’t stop the run.",
      score: ["48", "50"], img: "assets/clip2.jpg", pos: "38% 40%" },
    { tag: "Q3 5:47 · Big play", title: "A chase-down block saves the Warriors’ lead",
      body: "The Lakers were about to cut it to one before a chase-down block led to a fast-break three.",
      score: ["70", "74"], img: "assets/clip3.jpg", pos: "62% 50%" },
    { tag: "Q3 0:01 · Buzzer beater", title: "A half-court heave puts the Warriors up 6",
      body: "The Warriors closed the third quarter with a 47-foot buzzer beater to lead 82–76.",
      score: ["76", "82"], img: "assets/clip4.jpg", pos: "38% 40%" },
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const screens = Object.fromEntries($$(".screen").map(s => [s.dataset.screen, s]));
  const closeBtn = $("#closeBtn");
  const track = $("#track"), progress = $("#progress"), recapEl = screens.recap;
  let current = "live", index = 0, timer = null, history = [];

  // ---------- Navigation ----------
  function go(name, { push = true } = {}) {
    if (name === current) return;
    if (push) history.push(current);
    screens[current].classList.remove("is-active");
    screens[name].classList.add("is-active");
    current = name;
    closeBtn.hidden = name === "live";
    if (name === "recap") startCard(); else stopCard();
    if (name === "playing") startClip(); else stopClip();
    screens[name].scrollTop = 0;
  }
  function back() { go(history.pop() || "live", { push: false }); }
  function home() { history = []; go("live", { push: false }); }

  // ---------- Recap cards ----------
  function fallbackImg(url) { return `url('${url}'), url('assets/live.jpg')`; }
  track.innerHTML = moments.map((m, i) => `
    <article class="card" aria-roledescription="slide" aria-label="${i + 1} of ${moments.length}">
      <span class="eyebrow stagger">${i + 1} of ${moments.length} · ${m.tag}</span>
      <h2 class="stagger">${m.title}</h2>
      <button class="clip stagger" data-i="${i}" aria-label="Watch the play">
        <div class="media-img" style="--img:${fallbackImg(m.img)};--pos:${m.pos}"></div>
        <span class="play-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>
        <span class="clip-label">Watch the play · 0:12</span>
      </button>
      <p class="stagger">${m.body}</p>
      <span class="score-mini stagger">LAL <b>${m.score[0]}</b> · GSW <b>${m.score[1]}</b></span>
    </article>`).join("");
  progress.innerHTML = moments.map((_, i) => `<span class="seg" data-i="${i}" title="Moment ${i + 1}"><i></i></span>`).join("");

  function render() {
    track.style.transform = `translateX(${-index * 100}%)`;
    $$(".card", track).forEach((c, i) => c.classList.toggle("is-current", i === index));
    $$(".seg", progress).forEach((s, i) => {
      s.classList.toggle("done", i < index);
      s.classList.remove("current");
      if (i === index) { void s.offsetWidth; s.classList.add("current"); }
    });
    progress.setAttribute("aria-valuenow", index + 1);
    $("#nextBtn").textContent = index === moments.length - 1 ? "Finish" : "Next";
  }
  let remaining = CARD_MS, startedAt = 0;
  function startCard() {
    stopCard();
    recapEl.classList.remove("paused");
    progress.style.setProperty("--dur", CARD_MS + "ms");
    render();
    startedAt = Date.now(); remaining = CARD_MS;
    timer = setTimeout(next, CARD_MS);
  }
  function stopCard() { clearTimeout(timer); timer = null; }
  function next() { index < moments.length - 1 ? (index++, startCard()) : (index = 0, go("done")); }
  function prev() { if (index > 0) { index--; startCard(); } }

  // Hold to pause (like stories)
  const vp = $("#viewport");
  function pause() { if (current !== "recap" || recapEl.classList.contains("paused")) return; stopCard(); remaining -= Date.now() - startedAt; recapEl.classList.add("paused"); }
  function resume() { if (!recapEl.classList.contains("paused")) return; recapEl.classList.remove("paused"); startedAt = Date.now(); timer = setTimeout(next, Math.max(remaining, 300)); }

  // Swipe
  let dragX = null, dragged = 0;
  vp.addEventListener("pointerdown", e => { dragX = e.clientX; dragged = 0; pause(); track.classList.add("dragging"); });
  window.addEventListener("pointermove", e => {
    if (dragX === null) return;
    dragged = e.clientX - dragX;
    track.style.transform = `translateX(calc(${-index * 100}% + ${dragged}px))`;
  });
  window.addEventListener("pointerup", () => {
    if (dragX === null) return;
    track.classList.remove("dragging"); dragX = null;
    if (dragged < -60) next(); else if (dragged > 60 && index > 0) prev(); else { render(); resume(); }
  });

  // ---------- Playing ----------
  let clipStart = 0, clipElapsed = 0, raf = null, clipMoment = 0;
  const playing = screens.playing;
  function openClip(i) {
    clipMoment = i; clipElapsed = 0;
    $("#playerImg").style.setProperty("--img", fallbackImg(moments[i].img));
    $("#playerImg").style.setProperty("--pos", moments[i].pos);
    $("#playTitle").textContent = moments[i].tag.split(" · ")[1];
    $("#playCaption").textContent = moments[i].title + ".";
    go("playing");
  }
  function paint(t) {
    const p = Math.min(t / CLIP_MS, 1);
    $("#scrubFill").style.width = p * 100 + "%";
    $("#scrubKnob").style.left = p * 100 + "%";
    $("#tNow").textContent = "0:" + String(Math.floor(p * 12)).padStart(2, "0");
    return p;
  }
  function tick() {
    const t = clipElapsed + (Date.now() - clipStart);
    const p = Math.min(t / CLIP_MS, 1);
    $("#scrubFill").style.width = p * 100 + "%";
    $("#scrubKnob").style.left = p * 100 + "%";
    $("#tNow").textContent = "0:" + String(Math.floor(p * 12)).padStart(2, "0");
    if (p >= 1) { back(); return; }
    raf = requestAnimationFrame(tick);
  }
  function startClip() { playing.classList.remove("paused"); $("#playPause").setAttribute("aria-label", "Pause"); clipStart = Date.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
  function stopClip() { cancelAnimationFrame(raf); }
  function togglePlay() {
    if (playing.classList.toggle("paused")) { clipElapsed += Date.now() - clipStart; stopClip(); $("#playPause").setAttribute("aria-label", "Play"); }
    else startClip();
  }
  $(".scrubber .track").addEventListener("click", e => {
    const r = e.currentTarget.getBoundingClientRect();
    clipElapsed = ((e.clientX - r.left) / r.width) * CLIP_MS; clipStart = Date.now();
    if (playing.classList.contains("paused")) paint(clipElapsed);
  });

  // ---------- Events ----------
  $("#startBtn").addEventListener("click", () => { index = 0; go("recap"); });
  $("#nextBtn").addEventListener("click", next);
  $("#skipBtn").addEventListener("click", () => { index = 0; go("done"); });
  progress.addEventListener("click", e => { const s = e.target.closest(".seg"); if (s) { index = +s.dataset.i; startCard(); } });
  track.addEventListener("click", e => { const c = e.target.closest(".clip"); if (c && Math.abs(dragged) < 6) openClip(+c.dataset.i); });
  $("#backBtn").addEventListener("click", back);
  $("#playPause").addEventListener("click", togglePlay);
  $("#liveBtn").addEventListener("click", home);
  closeBtn.addEventListener("click", () => current === "playing" ? back() : home());
  $$(".rate-btn").forEach(b => b.addEventListener("click", () => {
    $$(".rate-btn").forEach(x => x.setAttribute("aria-pressed", x === b));
    $("#thanks").textContent = "Thanks for the feedback";
  }));
  // Ripple on buttons
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest(".btn"); if (!b) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height), d = document.createElement("span");
    d.className = "ripple"; d.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(d); setTimeout(() => d.remove(), 600);
  });
  // Keyboard
  document.addEventListener("keydown", e => {
    if (current === "recap") {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === " ") { e.preventDefault(); recapEl.classList.contains("paused") ? resume() : pause(); }
    }
    if (current === "playing" && e.key === " ") { e.preventDefault(); togglePlay(); }
    if (e.key === "Escape" && current !== "live") current === "playing" ? back() : home();
  });

  // ---------- Live game ticker (small motion on the live screen) ----------
  let secs = 6 * 60 + 12;
  setInterval(() => {
    if (current !== "live" || secs <= 0) return;
    secs--;
    $("#clock").textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  }, 1000);
  setTimeout(() => {
    const a = $("#ptsA"); a.textContent = "100"; a.classList.add("bump");
    setTimeout(() => a.classList.remove("bump"), 600);
  }, 9000);
})();

// ===== Her birthday (date in Czechia). The letter opens at 00:00 Europe/Prague. =====
const BIRTHDAY = { year: 2026, month: 12, day: 3 };

// Film clips from Google Flow, played in order. If the first one is missing, the photo reel plays instead.
const FILM = ["videos/film.mp4"]; // all scenes joined into one (sources: videos/01-06.mp4, kept off GitHub)

const PHOTOS = [
  // a list = a different line on every tap
  { alt: "Her, laughing", tag: "that laugh", roast: ["I'd send a thousand more reels just to hear that laugh once. 🤍", "That laugh is my favourite notification.", "You laugh, and six thousand kilometres feel like nothing."] },
  { alt: "Her, close-up", tag: "the stare", roast: "The stare. And look, the piggy nose, front and centre 🐷😂" },
  { alt: "Her, smiling", tag: "full battery", roast: "Smile: 100%. Brain cells: loading, dummy babe." },
  { alt: "Her in a plaid shirt", tag: "farmer era", roast: "Dressed like a gardener. Plants still scared." },
  { alt: "Her, looking at the mountains", tag: "somewhere quiet", roast: ["Some people feel like home. Distance just hasn't heard yet. 🏔️", "Quiet places, loud heart.", "The mountains are pretty. You're still the view.", "Wherever you're looking, I hope one day it's at me, in person."] },
  { alt: "Her in a flower top", tag: "flowers", roast: "Only printed flowers survive near you. The cactus says hi." },
  { alt: "Her with hoop earrings", tag: "main character", roast: ["Main character energy. I'm just happy to be in your story. ✨", "Plot twist: the stranger from Sunday City stayed.", "Every scene gets better the moment you walk into it."] },
  { alt: "Her in black and white", tag: "in grey", roast: ["Those eyes. Those curls. I still don't have a word for it.", "I don't know where this goes yet. I just know you've always felt different. 🤍", "Even in black and white, you're the colour in my day."] },
  { alt: "Her, sleepy eyes, black and white", tag: "sleepy eyes", roast: "Me: it's only ten.<br>You: already gone. Good night, piggy." },
];

const REEL_LINES = [
  "Last year, two strangers in Sunday City.",
  "One username later…",
  "good morning, every single day.",
  "and your good night, always first.",
  "reels, laughter, “you're crazy.”",
  "you overdo the gym. I just walk around.",
  "little secrets, only ours.",
  "six thousand kilometres. not for long.",
  "happy birthday, dummy babe.",
];

// Midnight of a date in Prague as a UTC timestamp (handles CET/CEST without a library).
function pragueMidnight({ year, month, day }) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Prague", hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const offset = (t) => {
    const p = Object.fromEntries(fmt.formatToParts(t).map((x) => [x.type, +x.value]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - t;
  };
  const guess = Date.UTC(year, month - 1, day);
  return guess - offset(guess - offset(guess));
}
console.assert(pragueMidnight({ year: 2026, month: 12, day: 3 }) === Date.parse("2026-12-02T23:00:00Z"), "CET midnight");
console.assert(pragueMidnight({ year: 2026, month: 7, day: 3 }) === Date.parse("2026-07-02T22:00:00Z"), "CEST midnight");

const UNLOCK_AT = pragueMidnight(BIRTHDAY);
const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let opened = false;

// ---------- pings to your phone (ntfy app → subscribe to this topic) ----------
// shortcut: anyone who reads the page source can see this topic; fine for one private link, use a server if that ever matters.
const NOTIFY_TOPIC = "pumpkin-fb86ecbae4439cb3";
const PREVIEW = new URLSearchParams(location.search).has("preview");
const device = /iPhone|iPad/.test(navigator.userAgent) ? "iPhone" : /Android/.test(navigator.userAgent) ? "Android" : "computer";
const ord = (n) => n + (["th", "st", "nd", "rd"][((n % 100) - 20) % 10] || ["th", "st", "nd", "rd"][n % 100] || "th");
console.assert(ord(1) === "1st" && ord(2) === "2nd" && ord(11) === "11th" && ord(23) === "23rd" && ord(104) === "104th" && ord(111) === "111th", "ord");
function count(key) { // per-device counter; storage can be blocked (private mode), so it may restart at 1
  try { const n = +(localStorage.getItem(key) || 0) + 1; localStorage.setItem(key, n); return n; } catch { return 1; }
}
function ping(title, message, tags) {
  const when = new Date().toLocaleString("en-GB", { timeZone: "Europe/Prague", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const q = new URLSearchParams({ title: (PREVIEW ? "[your preview] " : "") + title, tags });
  return fetch(`https://ntfy.sh/${NOTIFY_TOPIC}?${q}`, { method: "POST", body: `${message}\n${when} Prague · ${device}`, keepalive: true });
}

function tick() {
  if (opened) return;
  const left = UNLOCK_AT - Date.now();
  if (left <= 0) return unlock(false, true);
  const s = Math.floor(left / 1000), d = Math.floor(s / 86400);
  $("cd-days-box").hidden = d === 0;
  $("cd-d").textContent = d;
  $("cd-h").textContent = pad(Math.floor(s / 3600) % 24);
  $("cd-m").textContent = pad(Math.floor(s / 60) % 60);
  $("cd-s").textContent = pad(s % 60);
  setTimeout(tick, 1000 - (Date.now() % 1000));
}

function unlock(preview, ceremony) {
  if (opened) return;
  opened = true;
  ping("She opened the birthday letter 🎂", `${ord(count("opens"))} time she's opened the real letter.`, "tada").catch(() => {});
  const show = () => {
    $("locked").hidden = true;
    $("unlocked").hidden = false;
    $("preview-pill").hidden = !preview;
    buildGallery();
    setupFilm();
    reveal();
    scrollTo(0, 0);
    const late = Date.now() > UNLOCK_AT + 10 * 60e3; // she slept through midnight (you can test it with ?preview&late)
    if ((late && !preview) || new URLSearchParams(location.search).has("late")) setTimeout(lateAmbush, 1400);
  };
  if (ceremony && !calm) { $("locked").classList.add("opening"); setTimeout(show, 1600); } else show();
}

function buildGallery() {
  $("grid").innerHTML = PHOTOS.map((p, i) => `
    <button type="button" class="card reveal" aria-pressed="false" data-i="${i}" style="--tilt:${[-1.6, 1.2, -0.8][i % 3]}deg">
      <span class="print">
        <span class="side front"><img src="images/${pad(i + 1)}.jpg" alt="${p.alt}" loading="lazy" width="720" height="900"></span>
        <span class="side back"><p>${[].concat(p.roast)[0]}</p><span class="x" aria-hidden="true">x</span></span>
      </span>
      <span class="cap">${p.tag}</span>
    </button>`).join("");
}

document.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card) return;
  const flipToBack = card.getAttribute("aria-pressed") !== "true";
  const lines = [].concat(PHOTOS[card.dataset.i]?.roast ?? []);
  if (flipToBack && lines.length > 1) { // next line each time she turns it over
    const n = (+card.dataset.n || 0) % lines.length;
    card.querySelector(".back p").innerHTML = lines[n];
    card.dataset.n = n + 1;
  }
  card.setAttribute("aria-pressed", String(flipToBack));
});

function reveal() {
  document.querySelectorAll(".msg, .chat-day, .typing, .us-card, .quote, .film").forEach((el) => el.classList.add("reveal"));
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 120}ms`; io.observe(el); });
}

// ---------- film: Flow clips if present, otherwise a slow photo reel ----------
function setupFilm() {
  const video = $("film-video"), btn = $("film-play"), cap = $("film-caption");
  let clip = 0, timer = null, frame = -1;

  const frames = $("reel-frames");
  frames.innerHTML = PHOTOS.map((p, i) => `<img src="images/${pad(i + 1)}.jpg" alt="">`).join("");
  const imgs = [...frames.children], line = $("reel-line");
  imgs[0].classList.add("on");

  function showFrame(n) {
    imgs.forEach((im, k) => im.classList.toggle("on", k === n));
    line.classList.remove("on");
    setTimeout(() => { line.textContent = REEL_LINES[n]; line.classList.add("on"); }, 700);
  }
  function stepReel() {
    frame++;
    if (frame >= imgs.length) { stopReel(); frame = -1; cap.textContent = "Watch it again whenever you miss me."; return; }
    showFrame(frame);
    timer = setTimeout(stepReel, 6000);
  }
  function stopReel() { clearTimeout(timer); timer = null; btn.hidden = false; }

  // iPhone Safari loads nothing until a tap, so don't wait for metadata: assume the clips exist, fall back on error.
  let mode = FILM.length ? "video" : "reel", started = false;
  const toReel = () => { video.hidden = true; $("reel").hidden = false; };
  video.addEventListener("ended", () => {
    if (++clip < FILM.length) { video.src = FILM[clip]; video.play().catch(() => {}); }
    else { clip = 0; video.src = FILM[0]; video.controls = false; toReel(); btn.hidden = false; cap.textContent = "Watch it again whenever you miss me."; }
  });
  video.addEventListener("error", () => {
    if (clip > 0) return video.dispatchEvent(new Event("ended"));
    mode = "reel"; toReel(); // first clip missing: the photo reel takes over
    if (started) { cap.textContent = "Press anywhere on the film to pause."; stepReel(); }
  });
  if (FILM.length) video.src = FILM[0];

  btn.addEventListener("click", () => {
    btn.hidden = true; started = true;
    cap.textContent = mode === "video" ? "" : "Press anywhere on the film to pause.";
    if (mode === "video") { $("reel").hidden = true; video.hidden = false; video.controls = true; video.play().catch(() => {}); }
    else stepReel();
  });
  $("reel").addEventListener("click", () => { if (timer) { stopReel(); cap.textContent = "Paused."; } });
}

// Slam note: used by the early-open yell and the compliment machine.
let yellTimer = null;
function note(big, line, small, emojis = ["🤣", "😂", "😂"]) {
  const box = $("yell");
  $("yell-big").textContent = big; $("yell-line").textContent = line; $("yell-small").textContent = small;
  box.hidden = false;
  const card = box.firstElementChild;
  card.style.animation = "none"; void card.offsetWidth; card.style.animation = ""; // replay the slam
  pop(emojis);
  clearTimeout(yellTimer);
  yellTimer = setTimeout(() => (box.hidden = true), 6000);
}
function pop(emojis, n = 9) { // emojis floating up the screen
  if (!calm) for (let i = 0; i < n; i++) {
    const e = document.createElement("span");
    e.className = "lol"; e.textContent = emojis[i % emojis.length];
    e.style.left = `${5 + Math.random() * 90}%`;
    e.style.animationDelay = `${i * 0.12}s`;
    e.style.setProperty("--r", `${(Math.random() - 0.5) * 80}deg`);
    e.addEventListener("animationend", () => e.remove());
    document.body.append(e);
  }
}

// She opens it long after midnight: ambush, plus one question (her answer pings you).
function lateAmbush() {
  const t = new Date().toLocaleTimeString("en-GB", { timeZone: "Europe/Prague", hour: "2-digit", minute: "2-digit" });
  note("Excuse me?! 😤", `It's ${t} in Czechia.`, "U f*cker, I worked more than half a day on this and you slept peacefully. Even on your birthday. 😤😴", ["😤", "😴", "😂"]);
  clearTimeout(yellTimer); // stays up until she answers
  const opts = $("yell-opts"), excuses = ["I was sleeping like a grandma 😴", "I was busy (I wasn't) 🙄", "Sorry babe, I love it already 🥺"];
  opts.innerHTML = "<p>So, why only now?</p>" + excuses.map((x) => `<button type="button">${x}</button>`).join("");
  opts.hidden = false; $("yell-hint").hidden = true;
  opts.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    e.stopPropagation();
    ping("Why so late? 😤", `She opened it at ${t} Prague and said: "${b.textContent}"`, "zzz").catch(() => {});
    opts.hidden = true; $("yell-hint").hidden = false;
    $("yell-line").textContent = "Excuse accepted. Barely.";
    $("yell-small").textContent = "Now scroll down. Happy birthday, sleepyhead 🎂";
    pop(["🎂", "😂", "💗"], 7);
    yellTimer = setTimeout(() => ($("yell").hidden = true), 3500);
  };
}

// She tries to open it before midnight: yell at her. (You preview with ?preview in the link.)
// Each try gets a new yell; after the last one it keeps cycling the later ones.
const YELLS = [
  ["STUPID.", "I said 12 AM. Not now.", "Can you use the small little thing in your head at least once in your lifetime, babe? 😂😂😂"],
  ["AGAIN?! 😤", "You dummy idiot f*cker. It says 12. Not now.", "Wait till 12. It's nothing big, mine's not even that good. Just wait and watch. 😂"],
  ["Third time?! 🙄", "The countdown is right there, genius.", "Sit. Wait. Drink some water. 😂"],
  ["STOP TAPPING. 😤", "The button isn't getting any more open.", "Every tap adds one more minute. (It doesn't. But stop.) 😂"],
  ["I'm telling your cat. 😹", "Patience: 0%. Brain cells: also 0%.", "See you at 12, dummy babe. 😂"],
];
function yell() {
  if (opened) return;
  const n = count("yells");
  note(...(n <= YELLS.length ? YELLS[n - 1] : YELLS[2 + ((n - 3) % (YELLS.length - 2))]));
  const env = $("envelope");
  env.classList.remove("shake"); void env.offsetWidth; env.classList.add("shake");
  ping("She got yelled at 😂", `${ord(n)} time she tried to open it early.`, "rofl").catch(() => {});
}

// Compliment machine: compliments, technically.
const COMPLIMENTS = [
  ["Gorgeous.", "Truly stunning.", "The plants still died looking at you, though. 🌵"],
  ["Chef.", "A true artist in the kitchen.", "The fire brigade knows you by name. 🔥"],
  ["Genius.", "Big brain energy.", "0% brain cells, 100% confidence. Iconic. 🧠"],
  ["Cute.", "Unbelievably cute.", "It's the piggy nose. Only the piggy nose. 🐷"],
  ["Strong.", "Lifts like a machine.", "Can't stay awake past nine, though. 💪😴"],
  ["Brave.", "Fearless, honestly.", "Gave a stranger her Instagram. Still no regrets? 👀"],
  ["Mature.", "A real grown-up now.", "Still burns rice. Happy birthday, grandma. 🍚"],
  ["Cat mom.", "A proud pet parent.", "Your fluffy black cat is huge, lazy and sleeps all day. Like owner, like cat. 😹", ["😹", "😂", "🐈‍⬛"]],
];
let complimentN = 0;
$("compliment").addEventListener("click", (e) => {
  const last = complimentN >= COMPLIMENTS.length;
  if (last) note("Okay fine.", "You're perfect.", "Tell anyone I said that and I'll deny it. 🤫", ["💗", "🎃", "💗"]);
  else note(...COMPLIMENTS[complimentN]);
  complimentN = last ? 0 : complimentN + 1;
  e.currentTarget.firstChild.textContent = last ? "Again? Greedy. " : "Another one ";
});

// ---------- feedback quiz: the "wrong" answer makes the boy run off with the Next button ----------
const QUIZ = [
  // roasts (nothing the chat or the film already said)
  { q: "Will you accept that you're a cute little piggy?", right: "Yes, I agree 😮‍💨", wrong: "No! You're the piggy, you idiot" },
  { q: "Who's more dramatic in this relationship?", right: "Me, by a mile 🎭", wrong: "You. Always you." },
  { q: "Who loses an argument and still acts like she won?", right: "Me, with style 💅", wrong: "I never lose. Ever." },
  { q: "How many selfies does it take you to post one?", right: "Forty. Minimum. 🤳", wrong: "One take, I'm naturally perfect" },
  { q: "Who acts tough but is secretly a total softie?", right: "Me 🥺", wrong: "I'm made of steel" },
  // a little flirting
  { q: "If I were there right now, what would you give me?", right: "The longest hug 🤗", wrong: "A handshake 🤝" },
  { q: "Do you smile when my name pops up on your phone?", right: "Every single time 🙈", wrong: "Nope, totally normal face" },
  { q: "Am I allowed to call you beautiful today?", right: "Yes, say it again 🥰", wrong: "No, you're too late" },
  { q: "Who's lucky to have who?", right: "We both are 💗", wrong: "You're lucky. Only you." },
  { q: "Be honest: have you blushed even once on this page?", blush: true },
  { q: "Rate this birthday surprise", right: "10/10, I'm crying", wrong: "6/10, could be better" },
];
const TAUNTS = ["Catch me if you can, ha ha 😂", "Even your cat knows the answer 😹", "Nope 😜", "Wrong answer, piggy 🐷", "Catch me if you can 🏃", "Try again, dummy babe 😂", "Not that one 🙈", "Brain cells loading… 🧠", "Too slow 😝"];
const runner = $("runner"), nextBtn = $("q-next");
document.body.append(runner); // fixed positioning must not sit inside the animated page
let qi = 0, pick = null, tries = 0, dodges = 0, blushLog = [], runTimer = null, bubbleTimer = null, homeToken = 0;

function showQuestion() {
  const { q, right, wrong, blush } = QUIZ[qi];
  pick = null; tries = 0; dodges = 0; blushLog = [];
  $("q-step").textContent = `Question ${qi + 1} of ${QUIZ.length}`;
  $("q-text").textContent = q;
  const opts = blush ? ["Yes 🙈", "No 😐"] : Math.random() < 0.5 ? [right, wrong] : [wrong, right];
  $("q-opts").innerHTML = opts.map((o) => `<button type="button" class="q-opt" role="radio" aria-checked="false">${o}</button>`).join("");
}
function say(text) {
  const b = runner.hidden ? $("boy-bubble") : $("bubble");
  b.textContent = text; b.classList.add("on");
  clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => b.classList.remove("on"), 1400);
}
function placeRunner(x, y, backwards = false) {
  const [px] = (runner.style.translate.match(/-?[\d.]+/g) || [x]).map(Number);
  if (Math.abs(x - px) > 4) runner.classList.toggle("flip", (x < px) !== backwards);
  runner.style.translate = `${x}px ${y}px`; // translate, not transform: the flip (scale) must not mirror the position
}
const rnd = (a, b) => a + Math.random() * Math.max(10, b - a);
// A different escape for every question. Each picks where he goes next (and how).
const MODES = [
  { cls: "m-run", say: "Catch me if you can, ha ha 😂", every: 950, go: (W, H) => placeRunner(rnd(80, W - 210), rnd(70, H - 190)) },
  { cls: "m-bounce", say: "Boing boing 🦘", every: 1000, go: (W, H) => placeRunner(rnd(80, W - 210), rnd(110, H - 190)) },
  { cls: "m-poof", say: "Poof 💨 where am I?", every: 1200, go: (W, H) => {
      runner.classList.add("gone");
      setTimeout(() => { placeRunner(rnd(80, W - 210), rnd(70, H - 190)); runner.classList.remove("gone"); pop(["💨"], 2); }, 280);
    } },
  { cls: "m-roll", say: "Wheeee 🤸", every: 1100, go: (W, H) => placeRunner(rnd(80, W - 210), rnd(70, H - 190)) },
  { cls: "m-moon", say: "Moonwalk 🕺", every: 1600, go: (W, H) => placeRunner(rnd(80, W - 210), rnd(70, H - 190), true) },
  { cls: "m-float", say: "Bye bye 🎈", every: 2200, go: (W, H) => placeRunner(rnd(80, W - 210), rnd(110, H * 0.55)) },
  { cls: "m-orbit", say: "Round and round 🌀", every: 50, go: (W, H) => {
      orbitA += 0.11; const r = Math.min(W - 250, H - 260, 260) / 2 + 40;
      placeRunner(W / 2 - 75 + Math.cos(orbitA) * r, H / 2 - 80 + Math.sin(orbitA) * r);
    } },
  { cls: "m-zoom", say: "Cat zoomies 😹", every: 420, go: (W, H) => placeRunner(rnd(80, W - 210), rnd(70, H - 190)) },
  { cls: "m-sneak", say: "Shhh 🤫", every: 1000, go: (W, H) => placeRunner(rnd(80, W - 210), H - 200) },
  { cls: "m-peek", say: "Can't see me 🙈", every: 1300, go: (W, H) => {
      const left = Math.random() < 0.5;
      runner.classList.toggle("flip", !left); // face into the screen
      runner.style.translate = `${left ? -46 : W - 120}px ${rnd(80, H - 200)}px`;
    } },
];
let orbitA = 0;
const mode = () => MODES[qi % MODES.length];
function hop() {
  mode().go(innerWidth, innerHeight);
  if (mode().cls !== "m-orbit" && Math.random() < 0.4) say(TAUNTS[Math.floor(Math.random() * TAUNTS.length)]);
}
function runAway() {
  homeToken++;
  pop(["😂", "🤣", "😹"], 7);
  if (runTimer) return say(TAUNTS[0]);
  const r = $("q-slot").getBoundingClientRect();
  runner.className = `runner ${mode().cls}`;
  runner.style.transition = "none";
  placeRunner(r.left + r.width / 2 - 118, r.top - 52); // boy appears next to the button and grabs it
  runner.hidden = false; $("boy").classList.add("away");
  $("carry").append(nextBtn);
  void runner.offsetWidth; runner.style.transition = "";
  say(mode().say);
  if (mode().cls === "m-orbit") orbitA = Math.atan2(r.top - innerHeight / 2, r.left - innerWidth / 2);
  setTimeout(hop, 350);
  runTimer = setInterval(hop, mode().every);
}
function comeBack() {
  say("Good girl 🤭"); pop(["🤭", "😂", "🤭"], 7);
  if (!runTimer) return;
  clearInterval(runTimer); runTimer = null;
  runner.classList.remove("gone");
  runner.className = runner.className.replace(/m-(orbit|poof|peek)/, "m-run"); // walk home normally
  const r = $("q-slot").getBoundingClientRect(), token = ++homeToken;
  placeRunner(r.left + r.width / 2 - 118, r.top - 52);
  setTimeout(() => {
    if (token !== homeToken) return; // she picked wrong again on the way back
    $("q-slot").append(nextBtn); runner.hidden = true; $("boy").classList.remove("away");
  }, 850);
}
$("q-opts").addEventListener("click", (e) => {
  const b = e.target.closest(".q-opt");
  if (!b) return;
  [...$("q-opts").children].forEach((o) => o.setAttribute("aria-checked", String(o === b)));
  if (QUIZ[qi].blush) return blushed(b.textContent);
  pick = b.textContent;
  if (pick === QUIZ[qi].wrong) { tries++; runAway(); } else comeBack();
});
// "Have you blushed?" Yes gets double-checked, No gets sulked at. No running away here.
function blushed(answer) {
  blushLog.push(answer);
  if (answer === "Yes 🙈") {
    $("q-text").textContent = "Really? 🤨🧐";
    $("q-opts").innerHTML = ["Yes, really 🙈", "Okay, maybe a little 😳"].map((o) => `<button type="button" class="q-opt" role="radio" aria-checked="false">${o}</button>`).join("");
    pick = null;
    return;
  }
  pick = answer;
  if (answer === "No 😐") { say("Okay. Life sucks 😔"); pop(["😔", "💔", "😔"], 5); }
  else { say("Knew it 😏💗"); pop(["💗", "😳", "🙈"], 9); }
}
// She tries to grab the button while he runs: he dodges before the tap lands.
nextBtn.addEventListener("pointerdown", (e) => { if (runTimer) { e.preventDefault(); dodges++; hop(); say("Too slow 😝"); } });
nextBtn.addEventListener("click", () => {
  if (runTimer || pick === QUIZ[qi].wrong) return;
  if (!pick) { $("q-step").textContent = "Pick one first, dummy 🙄"; return; }
  const { q, right, wrong, blush } = QUIZ[qi];
  if (blush) {
    ping(`Quiz ${qi + 1}/${QUIZ.length}: ${q}`, blushLog.join(" → ") + (pick === "No 😐" ? " (life sucks 😔)" : " 😏"), "blush").catch(() => {});
    if (++qi < QUIZ.length) showQuestion();
    return;
  }
  const story = tries ? `but first she picked "${wrong}" ${tries}x and chased the button ${dodges}x 😂` : "straight away 😇";
  ping(`Quiz ${qi + 1}/${QUIZ.length}: ${q}`, `"${right}" ${story}`, tries ? "rofl" : "innocent").catch(() => {});
  if (++qi < QUIZ.length) showQuestion();
  else { $("quiz").hidden = true; $("fb-free").hidden = false; }
});
showQuestion();

// Her feedback goes to your phone as a ping.
$("fb-send").addEventListener("click", async () => {
  const text = $("fb-text").value.trim(), status = $("fb-status"), btn = $("fb-send");
  if (!text) { status.textContent = "Empty? Even your silence is sassy. Type something."; return; }
  btn.disabled = true; status.textContent = "Sending…";
  try {
    const r = await ping("Pumpkin's feedback 💌", text, "love_letter");
    if (!r.ok) throw new Error(r.status);
    status.textContent = "Sent. I'm definitely not reading it. 🤥";
    $("fb-text").value = "";
  } catch {
    status.textContent = "The internet sulked. Copy it and send it in my DMs, dummy.";
  }
  btn.disabled = false;
});

if (!opened && Date.now() < UNLOCK_AT) ping("She opened your link 👀", `${ord(count("visits"))} visit. Still sealed, she's about to get roasted.`, "eyes").catch(() => {});
$("peek").addEventListener("click", yell);
$("envelope").addEventListener("click", yell);
$("yell").addEventListener("click", () => {
  if (!$("yell-opts").hidden) return; // she has to answer first
  $("yell").hidden = true; clearTimeout(yellTimer);
});

if (Date.now() >= UNLOCK_AT) unlock(false, false);
else if (new URLSearchParams(location.search).has("preview")) unlock(true, false);
else tick();

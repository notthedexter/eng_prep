/* ==========================================================================
   Speaking Studio: app logic (hash routing, views, role-play, reporting)
   Routes:
     #/                       landing
     #/lessons                lesson library
     #/lesson/:id             lesson materials
     #/lesson/:id/warmup      warm-up questions
     #/lesson/:id/play        role-play
     #/lesson/:id/report      session report
   ========================================================================== */

const homeView = document.getElementById("home-view");
const libraryView = document.getElementById("library-view");
const lessonView = document.getElementById("lesson-view");
const warmupView = document.getElementById("warmup-view");
const roleplayView = document.getElementById("roleplay-view");
const reportView = document.getElementById("report-view");
const allViews = [homeView, libraryView, lessonView, warmupView, roleplayView, reportView];

/* landing */
const startCourseBtn = document.getElementById("start-course-btn");
const heroStats = document.getElementById("hero-stats");
const lpUnitTabs = document.getElementById("lp-unit-tabs");
const lpUnitPanel = document.getElementById("lp-unit-panel");
const lpPrevBtn = document.getElementById("lp-prev-btn");
const lpNextBtn = document.getElementById("lp-next-btn");
const lpPagerStatus = document.getElementById("lp-pager-status");
const glassLayer = document.getElementById("glass-layer");
const lpDemoChoices = document.getElementById("lp-demo-choices");
const lpDemoVerdict = document.getElementById("lp-demo-verdict");
const lpDemoMeter = document.getElementById("lp-demo-meter");
const lpDemoFeedback = document.getElementById("lp-demo-feedback");
const lpDemoReset = document.getElementById("lp-demo-reset");

/* library */
const libraryUnits = document.getElementById("library-units");

/* lesson materials */
const lessonCrumb = document.getElementById("lesson-crumb");
const lessonMeta = document.getElementById("lesson-meta");
const lessonTitle = document.getElementById("lesson-title");
const lessonSituation = document.getElementById("lesson-situation");
const lessonGoal = document.getElementById("lesson-goal");
const lessonObjectives = document.getElementById("lesson-objectives");
const lessonPhrases = document.getElementById("lesson-phrases");
const lessonDialogue = document.getElementById("lesson-dialogue");
const lessonVocabulary = document.getElementById("lesson-vocabulary");
const lessonTips = document.getElementById("lesson-tips");
const lessonWarmupBtn = document.getElementById("lesson-warmup-btn");
const lessonTime = document.getElementById("lesson-time");
const lessonNextBtn = document.getElementById("lesson-next-btn");

/* warm-up */
const warmupCrumbLink = document.getElementById("warmup-crumb-link");
const warmupMeta = document.getElementById("warmup-meta");
const warmupTitle = document.getElementById("warmup-title");
const warmupSituation = document.getElementById("warmup-situation");
const warmupQuestions = document.getElementById("warmup-questions");
const warmupBackBtn = document.getElementById("warmup-back-btn");
const startRoleplayBtn = document.getElementById("start-roleplay-btn");

/* role-play */
const backHomeBtn = document.getElementById("back-home-btn");
const turnCounter = document.getElementById("turn-counter");
const roleplayMeta = document.getElementById("roleplay-meta");
const roleplayTitle = document.getElementById("roleplay-title");
const roleplayGoal = document.getElementById("roleplay-goal");
const hintBtn = document.getElementById("hint-btn");
const toggleTextBtn = document.getElementById("toggle-text-btn");
const finishBtn = document.getElementById("finish-btn");
const hintsBox = document.getElementById("hints-box");
const hintsList = document.getElementById("hints-list");
const chatLog = document.getElementById("chat-log");
const roleplayStatus = document.getElementById("roleplay-status");
const recordTimer = document.getElementById("record-timer");
const roleplayError = document.getElementById("roleplay-error");
const recordBtn = document.getElementById("record-btn");
const toggleTypeBtn = document.getElementById("toggle-type-btn");
const textTurnForm = document.getElementById("text-turn-form");
const textInput = document.getElementById("text-input");
const sendTextBtn = document.getElementById("send-text-btn");

/* report */
const reportMeta = document.getElementById("report-meta");
const reportSummary = document.getElementById("report-summary");
const reportPrevious = document.getElementById("report-previous");
const reportScores = document.getElementById("report-scores");
const reportStrengths = document.getElementById("report-strengths");
const reportNextSteps = document.getElementById("report-next-steps");
const reportSelfCheck = document.getElementById("report-self-check");
const tryAgainBtn = document.getElementById("try-again-btn");
const chooseLevelBtn = document.getElementById("choose-level-btn");
const reportMaterialsLink = document.getElementById("report-materials-link");

const MAX_RECORD_SECONDS = 60;
const MIME_CANDIDATES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
  "audio/ogg",
  "audio/wav",
];
const MIME_TO_EXT = {
  "audio/webm": "webm",
  "audio/mp4": "mp4",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
};

const APPROPRIATENESS_LABELS = {
  appropriate: "✓ Appropriate",
  too_direct: "⚠ Too direct",
  too_informal: "⚠ Too informal",
  too_formal: "⚠ Too formal",
};

const state = {
  scenarios: [],
  activeScenario: null,
  reportsByScenario: {},
  lastReport: null,
  history: [],
  learnerTurns: 0,
  characterReplies: 0,
  showText: true,
  busy: false,
  recording: false,
  recordingCancelled: false,
  mediaRecorder: null,
  mediaStream: null,
  audioChunks: [],
  selectedMimeType: "",
  timerInterval: null,
  autoStopTimeout: null,
  recordStartedAt: 0,
  currentAudio: null,
  objectUrls: [],
  readyText: "Ready",
};

/* ==========================================================================
   Small helpers
   ========================================================================== */

function withArticle(phrase) {
  return `${/^[aeiou]/i.test(phrase) ? "an" : "a"} ${phrase}`;
}

function situationLine(scenario) {
  return `Situation: You are in ${scenario.setting} speaking with ${withArticle(scenario.character)}.`;
}

function lessonMetaLine(scenario) {
  return `Unit ${scenario.level} · Lesson ${scenario.lesson || 1} · ${scenario.cefr} · ${scenario.place}`;
}

function showView(view) {
  allViews.forEach((v) => v.classList.add("hidden"));
  view.classList.remove("hidden");
  window.scrollTo(0, 0);
  // close the mobile navigation if it is open
  document.body.classList.remove("nav-open");
  if (glassLayer) glassLayer.classList.toggle("hidden", view !== homeView);
  document.body.classList.remove("glass-grab", "glass-grabbing");
  if (view === homeView && GLASS.ready) glassDock();
  if (typeof refreshProgressChips === "function") refreshProgressChips();
}

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function groupByUnit(scenarios) {
  const units = [];
  const byLevel = new Map();
  scenarios.forEach((scenario) => {
    if (!byLevel.has(scenario.level)) {
      const unit = {
        level: scenario.level,
        cefr: scenario.cefr,
        title: scenario.unit_title || `Unit ${scenario.level}`,
        lessons: [],
      };
      byLevel.set(scenario.level, unit);
      units.push(unit);
    }
    byLevel.get(scenario.level).lessons.push(scenario);
  });
  units.forEach((unit) =>
    unit.lessons.sort((a, b) => (a.lesson || 0) - (b.lesson || 0))
  );
  return units;
}

function orderedLessons() {
  return groupByUnit(state.scenarios).flatMap((unit) => unit.lessons);
}

function scenarioById(id) {
  return state.scenarios.find((s) => s.id === id) || null;
}

function nextLessonAfter(scenario) {
  const list = orderedLessons();
  const index = list.findIndex((s) => s.id === scenario.id);
  return index >= 0 && index < list.length - 1 ? list[index + 1] : null;
}

/* ==========================================================================
   Router
   ========================================================================== */

function navigate(path) {
  const target = path.startsWith("#") ? path : `#${path}`;
  if (window.location.hash === target) {
    handleRoute();
  } else {
    window.location.hash = target;
  }
}

function handleRoute() {
  const raw = window.location.hash || "#/";

  // In-page anchors on the landing page (#demo, #how-it-works)
  if (!raw.startsWith("#/")) {
    const id = raw.slice(1);
    showHome();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  const parts = raw.slice(2).split("/").filter(Boolean);
  if (parts.length === 0) {
    showHome();
    return;
  }
  if (parts[0] === "lessons") {
    showLibrary();
    return;
  }
  if (parts[0] === "lesson" && parts[1]) {
    const scenario = scenarioById(decodeURIComponent(parts[1]));
    if (!scenario) {
      navigate("#/lessons");
      return;
    }
    const step = parts[2] || "materials";
    if (step === "warmup") {
      openWarmup(scenario);
    } else if (step === "play") {
      enterRoleplay(scenario);
    } else if (step === "report") {
      showReportFor(scenario);
    } else {
      openLesson(scenario);
    }
    return;
  }
  showHome();
}

/* ==========================================================================
   Landing
   ========================================================================== */

const landing = { units: [], unitIndex: 0 };

function renderMeter(container, filled, colorClass) {
  if (!container) return;
  container.innerHTML = "";
  for (let i = 0; i < 5; i += 1) {
    const cell = document.createElement("i");
    if (i < filled) cell.className = colorClass;
    container.appendChild(cell);
  }
}

function renderHome(scenarios) {
  landing.units = groupByUnit(scenarios);
  landing.unitIndex = 0;
  renderHeroFacts(scenarios);
  renderUnitTabs();
  renderUnitPanel();
  initGlassStage();
  initDemo();
}

function showHome() {
  showView(homeView);
}

function renderHeroFacts(scenarios) {
  if (!heroStats) return;
  const units = groupByUnit(scenarios);
  const cefr = [...new Set(scenarios.map((s) => s.cefr))];
  const facts = [
    ["Units", String(units.length)],
    ["Lessons", String(scenarios.length)],
    ["Levels", cefr.join(" · ")],
    ["Mode", "Voice + typing"],
  ];
  heroStats.innerHTML = "";
  facts.forEach(([label, value]) => {
    const wrap = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    wrap.append(dt, dd);
    heroStats.appendChild(wrap);
  });
}

function renderUnitTabs() {
  if (!lpUnitTabs) return;
  lpUnitTabs.innerHTML = "";
  landing.units.forEach((unit, index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "lp-unit-tab";
    if (index === landing.unitIndex) tab.classList.add("is-active");
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", String(index === landing.unitIndex));
    tab.tabIndex = index === landing.unitIndex ? 0 : -1;

    const name = document.createElement("span");
    name.textContent = `Unit ${unit.level}`;
    const sub = document.createElement("small");
    sub.textContent = `${unit.cefr} · ${unit.title}`;
    tab.append(name, sub);

    tab.addEventListener("click", () => setLandingUnit(index));
    tab.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setLandingUnit((landing.unitIndex + 1) % landing.units.length, { focusTab: true });
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setLandingUnit((landing.unitIndex - 1 + landing.units.length) % landing.units.length, { focusTab: true });
      }
    });
    lpUnitTabs.appendChild(tab);
  });
}

function setLandingUnit(index, options = {}) {
  const total = landing.units.length;
  if (!total) return;
  const next = (index + total) % total;
  const changed = next !== landing.unitIndex;
  landing.unitIndex = next;
  renderUnitTabs();
  renderUnitPanel(changed);
  if (options.focusTab) {
    const active = lpUnitTabs.querySelector(".lp-unit-tab.is-active");
    if (active) active.focus();
  }
}

function buildLessonCard(scenario, extraClass = "") {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "lp-lesson-card";
  if (extraClass) card.classList.add(extraClass);
  card.dataset.scenarioId = scenario.id;

  const top = document.createElement("span");
  top.className = "lp-lesson-top";
  const num = document.createElement("span");
  num.className = "lp-lesson-no";
  num.textContent = `Lesson ${String(scenario.lesson || 1).padStart(2, "0")}`;
  const cefr = document.createElement("span");
  cefr.className = "lp-lesson-cefr";
  cefr.textContent = `${scenario.cefr} · ${scenario.max_turns || 4} turns`;
  top.append(num, cefr);

  const place = document.createElement("span");
  place.className = "lp-lesson-place";
  place.textContent = scenario.place;

  const title = document.createElement("span");
  title.className = "lp-lesson-title";
  title.textContent = scenario.title;

  const goal = document.createElement("span");
  goal.className = "lp-lesson-goal";
  goal.textContent = scenario.goal;

  const cta = document.createElement("span");
  cta.className = "lp-lesson-cta";
  cta.textContent = "Open lesson →";

  card.append(top, place, title, goal, cta);
  card.addEventListener("click", () => navigate(`#/lesson/${encodeURIComponent(scenario.id)}`));
  return card;
}

function renderUnitPanel(animate = false) {
  if (!lpUnitPanel) return;
  const unit = landing.units[landing.unitIndex];
  if (!unit) return;
  lpUnitPanel.innerHTML = "";

  const head = document.createElement("div");
  head.className = "lp-unit-head";

  const name = document.createElement("h3");
  name.className = "lp-unit-name";
  name.textContent = `Unit ${unit.level}: ${unit.title}`;

  const badge = document.createElement("span");
  badge.className = "lp-unit-badge";
  badge.textContent = unit.cefr;

  const theme = document.createElement("p");
  theme.className = "lp-unit-theme";
  theme.textContent = `${unit.lessons.length} lessons · ${unit.lessons
    .map((lesson) => lesson.place)
    .join(" · ")}`;

  head.append(name, badge, theme);

  const grid = document.createElement("div");
  grid.className = "lp-lesson-grid";
  unit.lessons.forEach((scenario) => grid.appendChild(buildLessonCard(scenario)));

  lpUnitPanel.append(head, grid);

  if (animate) {
    lpUnitPanel.classList.remove("is-swapping");
    void lpUnitPanel.offsetWidth;
    lpUnitPanel.classList.add("is-swapping");
  }

  if (lpPagerStatus) {
    lpPagerStatus.textContent = `Unit ${unit.level} of ${landing.units.length}`;
  }
}

function initUnitBrowserEvents() {
  if (lpPrevBtn) lpPrevBtn.addEventListener("click", () => setLandingUnit(landing.unitIndex - 1));
  if (lpNextBtn) lpNextBtn.addEventListener("click", () => setLandingUnit(landing.unitIndex + 1));
  if (lpUnitPanel) {
    let touchX = null;
    lpUnitPanel.addEventListener("touchstart", (event) => {
      touchX = event.touches[0].clientX;
    }, { passive: true });
    lpUnitPanel.addEventListener("touchend", (event) => {
      if (touchX === null) return;
      const dx = event.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 55) {
        setLandingUnit(dx < 0 ? landing.unitIndex + 1 : landing.unitIndex - 1);
      }
    }, { passive: true });
  }
}

/* ---------- landing: dream-glass sphere over a hidden phrase field ---------- */

// Pragmatic, polite sentences and phrases for adult English learners. They are never
// shown on the page itself: only the glass ball reveals them (refracted) as it moves.
const PRAGMATIC_PHRASES = [
  // Requests
  "Help me, Obi-Wan Kenobi. You're my only hope.", "Open the pod bay doors, HAL.", "Show me the money!",
  "Play it, Sam.", "Please, sir, I want some more.", "Take me to your leader.",
  "E.T. phone home.", "Get to the chopper!", "Sell me this pen.",
  "Fasten your seatbelts. It's going to be a bumpy night.", "Take the cannoli.", "Wax on, wax off.",
  "Say hello to my little friend!", "Put the bunny back in the box.",
  // Offers and invitations
  "I'm going to make him an offer he can't refuse.", "Come with me if you want to live.", "Shall we play a game?",
  "I want to play a game.", "Would you like to play a game?", "You want the moon? Just say the word.",
  "I'll have what she's having.", "Join me, and together we can rule the galaxy.",
  // Refusals and disagreement
  "I'm sorry, Dave. I'm afraid I can't do that.", "You shall not pass!", "Nobody puts Baby in a corner.",
  "That's not a knife. That's a knife.", "No, I am your father.", "Surely you can't be serious.",
  "There is no spoon.",
  // Apologies and regret
  "Love means never having to say you're sorry.", "I coulda been a contender.", "I wish I knew how to quit you.",
  "I could have got more.",
  // Thanks and praise
  "You had me at hello.", "You complete me.", "That'll do, pig. That'll do.",
  "You is kind, you is smart, you is important.", "You're a wizard, Harry.", "To me, you are perfect.",
  "You've got a friend in me.",
  // Greetings and introductions
  "Hello. My name is Inigo Montoya.", "Bond. James Bond.", "Hello, gorgeous.",
  "Here's Johnny!", "Welcome to Jurassic Park.", "Good morning, and in case I don't see ya: good afternoon, good evening, and good night!",
  "How you doin'?", "I am Groot.",
  // Goodbyes and promises
  "I'll be back.", "Hasta la vista, baby.", "Here's looking at you, kid.",
  "May the Force be with you.", "So long, partner.", "I'll never let go, Jack.",
  "As you wish.", "After all, tomorrow is another day!",
  // Advice and warnings
  "Keep your friends close, but your enemies closer.", "You're gonna need a bigger boat.", "Carpe diem. Seize the day, boys.",
  "Do, or do not. There is no try.", "Just keep swimming.", "Remember who you are.",
  "Never tell me the odds!", "Be afraid. Be very afraid.",
  // Questions and checking
  "You talking to me?", "Why so serious?", "What's in the box?",
  "Are you not entertained?", "Do you feel lucky?", "How do you like them apples?",
  "Is it safe?",
  // Clarifying and reporting problems
  "Houston, we have a problem.", "What we've got here is failure to communicate.", "I've got a bad feeling about this.",
  "Toto, I've a feeling we're not in Kansas anymore.", "You keep using that word. I do not think it means what you think it means.",
];

const GLASS = {
  ready: false,
  layer: null,
  cv: null,
  gl: null,
  x: null,
  txt: null,
  pr: null,
  u: null,
  W: 0, H: 0, d: 1,
  pos: [0, 0], v: [0, 0], target: [0, 0],
  dragging: false, grab: [0, 0], moved: false, suppressClick: false, hasDragged: false, active: false,
  lines: [],
  still: false,
  prev: 0,
};

function initGlassStage() {
  if (!glassLayer || GLASS.ready) return;
  GLASS.ready = true;
  GLASS.layer = glassLayer;

  const cv = document.createElement("canvas");
  cv.className = "glass-ball";
  cv.tabIndex = 0;
  cv.setAttribute("role", "img");
  cv.setAttribute("aria-label", "Dream glass ball. Click it to pick it up, then drag it anywhere across the page; drop it back in the box to put it down. Polite English phrases appear refracted inside it.");
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true });
  const txt = document.createElement("canvas");
  const x = txt.getContext("2d");
  if (!gl || !x) {
    glassLayer.classList.add("hidden");
    return;
  }
  glassLayer.replaceChildren(cv);
  GLASS.cv = cv; GLASS.gl = gl; GLASS.txt = txt; GLASS.x = x;
  GLASS.still = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  GLASS.lines = shuffleArray(PRAGMATIC_PHRASES).map((p) => `“${p}”`);

  const fs = `precision highp float;
uniform sampler2D U;uniform vec2 S,C;uniform float D,R;
const vec3 PAPER=vec3(.937,.937,.925);
vec3 wall(vec2 p){vec4 s=texture2D(U,p/S);return s.rgb+PAPER*(1.-s.a);}
float box(vec3 v,vec3 at,vec2 size){
  vec3 f=normalize(at),u=normalize(cross(vec3(0,1,0),f)),w=cross(f,u);
  vec2 k=vec2(dot(v,u),dot(v,w))/size;
  return step(0.,dot(v,f))*smoothstep(1.1,.85,pow(pow(abs(k.x),4.)+pow(abs(k.y),4.),.25));
}
vec3 room(vec3 v){
  /* pale dream room: light teal, ice blue, soft lilac, one warm window bounce */
  vec3 c=mix(vec3(.62,.96,.93),vec3(.72,.90,1.0),smoothstep(-.45,.45,v.y));
  c=mix(c,vec3(.22,.58,.62),smoothstep(.40,.95,abs(v.x))*.58);
  c=mix(c,vec3(.80,.86,1.0),smoothstep(.35,.9,v.y)*.5);
  c=mix(c,vec3(.99,.94,.90),box(v,vec3(.6,.65,-.45),vec2(.30,.18))*.5);
  c=mix(c,vec3(1),.7*box(v,vec3(-.75,.1,-.55),vec2(.07,.36)));
  return c;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D, e=(p-C)/R;
  float r=length(e);
  /* soft contact shadow + teal caustic under the ball (transparent elsewhere) */
  vec2 f=(p-C-vec2(0,R*1.15))/vec2(R*.85,R*.14);
  float sh=exp(-dot(f,f)*1.6);
  float ca=exp(-dot(f,f)*11.);
  float sa=sh*.14+ca*.26;
  vec3 sm=vec3(.10,.12,.18)*sh*.13+vec3(.10,.34,.32)*ca*.30;
  if(r>1.+1./R){gl_FragColor=vec4(sm*sa,sa);return;}
  e/=max(r,1.);
  vec3 dir=vec3(0,0,1), n=vec3(e,-sqrt(max(1.-dot(e,e),0.)));
  vec3 col=vec3(0.);float len=0.;
  for(int i=0;i<3;i++){                        /* light teal glass, slight dispersion */
    float ior=1.42+.020*float(i);
    vec3 in_=refract(dir,n,1./ior);
    len=-2.*dot(n,in_);
    vec3 xx=n+in_*len;
    vec3 out_=refract(in_,-xx,ior);
    vec3 hit=xx+out_*((1.02-xx.z)/out_.z);
    vec3 w=wall(C+hit.xy*R);
    if(i==0)col.r=w.r;else if(i==1)col.g=w.g;else col.b=w.b;
  }
  /* absorption: crystal clear with a breath of teal at the top, lilac at the foot */
  vec3 absorb=mix(vec3(.02,.08,.075),vec3(.11,.085,.15),smoothstep(-.4,.7,e.y));
  col*=exp(-absorb*len);
  col*=1.04;
  float F=.035+.965*pow(1.+dot(dir,n),4.5);    /* Fresnel: rim picks up the room */
  col=mix(col,room(reflect(dir,n)),clamp(F*.78,0.,1.));
  col+=.30*box(reflect(dir,n),vec3(.6,.65,-.45),vec2(.30,.18));
  vec3 q=refract(dir,n,1./1.40), back=n+q*(-2.*dot(n,q));
  col+=.16*box(reflect(q,back),vec3(-.45,.5,.65),vec2(.40,.26));
  col+=vec3(.05,.13,.13)*smoothstep(.86,.98,r); /* faint pastel inner glow */
  float aa=smoothstep(1.+1./R,1.-1./R,r);
  float outA=mix(sa,1.,aa);
  vec3 premul=mix(sm*sa, col*aa, aa);
  gl_FragColor=vec4(premul,outA);
}`;
  const pr = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(s));
      glassLayer.classList.add("hidden");
      return;
    }
    gl.attachShader(pr, s);
  }
  gl.bindAttribLocation(pr, 0, "a");
  gl.linkProgram(pr);
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  GLASS.pr = pr;
  GLASS.u = Object.fromEntries([..."USCDR"].map((n) => [n, gl.getUniformLocation(pr, n)]));

  wireGlassPointer(cv);
  requestAnimationFrame(glassFrame);
}

/* radius in CSS px for the current viewport */
function glassRadius() {
  return Math.max(70, Math.min(150, Math.min(GLASS.W, GLASS.H) * 0.17));
}

function glassHome() {
  const panel = document.querySelector(".hero-panel");
  if (panel) {
    const r = panel.getBoundingClientRect();
    if (r.width && r.height) return [r.left + r.width * 0.5, r.top + r.height * 0.5];
  }
  return [GLASS.W * 0.5, GLASS.H * 0.5];
}

function glassMoveTo(px, py) {
  GLASS.target = [Math.max(0, Math.min(GLASS.W, px)), Math.max(0, Math.min(GLASS.H, py))];
}

function glassPanelRect() {
  const panel = document.querySelector(".hero-panel");
  if (!panel) return null;
  const r = panel.getBoundingClientRect();
  return r.width && r.height ? r : null;
}

function glassInBox(x, y) {
  const r = glassPanelRect();
  if (!r) return false;
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}

/* the ball rests on the box (not viewport-fixed) when it is not picked up */
function glassDock(immediate = false) {
  GLASS.active = false;
  const h = glassHome();
  GLASS.pos = [h[0], h[1]];
  GLASS.target = [h[0], h[1]];
  GLASS.v = [0, 0];
  document.body.classList.toggle("glass-active", false);
}

/* Draw the phrase field into the texture. It is never shown on the page directly:
 * the glass shader samples it only where the ball is. The rows scroll sideways
 * (horizontally only) all the time across the whole viewport, and follow the page
 * scroll vertically, so wherever the ball goes it finds phrases sliding beneath it. */
function glassDrawField(sec) {
  const { x, W, H, d, lines } = GLASS;
  if (!W || !H) return;
  x.setTransform(d, 0, 0, d, 0, 0);
  x.clearRect(0, 0, W, H);
  x.font = "600 15.5px 'Inter', system-ui, sans-serif";
  x.textBaseline = "middle";
  const rowH = 34;
  const n = lines.length;
  // vertical position follows the page scroll only (no vertical auto-scroll)
  const baseY = window.scrollY;
  const firstRow = Math.floor(baseY / rowH) - 1;
  const lastRow = Math.floor((baseY + H) / rowH) + 1;
  for (let row = firstRow; row <= lastRow; row += 1) {
    const y = row * rowH - baseY + rowH * 0.5;
    const k = ((row % n) + n) % n;
    const str = [...lines.slice(k), ...lines.slice(0, k)].join("     •     ") + "     •     ";
    const len = x.measureText(str).width;
    x.fillStyle = row % 3 === 0 ? "rgba(14, 88, 92, 0.92)" : "rgba(26, 30, 46, 0.86)";
    // sideways scroll: every row slides horizontally, speed varies slightly for depth
    const speed = 26 + ((Math.abs(row) * 9) % 24);
    const offset = ((sec * speed + row * 137) % len + len) % len;
    for (let px = -offset; px < W; px += len) x.fillText(str, px, y);
  }
}

function wireGlassPointer(cv) {
  const INTERACTIVE = "a, button, input, textarea, select, summary, label, [contenteditable='true']";
  const at = (e) => [e.clientX, e.clientY];
  const onBall = (p) => Math.hypot(p[0] - GLASS.pos[0], p[1] - GLASS.pos[1]) <= glassRadius() * 1.08;

  window.addEventListener("pointerdown", (e) => {
    if (homeView.classList.contains("hidden")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const p = at(e);
    const hit = onBall(p);
    if (!GLASS.active) {
      // docked in the box: only a click on the ball itself wakes it
      if (!hit) return;
      if (e.target && e.target.closest && e.target.closest(INTERACTIVE) && !hit) return;
      GLASS.active = true;
      document.body.classList.add("glass-active");
      GLASS.dragging = true;
      GLASS.moved = false;
      GLASS.grab = [GLASS.pos[0] - p[0], GLASS.pos[1] - p[1]];
      e.preventDefault();
      document.body.classList.add("glass-grabbing");
      glassMoveTo(p[0] + GLASS.grab[0], p[1] + GLASS.grab[1]);
      return;
    }
    // active: grab the ball, or click-drag from empty space anywhere on the page
    if (e.pointerType === "touch" && !hit) return;
    if (!hit && e.target && e.target.closest && e.target.closest(INTERACTIVE)) return;
    e.preventDefault();
    GLASS.dragging = true;
    GLASS.moved = false;
    GLASS.grab = hit ? [GLASS.pos[0] - p[0], GLASS.pos[1] - p[1]] : [0, 0];
    document.body.classList.add("glass-grabbing");
    glassMoveTo(p[0] + GLASS.grab[0], p[1] + GLASS.grab[1]);
  }, { passive: false });

  window.addEventListener("pointermove", (e) => {
    if (homeView.classList.contains("hidden")) return;
    const p = at(e);
    if (GLASS.dragging) {
      glassMoveTo(p[0] + GLASS.grab[0], p[1] + GLASS.grab[1]);
      GLASS.moved = true;
      return;
    }
    if (e.pointerType === "mouse") {
      const over = onBall(p);
      const busy = !!(e.target && e.target.closest && e.target.closest(INTERACTIVE));
      // grab cursor: over the ball, or anywhere drag-able once the ball is active
      const visible = GLASS.active || (() => { const r = glassPanelRect(); return r && r.top >= 0 && r.bottom <= window.innerHeight; })();
      document.body.classList.toggle("glass-grab", visible && !busy && (over || GLASS.active) && !(over && busy));
    }
  }, { passive: true });

  const release = () => {
    if (!GLASS.dragging) return;
    GLASS.dragging = false;
    document.body.classList.remove("glass-grabbing");
    if (GLASS.moved) {
      GLASS.suppressClick = true;
      setTimeout(() => { GLASS.suppressClick = false; }, 0);
    }
    // dragged and dropped back into the box -> the ball rests there (inactive) again.
    // A plain click (no movement) just switches it on.
    if (GLASS.moved && glassInBox(GLASS.target[0], GLASS.target[1])) {
      GLASS.active = false;
      document.body.classList.remove("glass-active");
    }
  };
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);

  // swallow the click that follows a drag so buttons underneath are not triggered
  window.addEventListener("click", (e) => {
    if (GLASS.suppressClick) {
      e.preventDefault();
      e.stopPropagation();
      GLASS.suppressClick = false;
    }
  }, true);

  window.addEventListener("keydown", (e) => {
    if (homeView.classList.contains("hidden")) return;
    const tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if (e.key === "Enter" || e.key === " ") {
      if (onBall([GLASS.pos[0], GLASS.pos[1]]) && document.activeElement === cv) {
        e.preventDefault();
        if (!GLASS.active) {
          GLASS.active = true;
          document.body.classList.add("glass-active");
        } else if (glassInBox(GLASS.target[0], GLASS.target[1])) {
          glassDock();
        }
      }
      return;
    }
    const step = { ArrowLeft: [-36, 0], ArrowRight: [36, 0], ArrowUp: [0, -36], ArrowDown: [0, 36] }[e.key];
    if (!step) return;
    e.preventDefault();
    if (!GLASS.active) {
      GLASS.active = true;
      document.body.classList.add("glass-active");
      const h = glassHome();
      GLASS.target = [h[0], h[1]];
    }
    glassMoveTo(GLASS.target[0] + step[0], GLASS.target[1] + step[1]);
  });

  // window resize / scroll while docked: keep it resting in the box
  window.addEventListener("resize", () => {
    if (!GLASS.active) glassDock();
  });
}

function glassFrame(ms) {
  requestAnimationFrame(glassFrame);
  const layer = GLASS.layer;
  if (!layer || layer.classList.contains("hidden") || homeView.classList.contains("hidden")) {
    GLASS.prev = ms;
    return;
  }
  const dt = Math.min((ms - GLASS.prev) / 1000, 0.033) || 0.016;
  GLASS.prev = ms;
  const W = window.innerWidth || document.documentElement.clientWidth;
  const H = window.innerHeight || document.documentElement.clientHeight;
  if (!W || !H) return;
  const { cv, gl, txt } = GLASS;
  if (W !== GLASS.W || H !== GLASS.H) {
    const first = !GLASS.W;
    GLASS.W = W; GLASS.H = H;
    GLASS.d = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = txt.width = Math.round(W * GLASS.d);
    cv.height = txt.height = Math.round(H * GLASS.d);
    gl.viewport(0, 0, cv.width, cv.height);
    if (!GLASS.active) {
      glassDock();
    } else {
      GLASS.pos = [Math.max(0, Math.min(W, GLASS.pos[0])), Math.max(0, Math.min(H, GLASS.pos[1]))];
      GLASS.target = [Math.max(0, Math.min(W, GLASS.target[0])), Math.max(0, Math.min(H, GLASS.target[1]))];
    }
  }

  if (!GLASS.active) {
    // parked in the box like a switch: stays put; when the box scrolls out of view
    // (partly or fully), the ball does not show.
    const r = glassPanelRect();
    if (!r) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      return;
    }
    const h = glassHome();
    // ease back to the box centre if it was just dropped there
    const f = 1 - Math.exp(-16 * dt);
    GLASS.pos[0] += (h[0] - GLASS.pos[0]) * f;
    GLASS.pos[1] += (h[1] - GLASS.pos[1]) * f;
    GLASS.target = [h[0], h[1]];
    GLASS.v = [0, 0];
    const visible = r.top >= 0 && r.bottom <= H;
    if (!visible) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      return;
    }
    glassDrawField(ms / 1000);
  } else {
    // active: scrolls the whole page with the ball; lines scroll sideways only
    glassDrawField(GLASS.still ? 0 : ms / 1000);
    const k = GLASS.dragging ? 26 : 8;
    const f = 1 - Math.exp(-k * dt);
    GLASS.pos[0] += (GLASS.target[0] - GLASS.pos[0]) * f;
    GLASS.pos[1] += (GLASS.target[1] - GLASS.pos[1]) * f;
  }

  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, txt);
  gl.uniform2f(GLASS.u.S, W, H);
  gl.uniform2f(GLASS.u.C, GLASS.pos[0], GLASS.pos[1]);
  gl.uniform1f(GLASS.u.D, GLASS.d);
  gl.uniform1f(GLASS.u.R, glassRadius());
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* ---------- landing: register demo ---------- */

const DEMO_CHOICES = [
  {
    text: "Could I have a coffee, please?",
    verdict: "✓ Appropriate",
    verdictClass: "is-good",
    meter: 5,
    meterClass: "on-green",
    feedback: "Lovely. “Could I have …, please?” is polite and natural in a cafe. The server feels respected and you get your coffee.",
  },
  {
    text: "I want a coffee.",
    verdict: "⚠ A bit direct",
    verdictClass: "is-warn",
    meter: 3,
    meterClass: "on-yellow",
    feedback: "Not wrong, but “I want” sounds blunt. “I’d like a coffee” or “Could I have a coffee, please?” sounds friendlier.",
  },
  {
    text: "Give me coffee.",
    verdict: "✗ Too direct",
    verdictClass: "is-bad",
    meter: 1,
    meterClass: "on-red",
    feedback: "In a cafe, “Give me …” sounds like an order. Try “Could I have a coffee, please?”: same meaning, much better register.",
  },
];

let demoTypingTimer = null;

function renderDemo() {
  if (!lpDemoChoices) return;
  lpDemoChoices.innerHTML = "";
  DEMO_CHOICES.forEach((choice, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lp-demo-choice";
    btn.textContent = choice.text;
    btn.addEventListener("click", () => chooseDemo(index));
    lpDemoChoices.appendChild(btn);
  });
  if (demoTypingTimer) clearInterval(demoTypingTimer);
  if (lpDemoVerdict) {
    lpDemoVerdict.textContent = "Your reply appears here…";
    lpDemoVerdict.className = "demo-verdict";
  }
  if (lpDemoFeedback) lpDemoFeedback.textContent = "";
  renderMeter(lpDemoMeter, 0, "");
}

function chooseDemo(index) {
  const choice = DEMO_CHOICES[index];
  if (!choice) return;
  Array.from(lpDemoChoices.children).forEach((btn, i) => {
    btn.classList.remove("is-chosen", "is-good", "is-bad");
    if (i === index) {
      btn.classList.add("is-chosen");
      btn.classList.add(choice.meter >= 5 ? "is-good" : "is-bad");
    }
  });

  renderMeter(lpDemoMeter, choice.meter, choice.meterClass);

  if (demoTypingTimer) clearInterval(demoTypingTimer);
  const finalText = choice.verdict;
  let shown = 0;
  lpDemoVerdict.className = `demo-verdict ${choice.verdictClass}`;
  lpDemoVerdict.textContent = "";
  demoTypingTimer = setInterval(() => {
    shown += 1;
    lpDemoVerdict.textContent = finalText.slice(0, shown);
    if (shown >= finalText.length) {
      clearInterval(demoTypingTimer);
      demoTypingTimer = null;
    }
  }, 42);

  lpDemoFeedback.textContent = "";
  const fb = document.createElement("strong");
  fb.textContent = "Feedback: ";
  lpDemoFeedback.appendChild(fb);
  lpDemoFeedback.appendChild(document.createTextNode(choice.feedback));
}

function initDemo() {
  renderDemo();
  if (lpDemoReset) lpDemoReset.addEventListener("click", renderDemo);
}

/* ==========================================================================
   Lesson library
   ========================================================================== */

function showLibrary() {
  renderLibrary();
  showView(libraryView);
}

function renderLibrary() {
  if (!libraryUnits) return;
  libraryUnits.innerHTML = "";
  groupByUnit(state.scenarios).forEach((unit) => {
    const section = document.createElement("section");
    section.className = "lib-unit";

    const head = document.createElement("div");
    head.className = "lib-unit-head";
    const title = document.createElement("h2");
    title.className = "lib-unit-title";
    title.textContent = `Unit ${unit.level}: ${unit.title}`;
    const badge = document.createElement("span");
    badge.className = "lp-unit-badge";
    badge.textContent = unit.cefr;
    const meta = document.createElement("p");
    meta.className = "lib-unit-meta";
    meta.textContent = `${unit.lessons.length} lessons`;
    head.append(title, badge, meta);

    const grid = document.createElement("div");
    grid.className = "lib-grid";
    unit.lessons.forEach((scenario) => {
      const card = buildLessonCard(scenario, "lib-card");
      grid.appendChild(card);
    });

    section.append(head, grid);
    libraryUnits.appendChild(section);
  });
}

/* ==========================================================================
   Lesson materials
   ========================================================================== */

function openLesson(scenario) {
  state.activeScenario = scenario;

  if (lessonCrumb) lessonCrumb.textContent = `Unit ${scenario.level} · Lesson ${scenario.lesson || 1}`;
  lessonMeta.textContent = lessonMetaLine(scenario);
  lessonTitle.textContent = scenario.title;
  lessonSituation.textContent = situationLine(scenario);
  lessonGoal.textContent = `Goal: ${scenario.goal}`;

  lessonObjectives.innerHTML = "";
  (scenario.objectives || []).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    lessonObjectives.appendChild(li);
  });

  lessonPhrases.innerHTML = "";
  const groups = new Map();
  (scenario.phrases || []).forEach((item) => {
    if (!groups.has(item.function)) groups.set(item.function, []);
    groups.get(item.function).push(item.phrase);
  });
  groups.forEach((phrases, fn) => {
    const group = document.createElement("div");
    group.className = "phrase-group";

    const label = document.createElement("p");
    label.className = "phrase-function";
    label.textContent = fn;

    const list = document.createElement("ul");
    phrases.forEach((phrase) => {
      const li = document.createElement("li");
      li.textContent = phrase;
      list.appendChild(li);
    });

    group.append(label, list);
    lessonPhrases.appendChild(group);
  });

  lessonDialogue.innerHTML = "";
  (scenario.model_dialogue || []).forEach((line) => {
    const article = document.createElement("article");
    article.className = `message ${line.role === "learner" ? "message-learner" : "message-character"}`;

    const speaker = document.createElement("p");
    speaker.className = "message-speaker";
    speaker.textContent = line.role === "learner" ? "You" : "Character";

    const body = document.createElement("p");
    body.className = "message-text";
    body.textContent = line.text;

    article.append(speaker, body);
    lessonDialogue.appendChild(article);
  });

  lessonVocabulary.innerHTML = "";
  (scenario.vocabulary || []).forEach((item) => {
    const dt = document.createElement("dt");
    dt.textContent = item.word;
    const dd = document.createElement("dd");
    dd.textContent = item.meaning;
    lessonVocabulary.append(dt, dd);
  });

  lessonTips.innerHTML = "";
  (scenario.tips || []).forEach((tip) => {
    const li = document.createElement("li");
    li.textContent = tip;
    lessonTips.appendChild(li);
  });

  if (lessonTime) {
    const comments = (scenario.model_dialogue || []).filter((l) => l.role === "learner").length;
    lessonTime.textContent = `${scenario.max_turns || 4} voice turns · ${scenario.max_turns || 4}-7 min`;
  }

  const next = nextLessonAfter(scenario);
  if (lessonNextBtn) {
    if (next) {
      lessonNextBtn.classList.remove("hidden");
      lessonNextBtn.textContent = `Next: ${next.title} →`;
      lessonNextBtn.onclick = () => navigate(`#/lesson/${encodeURIComponent(next.id)}`);
    } else {
      lessonNextBtn.classList.add("hidden");
      lessonNextBtn.onclick = null;
    }
  }

  showView(lessonView);
}

/* ==========================================================================
   Warm-up
   ========================================================================== */

function openWarmup(scenario) {
  state.activeScenario = scenario;
  if (warmupCrumbLink) {
    warmupCrumbLink.textContent = `Unit ${scenario.level} · Lesson ${scenario.lesson || 1}`;
    warmupCrumbLink.href = `#/lesson/${encodeURIComponent(scenario.id)}`;
  }
  warmupMeta.textContent = lessonMetaLine(scenario);
  warmupTitle.textContent = scenario.title;
  warmupSituation.textContent = situationLine(scenario);
  warmupGoalInline(scenario);

  warmupQuestions.innerHTML = "";
  scenario.warmup.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "warmup-card";

    const question = document.createElement("p");
    question.className = "warmup-question";
    question.textContent = `${index + 1}. ${item.question}`;

    const optionsWrap = document.createElement("div");
    optionsWrap.className = "warmup-options";

    const whyBox = document.createElement("p");
    whyBox.className = "warmup-why hidden";

    const shuffled = shuffleArray(item.options);
    shuffled.forEach((optionText) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "warmup-option";
      btn.textContent = optionText;

      btn.addEventListener("click", () => {
        const isCorrect = optionText === item.answer;
        Array.from(optionsWrap.children).forEach((child) => {
          child.classList.remove("is-correct", "is-wrong");
          if (child.textContent === item.answer) {
            child.classList.add("is-correct");
          }
        });
        if (!isCorrect) {
          btn.classList.add("is-wrong");
        }
        const prefix = isCorrect ? "✓ Best choice: " : "⚠ Try another phrasing: ";
        whyBox.textContent = prefix + item.why;
        whyBox.classList.remove("hidden");
      });

      optionsWrap.appendChild(btn);
    });

    card.append(question, optionsWrap, whyBox);
    warmupQuestions.appendChild(card);
  });

  showView(warmupView);
}

function warmupGoalInline(scenario) {
  // the warm-up header shows the situation; goal is in the materials view.
  const el = document.getElementById("warmup-situation");
  if (el) el.textContent = `${situationLine(scenario)}  Goal: ${scenario.goal}`;
}

/* ==========================================================================
   Role-play session
   ========================================================================== */

function setStatus(text) {
  roleplayStatus.textContent = text;
}

function showError(message) {
  if (!message) {
    roleplayError.textContent = "";
    roleplayError.classList.add("hidden");
    return;
  }
  roleplayError.textContent = message;
  roleplayError.classList.remove("hidden");
}

function showTypingBox(show) {
  textTurnForm.classList.toggle("hidden", !show);
  toggleTypeBtn.textContent = show ? "Hide typing box" : "Type instead";
}

function setShowText(visible) {
  state.showText = visible;
  chatLog.classList.toggle("hide-character-text", !visible);
  toggleTextBtn.setAttribute("aria-pressed", String(visible));
  toggleTextBtn.textContent = visible ? "Hide text" : "Show text";
}

function setBusy(isBusy) {
  state.busy = isBusy;
  recordBtn.disabled = isBusy;
  toggleTypeBtn.disabled = isBusy || state.recording;
  sendTextBtn.disabled = isBusy || state.recording;
  textInput.disabled = isBusy || state.recording;
  backHomeBtn.disabled = isBusy;
  hintBtn.disabled = isBusy;
  finishBtn.disabled = isBusy || state.recording || state.learnerTurns === 0;
}

function updateTurnCounter() {
  if (!state.activeScenario) return;
  turnCounter.textContent = `Turn ${state.learnerTurns} of ${state.activeScenario.max_turns}`;
  finishBtn.disabled = state.busy || state.recording || state.learnerTurns === 0;
}

function formatSeconds(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function stopPlayback() {
  if (state.currentAudio) {
    state.currentAudio.pause();
    state.currentAudio.currentTime = 0;
    state.currentAudio = null;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  if (!state.busy && !state.recording) {
    setStatus(state.readyText);
  }
}

function cleanupAudioUrls() {
  stopPlayback();
  state.objectUrls.forEach((url) => URL.revokeObjectURL(url));
  state.objectUrls = [];
}

function clearRecordingTimers() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
  if (state.autoStopTimeout) {
    clearTimeout(state.autoStopTimeout);
    state.autoStopTimeout = null;
  }
}

function releaseMicStream() {
  if (state.mediaStream) {
    state.mediaStream.getTracks().forEach((track) => track.stop());
    state.mediaStream = null;
  }
}

function cancelRecording() {
  state.recordingCancelled = true;
  clearRecordingTimers();
  if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
    state.mediaRecorder.stop();
  } else {
    releaseMicStream();
  }
  state.recording = false;
  recordBtn.textContent = "Record your reply";
  recordBtn.classList.remove("is-recording");
  recordTimer.classList.add("hidden");
}

function base64ToBlobUrl(base64, mimeType) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || "audio/wav" });
  const url = URL.createObjectURL(blob);
  state.objectUrls.push(url);
  return url;
}

function playAudioUrl(url, rate) {
  stopPlayback();
  const audio = new Audio(url);
  audio.playbackRate = rate;
  state.currentAudio = audio;
  setStatus("Playing");

  audio.addEventListener("ended", () => {
    if (state.currentAudio === audio) {
      state.currentAudio = null;
      if (!state.busy && !state.recording) setStatus(state.readyText);
    }
  });

  audio.play().catch(() => {
    if (state.currentAudio === audio) {
      state.currentAudio = null;
    }
    if (!state.busy && !state.recording) setStatus(state.readyText);
  });
}

function speakFallback(text, rate) {
  stopPlayback();
  if (!("speechSynthesis" in window)) return;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  utterance.onstart = () => setStatus("Playing");
  utterance.onend = () => {
    if (!state.busy && !state.recording) setStatus(state.readyText);
  };
  utterance.onerror = () => {
    if (!state.busy && !state.recording) setStatus(state.readyText);
  };
  window.speechSynthesis.speak(utterance);
}

function appendCharacterMessage(text, audioBase64, audioMime) {
  state.characterReplies += 1;
  const clipIndex = state.characterReplies;

  const article = document.createElement("article");
  article.className = "message message-character";

  const speaker = document.createElement("p");
  speaker.className = "message-speaker";
  speaker.textContent = "Character";

  const body = document.createElement("p");
  body.className = "message-text character-reply-text";
  body.textContent = text;

  const hiddenNote = document.createElement("p");
  hiddenNote.className = "hidden-text-note";
  hiddenNote.textContent = "Text hidden for listening practice. Click \"Show text\" to read.";

  const controls = document.createElement("div");
  controls.className = "audio-controls";

  const playBtn = document.createElement("button");
  playBtn.type = "button";
  playBtn.className = "btn-small";
  playBtn.textContent = "Play";

  const slowBtn = document.createElement("button");
  slowBtn.type = "button";
  slowBtn.className = "btn-small";
  slowBtn.textContent = "Slow 0.75×";

  let audioUrl = null;
  if (audioBase64) {
    audioUrl = base64ToBlobUrl(audioBase64, audioMime);
    playBtn.addEventListener("click", () => playAudioUrl(audioUrl, 1.0));
    slowBtn.addEventListener("click", () => playAudioUrl(audioUrl, 0.75));
    controls.append(playBtn, slowBtn);

    const ext = audioMime === "audio/mpeg" ? "mp3" : "wav";
    const downloadLink = document.createElement("a");
    downloadLink.className = "btn-small";
    downloadLink.href = audioUrl;
    downloadLink.download = `${state.activeScenario.id}-reply-${clipIndex}.${ext}`;
    downloadLink.textContent = "Download";
    controls.appendChild(downloadLink);
  } else if ("speechSynthesis" in window) {
    playBtn.addEventListener("click", () => speakFallback(text, 1.0));
    slowBtn.addEventListener("click", () => speakFallback(text, 0.75));
    controls.append(playBtn, slowBtn);
  } else {
    const note = document.createElement("span");
    note.className = "status-note";
    note.textContent = "Audio playback unavailable in this browser.";
    controls.appendChild(note);
  }

  article.append(speaker, body, hiddenNote, controls);
  chatLog.appendChild(article);

  if (audioUrl) {
    playAudioUrl(audioUrl, 1.0);
  } else {
    speakFallback(text, 1.0);
  }
}

function appendLearnerMessage(text, feedback) {
  const article = document.createElement("article");
  article.className = "message message-learner";

  const speaker = document.createElement("p");
  speaker.className = "message-speaker";
  speaker.textContent = "You";

  const body = document.createElement("p");
  body.className = "message-text";
  body.textContent = text;

  article.append(speaker, body);

  if (feedback) {
    const details = document.createElement("details");
    details.className = "feedback-details";

    const summary = document.createElement("summary");
    const badge = APPROPRIATENESS_LABELS[feedback.appropriateness] || feedback.appropriateness;
    summary.textContent = `Feedback · ${badge}`;

    const feedbackBody = document.createElement("div");
    feedbackBody.className = "feedback-body";

    const good = document.createElement("p");
    good.innerHTML = "<strong>Good:</strong> ";
    good.append(document.createTextNode(feedback.good));

    const improve = document.createElement("p");
    improve.innerHTML = "<strong>Improve:</strong> ";
    improve.append(document.createTextNode(feedback.improve));

    const better = document.createElement("p");
    better.innerHTML = "<strong>Better phrase:</strong> ";
    better.append(document.createTextNode(feedback.better_phrase));

    feedbackBody.append(good, improve, better);
    details.append(summary, feedbackBody);
    article.appendChild(details);
  }

  chatLog.appendChild(article);
}

async function parseApiResponse(response, fallbackMessage) {
  const raw = await response.text();
  let data = null;
  try {
    data = raw ? JSON.parse(raw) : null;
  } catch (error) {
    data = null;
  }
  if (!response.ok) {
    throw new Error((data && data.detail) || fallbackMessage);
  }
  if (!data) {
    throw new Error(fallbackMessage);
  }
  return data;
}

async function callTurnApi({ text = null, audioBlob = null, audioFilename = null } = {}) {
  const formData = new FormData();
  formData.append("scenario_id", state.activeScenario.id);
  formData.append("history", JSON.stringify(state.history));
  if (audioBlob) {
    formData.append("audio", audioBlob, audioFilename || "recording.webm");
  } else if (text !== null) {
    formData.append("text", text);
  }

  let response;
  try {
    response = await fetch("/api/turn", {
      method: "POST",
      body: formData,
    });
  } catch (error) {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }

  return parseApiResponse(response, "Something went wrong. Please try again.");
}

async function submitTurn({ text = null, audioBlob = null, audioFilename = null } = {}) {
  stopPlayback();
  showError("");
  setBusy(true);
  setStatus("Thinking…");

  try {
    const data = await callTurnApi({ text, audioBlob, audioFilename });
    const transcript = data.transcript || text || "(inaudible)";

    state.history.push({ role: "learner", text: transcript });
    state.history.push({ role: "character", text: data.reply });
    state.learnerTurns += 1;

    if (data.goal_reached) {
      state.readyText = "Goal reached: finish for your report, or keep going.";
    }

    appendLearnerMessage(transcript, data.feedback);
    updateTurnCounter();
    textInput.value = "";
    setBusy(false);
    appendCharacterMessage(data.reply, data.audio_base64, data.audio_mime);
  } catch (error) {
    setBusy(false);
    showError(error.message);
    setStatus(state.readyText);
  }
}

function pickSupportedMimeType() {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return "";
  }
  for (const candidate of MIME_CANDIDATES) {
    if (MediaRecorder.isTypeSupported(candidate)) {
      return candidate;
    }
  }
  return "";
}

function stripCodecSuffix(mimeType) {
  return (mimeType || "").split(";")[0].trim().toLowerCase();
}

async function startRecording() {
  if (state.busy || state.recording) return;

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
    showError("Audio recording is not supported in this browser or requires HTTPS. You can type your reply below.");
    showTypingBox(true);
    return;
  }

  stopPlayback();
  showError("");

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (error) {
    const name = error ? error.name : "";
    if (name === "NotAllowedError" || name === "PermissionDeniedError") {
      showError(
        "Microphone access was denied. Click the lock or microphone icon in your browser's address bar to allow microphone access, or type your reply below."
      );
    } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      showError(
        "No microphone was found on this device. Connect a microphone or type your reply below."
      );
    } else if (name === "NotReadableError" || name === "TrackStartError") {
      showError(
        "Your microphone is busy in another app. Close the other app or type your reply below."
      );
    } else {
      showError(
        "Could not access your microphone. Please check your device settings or type your reply below."
      );
    }
    showTypingBox(true);
    textInput.focus();
    return;
  }

  state.mediaStream = stream;
  state.audioChunks = [];
  state.recordingCancelled = false;
  state.selectedMimeType = pickSupportedMimeType();

  let recorder;
  try {
    recorder = state.selectedMimeType
      ? new MediaRecorder(stream, { mimeType: state.selectedMimeType })
      : new MediaRecorder(stream);
  } catch (error) {
    releaseMicStream();
    showError("Could not start audio recording on this device. Please type your reply below.");
    showTypingBox(true);
    return;
  }

  state.mediaRecorder = recorder;
  recorder.addEventListener("dataavailable", (event) => {
    if (event.data && event.data.size > 0) {
      state.audioChunks.push(event.data);
    }
  });

  recorder.addEventListener("stop", async () => {
    clearRecordingTimers();
    releaseMicStream();
    state.recording = false;
    recordBtn.textContent = "Record your reply";
    recordBtn.classList.remove("is-recording");
    recordTimer.classList.add("hidden");
    setBusy(false);

    if (state.recordingCancelled) {
      return;
    }

    const rawMime = recorder.mimeType || state.selectedMimeType || "audio/webm";
    const cleanMime = stripCodecSuffix(rawMime) || "audio/webm";
    const ext = MIME_TO_EXT[cleanMime] || "webm";
    const blob = new Blob(state.audioChunks, { type: cleanMime });

    if (blob.size === 0) {
      showError("No audio was recorded. Please try again or type your reply.");
      setStatus(state.readyText);
      return;
    }

    await submitTurn({ audioBlob: blob, audioFilename: `recording.${ext}` });
  });

  state.recording = true;
  state.recordStartedAt = Date.now();
  recordBtn.textContent = "Stop recording";
  recordBtn.classList.add("is-recording");
  toggleTypeBtn.disabled = true;
  sendTextBtn.disabled = true;
  textInput.disabled = true;
  finishBtn.disabled = true;
  setStatus("Recording");
  recordTimer.textContent = "0:00 / 1:00";
  recordTimer.classList.remove("hidden");

  state.timerInterval = setInterval(() => {
    const elapsed = Math.min(
      MAX_RECORD_SECONDS,
      Math.floor((Date.now() - state.recordStartedAt) / 1000)
    );
    recordTimer.textContent = `${formatSeconds(elapsed)} / 1:00`;
  }, 250);

  state.autoStopTimeout = setTimeout(() => {
    if (state.recording) {
      stopRecording();
    }
  }, MAX_RECORD_SECONDS * 1000);

  recorder.start();
}

function stopRecording() {
  if (!state.recording || !state.mediaRecorder) return;
  if (state.mediaRecorder.state !== "inactive") {
    state.mediaRecorder.stop();
  }
}

async function startRoleplay(scenario) {
  cancelRecording();
  cleanupAudioUrls();
  state.activeScenario = scenario;
  state.history = [];
  state.learnerTurns = 0;
  state.characterReplies = 0;
  state.readyText = "Ready";
  state.lastReport = null;

  roleplayMeta.textContent = lessonMetaLine(scenario);
  roleplayTitle.textContent = scenario.title;
  roleplayGoal.textContent = `Goal: ${scenario.goal}`;

  hintsList.innerHTML = "";
  scenario.hints.forEach((hint) => {
    const li = document.createElement("li");
    li.textContent = hint;
    hintsList.appendChild(li);
  });
  hintsBox.classList.add("hidden");
  hintBtn.setAttribute("aria-expanded", "false");
  hintBtn.textContent = "Useful phrases";

  setShowText(true);
  chatLog.innerHTML = "";
  textInput.value = "";
  showError("");
  showTypingBox(false);
  updateTurnCounter();
  showView(roleplayView);

  setBusy(true);
  setStatus("Thinking…");
  try {
    const data = await callTurnApi();
    state.history.push({ role: "character", text: data.reply });
    setBusy(false);
    appendCharacterMessage(data.reply, data.audio_base64, data.audio_mime);
  } catch (error) {
    setBusy(false);
    showError(error.message);
    setStatus(state.readyText);
  }
}

function enterRoleplay(scenario) {
  const inProgress = state.activeScenario && state.activeScenario.id === scenario.id && state.learnerTurns > 0;
  if (inProgress) {
    showView(roleplayView);
    return;
  }
  startRoleplay(scenario);
}

/* ==========================================================================
   Report
   ========================================================================== */

function renderReport(report) {
  const scenario = state.activeScenario;
  reportMeta.textContent = lessonMetaLine(scenario);
  reportSummary.textContent = report.summary;

  const previous = state.reportsByScenario[scenario.id];
  if (previous) {
    reportPrevious.textContent =
      `Previous attempt: task ${previous.task_completion}/5 · ` +
      `language ${previous.language}/5 · appropriateness ${previous.appropriateness}/5`;
    reportPrevious.classList.remove("hidden");
  } else {
    reportPrevious.textContent = "";
    reportPrevious.classList.add("hidden");
  }
  state.reportsByScenario[scenario.id] = {
    task_completion: report.task_completion,
    language: report.language,
    appropriateness: report.appropriateness,
  };

  const scoreItems = [
    ["Task completion", report.task_completion],
    ["Language", report.language],
    ["Appropriateness", report.appropriateness],
  ];
  reportScores.innerHTML = "";
  scoreItems.forEach(([label, value]) => {
    const card = document.createElement("div");
    card.className = "score-card";

    const labelEl = document.createElement("p");
    labelEl.className = "score-label";
    labelEl.textContent = label;

    const valueEl = document.createElement("p");
    valueEl.className = "score-value";
    valueEl.textContent = `${value} / 5`;

    card.append(labelEl, valueEl);
    reportScores.appendChild(card);
  });

  reportStrengths.innerHTML = "";
  report.strengths.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    reportStrengths.appendChild(li);
  });

  reportNextSteps.innerHTML = "";
  report.next_steps.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    reportNextSteps.appendChild(li);
  });

  reportSelfCheck.innerHTML = "";
  (scenario.review_checklist || []).forEach((item) => {
    const label = document.createElement("label");
    label.className = "self-check-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";

    const span = document.createElement("span");
    span.textContent = item;

    label.append(checkbox, span);
    reportSelfCheck.appendChild(label);
  });

  showView(reportView);
}

function showReportFor(scenario) {
  if (state.lastReport && state.lastReport.scenarioId === scenario.id) {
    state.activeScenario = scenario;
    renderReport(state.lastReport.report);
    return;
  }
  // A report can only be shown right after a session in this tab.
  navigate(`#/lesson/${encodeURIComponent(scenario.id)}`);
}

async function finishAndGetReport() {
  if (state.busy || state.recording || !state.activeScenario || state.learnerTurns === 0) return;

  stopPlayback();
  showError("");
  setBusy(true);
  setStatus("Thinking…");

  try {
    let response;
    try {
      response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario_id: state.activeScenario.id,
          history: state.history,
        }),
      });
    } catch (error) {
      throw new Error("Could not reach the server. Check your connection and try again.");
    }
    const data = await parseApiResponse(response, "Could not create report. Please try again.");
    setBusy(false);
    cleanupAudioUrls();
    state.lastReport = { scenarioId: state.activeScenario.id, report: data };
    navigate(`#/lesson/${encodeURIComponent(state.activeScenario.id)}/report`);
  } catch (error) {
    setBusy(false);
    showError(error.message);
    setStatus(state.readyText);
  }
}

/* ==========================================================================
   Data + event wiring
   ========================================================================== */

async function loadLevels() {
  try {
    const response = await fetch("/api/scenarios");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    state.scenarios = await response.json();
    renderHome(state.scenarios);
    const initialHash = window.location.hash;
    handleRoute();
    // in-page anchors only make sense on the landing page
    if (initialHash && !initialHash.startsWith("#/")) {
      const el = document.getElementById(initialHash.slice(1));
      if (el) el.scrollIntoView({ block: "start" });
    }
  } catch (error) {
    if (lpUnitPanel) {
      lpUnitPanel.innerHTML =
        '<p class="status-note">Could not load lessons. Please refresh the page.</p>';
    }
  }
}

function startFirstLesson() {
  const first = state.scenarios[0];
  if (first) navigate(`#/lesson/${encodeURIComponent(first.id)}`);
}

if (startCourseBtn) startCourseBtn.addEventListener("click", startFirstLesson);

initUnitBrowserEvents();

lessonWarmupBtn.addEventListener("click", () => {
  if (state.activeScenario) {
    navigate(`#/lesson/${encodeURIComponent(state.activeScenario.id)}/warmup`);
  }
});

warmupBackBtn.addEventListener("click", () => {
  if (state.activeScenario) {
    navigate(`#/lesson/${encodeURIComponent(state.activeScenario.id)}`);
  } else {
    navigate("#/lessons");
  }
});

startRoleplayBtn.addEventListener("click", () => {
  if (state.activeScenario) {
    navigate(`#/lesson/${encodeURIComponent(state.activeScenario.id)}/play`);
  }
});

hintBtn.addEventListener("click", () => {
  const isHidden = hintsBox.classList.contains("hidden");
  hintsBox.classList.toggle("hidden", !isHidden);
  hintBtn.setAttribute("aria-expanded", String(isHidden));
  hintBtn.textContent = isHidden ? "Hide phrases" : "Useful phrases";
});

toggleTextBtn.addEventListener("click", () => {
  setShowText(!state.showText);
});

finishBtn.addEventListener("click", finishAndGetReport);

recordBtn.addEventListener("click", () => {
  if (state.busy) return;
  if (state.recording) {
    stopRecording();
  } else {
    startRecording();
  }
});

toggleTypeBtn.addEventListener("click", () => {
  if (state.busy || state.recording) return;
  const isHidden = textTurnForm.classList.contains("hidden");
  showTypingBox(isHidden);
  if (isHidden) {
    textInput.focus();
  }
});

textTurnForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (state.busy || state.recording || !state.activeScenario) return;

  const message = textInput.value.trim();
  if (!message) return;

  await submitTurn({ text: message });
  textInput.focus();
});

backHomeBtn.addEventListener("click", () => {
  if (state.busy) return;
  cancelRecording();
  cleanupAudioUrls();
  if (state.activeScenario) {
    navigate(`#/lesson/${encodeURIComponent(state.activeScenario.id)}`);
  } else {
    navigate("#/");
  }
});

tryAgainBtn.addEventListener("click", () => {
  if (state.activeScenario) {
    state.learnerTurns = 0;
    navigate(`#/lesson/${encodeURIComponent(state.activeScenario.id)}/play`);
  }
});

chooseLevelBtn.addEventListener("click", () => {
  cleanupAudioUrls();
  navigate("#/lessons");
});

function reportAvailable() {
  return !!(
    state.activeScenario &&
    state.lastReport &&
    state.lastReport.scenarioId === state.activeScenario.id
  );
}

function refreshProgressChips() {
  document.querySelectorAll(".progress-step[data-step]").forEach((chip) => {
    if (chip.dataset.step !== "report") return;
    const hasReport = reportAvailable();
    chip.disabled = !hasReport && !chip.classList.contains("is-now");
    chip.title = hasReport
      ? "Open your session report"
      : "Finish the role-play first to unlock the report";
  });
}

function wireProgressNav() {
  document.querySelectorAll(".progress-step[data-step]").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (!state.activeScenario || chip.disabled) return;
      const id = encodeURIComponent(state.activeScenario.id);
      const step = chip.dataset.step;
      if (step === "materials") navigate(`#/lesson/${id}`);
      else if (step === "warmup") navigate(`#/lesson/${id}/warmup`);
      else if (step === "play") {
        if (state.learnerTurns > 0) navigate(`#/lesson/${id}/play`);
        else navigate(`#/lesson/${id}/warmup`);
      } else if (step === "report") {
        if (reportAvailable()) navigate(`#/lesson/${id}/report`);
      }
    });
  });
}

if (reportMaterialsLink) {
  reportMaterialsLink.addEventListener("click", (event) => {
    event.preventDefault();
    if (state.activeScenario) navigate(`#/lesson/${encodeURIComponent(state.activeScenario.id)}`);
  });
}

wireProgressNav();
window.addEventListener("hashchange", handleRoute);

loadLevels();

import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  acts,
  stops,
  projects,
  roles,
  github,
  linkedin,
  email,
} from "./playbill";
import { score } from "./music";
import "./base.css";
import "./house.css";

const titles = ["I", "II", "III", "IV"];
const motion = matchMedia("(prefers-reduced-motion:reduce)");
const clamp = (n) => Math.max(0, Math.min(1, n));
const maxScroll = () =>
  Math.max(1, document.documentElement.scrollHeight - innerHeight);
function links() {
  return (
    <nav className="links" aria-label="Contact">
      <a href={"mailto:" + email}>{email}</a>
      <a href={github}>GitHub ↗</a>
      <a href={linkedin}>LinkedIn ↗</a>
    </nav>
  );
}
function Biography({ section, open }) {
  return (
    <>
      {section === -1 && (
        <>
          <h2>Md Faizan</h2>
          <p>
            Full stack developer working with React, TypeScript, Python, Django
            and PostgreSQL.
          </p>
          {links()}
          <h3>Selected projects</h3>
        </>
      )}
      {projects.map(
        ([name, desc, tools, url], i) =>
          (section === -1 || section === i) && (
            <article key={name}>
              <div className="micro">Project 0{i + 1}</div>
              <h2>{name}</h2>
              <p>{desc}</p>
              <strong>{tools}</strong>
              <a href={github + "/" + url}>View repository ↗</a>
            </article>
          ),
      )}
      {section === -1 && <h3>Experience</h3>}
      {roles.map(
        ([name, role, date, desc], i) =>
          (section === -1 || section === 3 + i) && (
            <article key={name}>
              <div className="micro">{date}</div>
              <h2>{name}</h2>
              <strong>{role}</strong>
              <p>{desc}</p>
            </article>
          ),
      )}
      {section >= 0 ? (
        <button className="return" onClick={() => open(-1)}>
          ← Full program
        </button>
      ) : (
        <small>
          <span className="credit">© 2026 Md Faizan · All rights reserved</span>
          Piano samples by Alexander Holm ·{" "}
          <a href="https://github.com/Tonejs/audio/tree/master/salamander">
            Salamander
          </a>{" "}
          · <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>{" "}
          · <a href="./NOTICES.txt">Credits & licenses</a>
        </small>
      )}
    </>
  );
}
function cue(el, i, p, t, x, y, still) {
  const work = i < 3,
    d = (p - stops[i + 1]) / (work ? 0.054 : 0.037);
  const edge = clamp((Math.abs(d) - 0.44) / 0.56);
  let z = edge * edge * (3 - 2 * edge);
  el.hidden = Math.abs(d) >= 1;
  el.inert = z > 0.54;
  if (el.hidden) return;
  let narrow = innerWidth < 740 || innerHeight > innerWidth;
  const compact = innerHeight < 480;
  let lean = still ? 0 : Math.sin(t * 0.95 + i) * 1.47 + x * 3;
  let left = narrow ? 50 : [24, 74, 31, 50, 51, 50][i];
  let top = (narrow ? [64, 66, 60, 42, 37, 42] : [47, 48, 45, 47, 32, 43])[i];
  if (compact && !work) top = 46;
  let shift = work ? -z * 105 : 0;
  el.style.transform =
    "translate3d(" +
    (left - d * 3) +
    "vw," +
    (top + shift - y * 1.3) +
    "dvh,0) translate(-50%,-50%) perspective(950px) rotateY(" +
    (lean + (i % 2 ? -1 : 1) * (narrow ? 1 : 9) - d * 7) +
    "deg) rotate(" +
    (lean * 0.36 - d * 4) +
    "deg) scale(" +
    (1 + d * 0.12) +
    ")";
  if (!work) {
    el.style.opacity = 1 - z;
    for (let [j, c] of el.querySelectorAll("i").entries()) {
      let f = clamp((Math.abs(d) - 0.32 - 0.15 * Math.sin(j * 0.21)) / 0.5);
      let wave = still ? 0 : Math.sin(t * 1.7 + j * 0.33) * 0.08;
      c.style.transform =
        "translate3d(" +
        d * f * 9 +
        "vw," +
        (wave + f * f * (j % 2 ? 36 : -36)) +
        "dvh," +
        -f * 360 +
        "px) rotateX(" +
        f * 108 +
        "deg)";
    }
  }
}
function App() {
  const root = useRef(),
    canvas = useRef(),
    panel = useRef(),
    music = useRef(),
    hold = useRef();
  const [act, setAct] = useState(0),
    [part, setPart] = useState(-1),
    [error, setError] = useState(false),
    [audio, setAudio] = useState("off"),
    [volume, setVolume] = useState(70),
    [reduced, setReduced] = useState(motion.matches),
    [atEnd, end] = useState(false);
  const stage = useRef({
    x: 0,
    y: 0,
    progress: 0,
    press: false,
    quick: false,
    reduce: motion.matches,
  });
  const state = stage.current;
  const go = (p) => {
    panel.current?.close();
    state.press = false;
    scrollTo(0, p * maxScroll());
    state.progress = p;
  };
  function next(dir) {
    let n =
      dir > 0
        ? stops.find((v) => v > state.progress + 0.012)
        : stops.findLast((v) => v < state.progress - 0.012);
    go(n ?? (dir > 0 ? 1 : 0));
  }
  function open(i) {
    state.frozen = true;
    state.press = false;
    setPart(i);
    if (!panel.current.open) panel.current.showModal();
    panel.current.scrollTop = 0;
    panel.current.querySelector("button").focus({ preventScroll: true });
  }
  async function play() {
    if (audio === "loading") return;
    if (!music.current) {
      setAudio("loading");
      try {
        const track = await score();
        if (state.lost) {
          track.dispose();
          return;
        }
        music.current = track;
      } catch {
        setAudio("retry");
        return;
      }
    }
    music.current.volume(volume / 100);
    music.current.play(audio !== "on");
    setAudio(audio === "on" ? "off" : "on");
  }
  function setMotion(value) {
    state.reduce = value;
    setReduced(value);
  }
  useEffect(() => {
    let lobby = document.getElementById("lobby");
    let labels = [...root.current.querySelectorAll(".cue")],
      final = root.current.querySelector(".final");
    try {
      state.quick = sessionStorage.getItem("encore") === "seen";
    } catch {}
    function reveal() {
      if (root.current.dataset.ready) return;
      lobby.classList.toggle(
        "quick",
        state.reduce || state.quick || state.lost,
      );
      const clearLobby = () => {
        lobby.style.display = "none";
      };
      lobby.addEventListener("transitionend", (e) => {
        if (e.target === lobby && e.propertyName === "clip-path") clearLobby();
      });
      lobby.classList.add("done");
      if (lobby.classList.contains("quick")) clearLobby();
      else setTimeout(clearLobby, 1450);
      lobby.setAttribute("aria-hidden", "true");
      root.current.dataset.ready = "yes";
      try {
        sessionStorage.setItem("encore", "seen");
      } catch {}
    }
    state.status = (n, msg) => {
      lobby.querySelector("b").textContent = msg;
      lobby.querySelector("span").textContent = n;
      lobby
        .querySelectorAll("g path")
        .forEach((g, i) => (g.style.opacity = i <= n * 0.21 ? 1 : 0.14));
    };
    let last = -1,
      over = false;
    state.tick = (p, t, speed, press) => {
      reveal();
      const a = p < 0.151 ? 0 : p < 0.519 ? 1 : p < 0.799 ? 2 : 3;
      if (a !== last) {
        last = a;
        setAct(a);
      }
      if (p > 0.972 !== over) {
        over = !over;
        end(over);
      }
      const still = state.reduce || state.frozen;
      const x = still ? 0 : state.x,
        y = still ? 0 : state.y;
      root.current.dataset.p = p.toFixed(4);
      root.current.style.setProperty("--travel", p);
      labels.forEach((o, i) => cue(o, i, p, t, x, y, still));
      const k = clamp((p - 0.886) / 0.093);
      final.hidden = k === 0;
      final.inert = k < 0.64;
      final.style.opacity = k;
      final.style.transform =
        "perspective(850px) translate3d(" +
        -x * 1.2 +
        "vw," +
        -y * 0.73 +
        "vh," +
        (k - 1) * 460 +
        "px) rotateX(" +
        (1 - k) * 53 +
        "deg)";
      music.current?.update(p, x, speed, press);
    };
    const fail = () => {
      state.lost = true;
      music.current?.dispose();
      music.current = null;
      panel.current?.close();
      reveal();
      setError(true);
    };
    const move = () => {
      state.progress = clamp(scrollY / maxScroll());
    };
    move();
    window.addEventListener("scroll", move, { passive: true });
    // Mobile browser chrome and orientation changes modify the scroll range.
    // Preserve the route position when the viewport changes.
    let lastWidth = innerWidth,
      lastHeight = innerHeight;
    window.addEventListener("resize", () => {
      if (
        state.lost ||
        (lastWidth === innerWidth && lastHeight === innerHeight)
      )
        return;
      lastWidth = innerWidth;
      lastHeight = innerHeight;
      scrollTo(0, state.progress * maxScroll());
    });
    motion.addEventListener("change", (e) => setMotion(e.matches));
    window.onpointermove = (e) => {
      state.x = 2 * clamp(e.clientX / innerWidth) - 1;
      state.y = 2 * clamp(e.clientY / innerHeight) - 1;
      if (state.reduce && e.target === canvas.current)
        music.current?.update(state.progress, state.x, 0, 0);
    };
    window.onpointerdown = (e) => {
      if (e.target === canvas.current || e.target === hold.current)
        state.press = true;
    };
    window.onblur =
      window.onpointerup =
      window.onpointercancel =
        () => (state.press = false);
    window.onkeydown = (e) => {
      if (e.key === "Escape") {
        state.quick = true;
        lobby.classList.add("quick");
      }
      if (
        state.lost ||
        panel.current?.open ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        next(e.key === "ArrowLeft" ? -1 : 1);
      }
      if (
        e.code === "Space" &&
        (!e.target.closest("button,a") || e.target === hold.current)
      ) {
        e.preventDefault();
        state.press = true;
      }
    };
    window.onkeyup = (e) => {
      if (e.code === "Space") state.press = false;
    };
    canvas.current.addEventListener("webglcontextlost", fail);
    if (
      !canvas.current.getContext("webgl2", {
        powerPreference: "high-performance",
        alpha: true,
      })
    )
      fail();
    else
      import("./render")
        .then((m) => m.render(canvas.current, state))
        .catch((e) => {
          console.error(e);
          fail();
        });
  }, []);
  if (error)
    return (
      <main className="house fallback" ref={root} data-ready="yes">
        <img src="./mark.svg" alt="" />
        <h1>Encore</h1>
        <p>
          The 3D stage is unavailable. Read the full program below or{" "}
          <button onClick={() => location.reload()}>retry the stage</button>.
        </p>
        <Biography section={-1} />
      </main>
    );
  return (
    <main ref={root}>
      <h1 className="sr">Encore by Md Faizan, full stack developer</h1>
      <p className="sr">
        Scroll or use left and right arrows to travel through the theater. Hold
        Space to interact. The program includes all projects and contact
        information.
      </p>
      <canvas ref={canvas} aria-hidden="true" />
      <header>
        <button onClick={() => go(0)} aria-label="Md Faizan, return to opening">
          <img src="./mark.svg" alt="" />
          <span>Md Faizan</span>
        </button>
        <button
          onClick={play}
          className="sound"
          aria-pressed={audio === "on"}
          aria-busy={audio === "loading"}
          title={
            audio === "retry"
              ? "Could not load the piano. Try again"
              : "Toggle piano score"
          }
        >
          <i aria-hidden="true">
            {[2, 6, 1, 4, 3].map((n) => (
              <b key={n} style={{ "--n": n }} />
            ))}
          </i>
          Sound {audio}
        </button>
        <button onClick={() => open(-1)} aria-haspopup="dialog">
          Program <i className="stub" />
        </button>
      </header>
      {projects.map(([name], i) => (
        <button
          key={name}
          hidden
          className="cue marquee"
          aria-haspopup="dialog"
          onClick={() => open(i)}
        >
          <small className="micro">Project　0{i + 1}</small>
          <b>{name}</b>
          <small className="micro">Read more　↗</small>
        </button>
      ))}
      {roles.map(([name, role, date], i) => (
        <button
          key={name}
          hidden
          className="cue staff"
          title="Read experience"
          aria-haspopup="dialog"
          onClick={() => open(i + 3)}
        >
          <small className="micro">{date}</small>
          <b>
            {name.split(" ").map((w) => (
              <span key={w}>
                {[...w].map((v, k) => (
                  <i key={k}>{v}</i>
                ))}{" "}
              </span>
            ))}
          </b>
          <span>{role}　↗</span>
        </button>
      ))}
      <section className="final" hidden>
        <span className="micro">Md Faizan　·　Full Stack Developer</span>
        <h2>
          Let’s <em>talk</em>
        </h2>
        {links()}
      </section>
      <footer>
        <button
          className="act"
          title="Open program"
          aria-haspopup="dialog"
          onClick={() => open(-1)}
        >
          <span>Act {titles[act]}</span>
          <i />
          <span>{acts[act]}</span>
        </button>
        <button className="mid" onClick={() => (atEnd ? go(0) : next(1))}>
          {atEnd
            ? "Replay　↺"
            : act === 0
              ? "Scroll to enter　↓"
              : "Continue　↓"}
        </button>
        {act !== 3 ? (
          <button
            ref={hold}
            className="hold"
            onKeyDown={(e) => {
              if (e.key === "Enter") state.press = true;
            }}
            onKeyUp={() => (state.press = false)}
          >
            {["Hold to peek", "Hold to wind", "Hold to play"][act]}
          </button>
        ) : (
          <a href={github}>GitHub ↗</a>
        )}
      </footer>
      <dialog
        ref={panel}
        aria-label="The program"
        className="house"
        onCancel={() => (state.frozen = false)}
        onClose={() => (state.frozen = false)}
        onClick={(e) => {
          if (e.target === panel.current && !e.detail) return;
          let r = panel.current.getBoundingClientRect();
          if (
            e.target === panel.current &&
            (e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom)
          )
            panel.current.close();
        }}
      >
        <div className="cap micro">
          Encore　/　Program
          <button
            aria-label="Close program"
            onClick={() => panel.current.close()}
          >
            Close　×
          </button>
        </div>
        {part === -1 && (
          <>
            <nav className="index" aria-label="Acts">
              {acts.map((v, i) => (
                <button key={v} onClick={() => go([0, 0.25, 0.596, 1][i])}>
                  <small>{titles[i]}</small>
                  {v}
                  <span>↗</span>
                </button>
              ))}
            </nav>
            <div className="preferences">
              <label>
                <input
                  type="checkbox"
                  checked={reduced}
                  onChange={(e) => setMotion(e.target.checked)}
                />{" "}
                Reduce motion
              </label>
              <label className="level">
                Volume
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  aria-valuetext={volume + "%"}
                  onChange={(e) => {
                    const v = e.target.valueAsNumber;
                    setVolume(v);
                    music.current?.volume(v / 100);
                  }}
                />
                <span>{volume}%</span>
              </label>
            </div>
            <p>
              Scroll or swipe through the house. Use ← and → to visit each stop.
              Hold the scene or the space bar to pull the curtain, wind the
              clock or play the keys. Turn on sound to hear the piano.
            </p>
          </>
        )}
        <Biography section={part} open={open} />
      </dialog>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);

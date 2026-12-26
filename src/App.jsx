import { useEffect, useRef, useState } from "react";
import Ocean from "./Ocean.jsx";
import { badges, certifications, languages, layers, links, security, testing } from "./content.js";

const outside = { target: "_blank", rel: "noreferrer" };

// Tracks how far a tall section has scrolled, from 0 to 1, as the CSS variable --p.
function useScene(onChange) {
  const ref = useRef(null);
  const progress = useRef(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = ref.current.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight)));
      progress.current = p;
      ref.current.style.setProperty("--p", p.toFixed(4));
      onChange?.(p);
    };
    const queue = () => (frame ||= requestAnimationFrame(update));
    update();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, [onChange]);
  return [ref, progress];
}

function Hero() {
  const [ref, progress] = useScene();
  return (
    <section className="hero" ref={ref}>
      <div className="pin">
        <Ocean progress={progress} />
        <div className="first">
          <h1>Aditya Kudale</h1>
          <p>Full stack. Generative AI. Secure by design.</p>
          <div className="actions">
            <a className="button" href={links.resume} download>Download résumé</a>
            <a className="more" href="#skills">See my skills</a>
          </div>
        </div>
        <p className="second">
          Software that holds up after dark.
          <small>Digital Specialist Engineer at Infosys</small>
        </p>
      </div>
    </section>
  );
}

const faces = [
  <g key="f"><rect x="24" y="24" width="252" height="34" rx="9" /><circle cx="42" cy="41" r="5" /><circle cx="59" cy="41" r="5" /><rect x="24" y="72" width="74" height="204" rx="9" /><rect x="112" y="72" width="164" height="96" rx="9" /><rect x="112" y="182" width="75" height="94" rx="9" /><rect x="201" y="182" width="75" height="94" rx="9" /></g>,
  <g key="a"><path d="M55 80 150 50 245 80M55 80 150 150 245 80M55 220 150 150 245 220M55 220 150 250 245 220M55 80V220M245 80V220M150 50V250" /><circle className="on" cx="150" cy="150" r="28" /><circle cx="55" cy="80" r="14" /><circle cx="245" cy="80" r="14" /><circle cx="55" cy="220" r="14" /><circle cx="245" cy="220" r="14" /><circle cx="150" cy="50" r="14" /><circle cx="150" cy="250" r="14" /></g>,
  <g key="b">{[0, 1, 2, 3, 4].map((y) => [0, 1, 2].map((x) => <rect key={`${x}${y}`} className={(x + y * 2) % 5 === 1 ? "on" : ""} x={24 + x * 87} y={24 + y * 52} width="78" height="43" rx="8" />))}</g>,
  <g key="d">{[0, 1, 2, 3].map((y) => <g key={y}><rect x="24" y={24 + y * 65} width="252" height="55" rx="10" /><circle className="on" cx="50" cy={51.5 + y * 65} r="7" /><path d={`M80 ${51.5 + y * 65}H200M220 ${51.5 + y * 65}H252`} /></g>)}</g>,
];

function Stack() {
  const [active, setActive] = useState(0);
  const pick = useRef((p) => setActive(Math.min(3, Math.max(0, Math.floor((p - 0.12) / 0.22))))).current;
  const [ref] = useScene(pick);
  return (
    <section className="stack" id="skills" ref={ref}>
      <div className="pin">
        <h2>Every layer. One engineer.</h2>
        <div className="stage" aria-hidden="true">
          <div className="tower">
            {layers.map((layer, i) => (
              <div key={layer.name} className={`layer l${i} ${active === i ? "active" : ""}`} style={{ "--i": 1.5 - i }}>
                <svg viewBox="0 0 300 300">{faces[i]}</svg>
              </div>
            ))}
          </div>
        </div>
        <ol>
          {layers.map((layer, i) => (
            <li key={layer.name} className={`l${i} ${active === i ? "active" : ""}`}>
              <h3>{layer.name}</h3>
              <p>{layer.skills}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Bento() {
  return (
    <section className="light">
      <div className="wrap">
        <h2>Security isn’t a feature. It’s the foundation.</h2>
        <div className="bento">
          <article className="card dark shield rise">
            <svg viewBox="0 0 400 440" aria-hidden="true">
              <defs>
                <linearGradient id="s1" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#8fe3ff" /><stop offset=".5" stopColor="#3f7bff" /><stop offset="1" stopColor="#7a2cff" /></linearGradient>
                <linearGradient id="s2" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff" stopOpacity=".55" /><stop offset=".6" stopColor="#fff" stopOpacity="0" /></linearGradient>
              </defs>
              {[1.24, 1.12, 1].map((s, i) => (
                <path key={s} d="M200 40 340 92V210C340 300 280 366 200 400 120 366 60 300 60 210V92Z" transform={`translate(${200 - 200 * s} ${220 - 220 * s}) scale(${s})`} fill={i === 2 ? "url(#s1)" : "none"} stroke="url(#s1)" strokeOpacity={i === 2 ? 1 : 0.25 + i * 0.25} strokeWidth="2" />
              ))}
              <path d="M200 40 340 92V210C340 226 338 241 335 255 250 170 150 160 62 236 60 228 60 219 60 210V92Z" fill="url(#s2)" />
              <path d="m143 214 42 42 78-86" fill="none" stroke="#fff" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <h3>Security, by the book</h3>
              <ul>{security.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          </article>
          <article className="card langs rise">
            <h3>Six languages</h3>
            <ul>{languages.map((l) => <li key={l}>{l}</li>)}</ul>
          </article>
          <article className="card tests rise">
            <h3>Tested, then tested again</h3>
            <div className="dots" aria-hidden="true">{Array.from({ length: 60 }, (_, i) => <i key={i} style={{ "--d": `${((i % 12) + Math.floor(i / 12)) * 0.12}s` }} />)}</div>
            <p>{testing}</p>
          </article>
          <article className="card dark tools rise">
            <h3>AI in the workflow</h3>
            <p>Claude Code</p>
            <p>GitHub Copilot <small>agent mode</small></p>
          </article>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="about" id="about">
      <div className="wrap">
        <h2>Hello, I’m Aditya.</h2>
        <div className="photo">
          <img src="./img/aditya-Herosection.jpg" alt="Aditya leaning on a stone fort wall at sunset, with a white lighthouse behind" width="960" height="960" />
        </div>
        <p className="statement rise">
          I care about the whole build: <span>the screen people touch, the API behind it, the model that powers it and the server it runs on.</span> I back every change with automated tests.
        </p>
        <dl className="path">
          <div className="rise">
            <dt>2025 to now</dt>
            <dd><h3>Digital Specialist Engineer</h3><p>Infosys, Bengaluru, since July 2025. Full-stack development, generative AI and application security.</p></dd>
          </div>
          <div className="rise">
            <dt>2021 to 2025</dt>
            <dd><h3>B.E. Computer Science and Engineering</h3><p>KLE Technological University, Hubli.</p></dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function Proof() {
  return (
    <section className="proof" id="certifications">
      <div className="wrap">
        <h2>Certified. And curious.</h2>
        <ul className="certs">
          {certifications.map(([name, level, from], i) => (
            <li key={name} className="card dark rise">
              <div className={`medal m${i}`} aria-hidden="true"><svg viewBox="0 0 48 48"><path d="m14 25 7 7 14-16" /></svg></div>
              <h3>{name}</h3>
              <p>{level}<br />{from}</p>
            </li>
          ))}
        </ul>
        <p className="badges">Google Cloud skill badges, June to September 2026: {badges.join(", ")}.</p>
        <div className="count">
          <p className="big">150+</p>
          <p className="lead">data structures and algorithms problems solved on LeetCode, GeeksforGeeks and Coding Ninjas.</p>
          <p className="lead soft">Competed in the Adobe GenSolve Hackathon, Flipkart GRiD and Amazon ML Challenge.</p>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [copied, setCopied] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied("Copied");
    } catch {
      setCopied("Couldn’t copy. Select the address instead.");
    }
    setTimeout(() => setCopied(""), 3000);
  };
  return (
    <section className="light contact" id="contact">
      <div className="wrap">
        <h2>Let’s build something.</h2>
        <a className="address" href={`mailto:${links.email}`}>{links.email}</a>
        <div className="actions">
          <button type="button" className="button" onClick={copy}>Copy email address</button>
          <a className="more" href={links.resume} download>Download résumé</a>
          <a className="more" href={links.linkedin} {...outside}>LinkedIn</a>
          <a className="more" href={links.github} {...outside}>GitHub</a>
        </div>
        <p role="status">{copied}</p>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <>
      <header className="bar">
        <div>
          <a className="name" href="#main">Let’s know Aditya</a>
          <nav aria-label="Sections">
            <a href="#skills">Skills</a>
            <a href="#about">About</a>
            <a href="#certifications">Certifications</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className="button small" href={links.resume} download>Résumé</a>
        </div>
      </header>
      <main id="main">
        <Hero />
        <Stack />
        <Bento />
        <About />
        <Proof />
        <Contact />
      </main>
      <footer><p>Let’s know Aditya. Bengaluru, India.</p></footer>
    </>
  );
}

import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import "./AccessibilityPanel.css";

type Preferences = { size: number; contrast: boolean; rate: number; voice: string };
const storageKey = "incluwork-accessibility";
const defaults: Preferences = { size: 100, contrast: false, rate: 1, voice: "" };
const sizes = [100, 125, 150, 175, 200];

function loadPreferences(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (!saved || typeof saved !== "object") return { ...defaults };
    return {
      size: sizes.includes(saved.size) ? saved.size : 100,
      contrast: saved.contrast === true,
      rate: typeof saved.rate === "number" && saved.rate >= 0.5 && saved.rate <= 2 ? saved.rate : 1,
      voice: typeof saved.voice === "string" ? saved.voice : "",
    };
  } catch { return { ...defaults }; }
}

// Only read selected public elements, never form values or profile fields.
function publicText(path: string): string {
  const textOf = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector))
    .filter((el) => el.getClientRects().length > 0)
    .map((el) => el.innerText.trim()).filter(Boolean).join(". ");
  if (path === "/profile") return "Moj profil. Ovdje možete urediti svoje podatke i potvrditi izmjene trenutnom lozinkom. Koristite Tab za navigaciju kroz polja. Privatni podaci se ne čitaju ovom opcijom.";
  if (path === "/feed") return ["IncluWork zajednica. Pretražite radnike i poslodavce prema gradu, zanimanju i vještinama.", textOf(".feed-card h3, .feed-card .professional-headline, .feed-card .availability-status, .feed-card .accommodation-list li")].filter(Boolean).join(". ");
  if (path === "/") return [textOf("#logoDiv h1, #logoDiv .hero-description, #logoDiv .hero-caption, .home-values h2, .home-values p"), "Za prijavu ili registraciju koristite obrazac na stranici. Možete nastaviti i bez računa."].join(". ");
  if (path === "/about" || path === "/support") return textOf(".info-page h1, .info-page h2, .info-page p, .info-page summary");
  return "Stranica nije pronađena. Vratite se na početnu stranicu.";
}

// Short segments reduce interruptions on speech engines that dislike long text.
function splitText(text: string): string[] {
  const words = text.trim().split(/\s+/);
  const chunks: string[] = [];
  let current = "";
  for (const word of words) {
    if (current && current.length + word.length + 1 > 120) {
      chunks.push(current);
      current = "";
    }
    current += (current ? " " : "") + word;
  }
  if (current) chunks.push(current);
  return chunks;
}

export default function AccessibilityPanel() {
  const { pathname } = useLocation();
  return <AccessibilityControls key={pathname} pathname={pathname} />;
}

function AccessibilityControls({ pathname }: { pathname: string }) {
  const [prefs, setPrefs] = useState(loadPreferences);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [message, setMessage] = useState("");
  const active = useRef(0);
  const resumeRef = useRef<(() => void) | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

  useEffect(() => {
    document.documentElement.style.fontSize = `${prefs.size}%`;
    document.documentElement.classList.toggle("incluwork-contrast", prefs.contrast);
    document.documentElement.classList.toggle("incluwork-large-text", prefs.size >= 150);
    try { localStorage.setItem(storageKey, JSON.stringify(prefs)); } catch { /* Optional storage */ }
  }, [prefs]);

  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const update = () => setVoices(synth.getVoices());
    update();
    synth.addEventListener("voiceschanged", update);
    return () => synth.removeEventListener("voiceschanged", update);
  }, [supported]);

  // A new route remounts the controls; cleanup cancels the previous speech.
  useEffect(() => {
    return () => {
      active.current += 1;
      resumeRef.current = null;
      utteranceRef.current = null;
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported]);

  function stop() {
    active.current += 1;
    resumeRef.current = null;
    utteranceRef.current = null;
    if (supported) window.speechSynthesis.cancel();
    setPlaying(false);
    setPaused(false);
    setMessage("Čitanje zaustavljeno.");
  }

  function read() {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const chunks = splitText(publicText(pathname));
    if (!chunks.length) { setMessage("Nema sadržaja za čitanje."); return; }
    const run = ++active.current;
    resumeRef.current = null;
    utteranceRef.current = null;
    synth.cancel();
    if (synth.paused) synth.resume();
    const available = synth.getVoices();
    const voice = available.find((v) => v.voiceURI === prefs.voice)
      ?? available.find((v) => /^bs(?:[-_]|$)/i.test(v.lang))
      ?? available.find((v) => /^(hr|sr)(?:[-_]|$)/i.test(v.lang));
    setPlaying(true);
    setPaused(false);
    setMessage(voice ? "Čitanje je pokrenuto." : "Bosanski ili srodni glas nije pronađen. Browser može koristiti zadani glas.");
    function next(index: number, runId: number) {
      if (active.current !== runId) return;
      if (index >= chunks.length) {
        resumeRef.current = null;
        utteranceRef.current = null;
        setPlaying(false); setPaused(false); setMessage("Čitanje završeno.");
        return;
      }
      // Some speech engines do not reliably support native pause/resume.
      // Resume from the beginning of the current short segment instead.
      resumeRef.current = () => next(index, ++active.current);
      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      utteranceRef.current = utterance;
      utterance.lang = voice?.lang ?? "bs-BA";
      if (voice) utterance.voice = voice;
      utterance.rate = prefs.rate;
      utterance.onend = () => next(index + 1, runId);
      utterance.onerror = () => {
        if (active.current !== runId) return;
        resumeRef.current = null;
        utteranceRef.current = null;
        setPlaying(false); setPaused(false);
        setMessage("Čitanje nije uspjelo. Provjerite glas i postavke browsera ili koristite čitač ekrana.");
      };
      synth.speak(utterance);
    }
    next(0, run);
  }

  function togglePause() {
    if (!supported || !playing) return;
    const synth = window.speechSynthesis;
    if (paused) {
      const resume = resumeRef.current;
      if (!resume) { stop(); return; }
      if (synth.paused) synth.resume();
      setPaused(false);
      setMessage("Čitanje nastavljeno.");
      resume();
    } else {
      // Invalidate old callbacks before cancelling to prevent the next segment
      // from starting or an interrupted utterance from reporting an error.
      active.current += 1;
      utteranceRef.current = null;
      synth.cancel();
      setPaused(true);
      setMessage("Čitanje pauzirano. Nastavak ponavlja trenutni dio teksta.");
    }
  }

  return (
    <aside className="accessibility-bar" aria-label="Postavke pristupačnosti">
      <a className="accessibility-skip" href="#main-content" onClick={(event) => {
        const target = document.querySelector<HTMLElement>("main h1, main, #home-title");
        if (target) { event.preventDefault(); target.tabIndex = -1; target.focus(); target.scrollIntoView({ block: "start" }); }
      }}>Preskoči na glavni sadržaj</a>
      <div className="accessibility-shell">
        <button type="button" className="accessibility-toggle" aria-expanded={open} aria-controls="accessibility-settings" onClick={() => setOpen(!open)}>
          <span aria-hidden="true">⚙</span> Pristupačnost
        </button>
        <section id="accessibility-settings" className="accessibility-settings" hidden={!open} aria-label="Postavke čitanja i prikaza">
          <div className="accessibility-reading">
            <h2>Glasovno čitanje</h2>
            <p>Čitanje odabranog javnog sadržaja. Nije zamjena za čitač ekrana. Dostupnost glasova zavisi od browsera i sistema.</p>
            {!supported ? <p>Ovaj browser ne podržava glasovno čitanje. Koristite sistemski čitač ekrana.</p> : <>
              <label>Glas<select value={voices.some(v => v.voiceURI === prefs.voice) ? prefs.voice : ""} onChange={e => setPrefs(p => ({ ...p, voice: e.target.value }))}>
                <option value="">Automatski (bosanski ako je dostupan)</option>
                {voices.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang}){v.localService ? "" : " – mrežni"}</option>)}
              </select></label>
              <p className="accessibility-hint">Mrežni glas može slati javni tekst servisu za govor.</p>
              <label>Brzina čitanja: {prefs.rate.toFixed(1)}×<input type="range" min="0.5" max="2" step="0.1" value={prefs.rate} onChange={e => setPrefs(p => ({ ...p, rate: Number(e.target.value) }))} /></label>
              <div className="accessibility-actions">
                <button type="button" onClick={read}>Čitaj sadržaj</button>
                <button type="button" disabled={!playing} onClick={togglePause}>{paused ? "Nastavi" : "Pauziraj"}</button>
                <button type="button" disabled={!playing} onClick={stop}>Zaustavi</button>
              </div>
              <p role="status">{message}</p>
            </>}
          </div>
          <div className="accessibility-display">
            <h2>Prikaz</h2>
            <label>Veličina teksta<select value={prefs.size} onChange={e => setPrefs(p => ({ ...p, size: Number(e.target.value) }))}>{sizes.map(n => <option key={n} value={n}>{n}%</option>)}</select></label>
            <label className="accessibility-check"><input type="checkbox" checked={prefs.contrast} onChange={e => setPrefs(p => ({ ...p, contrast: e.target.checked }))} /> Visoki kontrast</label>
            <button type="button" onClick={() => { stop(); setPrefs({ ...defaults }); }}>Vrati zadane postavke</button>
          </div>
        </section>
      </div>
    </aside>
  );
}

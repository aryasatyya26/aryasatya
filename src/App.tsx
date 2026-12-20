import {
  FormEvent,
  MouseEvent,
  memo,
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Lenis from "lenis";

type Project = {
  title: string;
  label: string;
  description: string;
  image?: string;
  technologies: string[];
  role: string;
  live?: string;
  gameUrl?: string;
  gameTheme?: "knowledge" | "serene" | "neon" | "shadow" | "cat" | "eternal" | "flow";
};

const projects: Project[] = [
  {
    title: "Knowledge Odyssey",
    label: "Fantasy learning adventure",
    description:
      "Explore six knowledge realms, challenge wise guardians, and solve ancient puzzles in a story-rich learning adventure.",
    technologies: ["React", "Tailwind CSS", "IndexedDB"],
    role: "Educational Adventure Game",
    gameUrl: "/knowledge-odyssey.html",
    gameTheme: "knowledge",
  },
  {
    title: "Serene Waters",
    label: "Cozy fishing adventure",
    description:
      "Set sail across a peaceful archipelago, discover new fish, and help restore the natural balance of its lakes and coastlines.",
    technologies: ["Phaser 3", "JavaScript", "Howler.js"],
    role: "Fishing & Boat Adventure",
    gameUrl: "/games/serene-waters.html",
    gameTheme: "serene",
  },
  {
    title: "Neon Dash",
    label: "Interactive arcade game",
    description:
      "A three-lane reflex challenge set in an industrial cyber world. Dodge hazards, read the rhythm, and push your run as far as you can.",
    technologies: ["HTML5 Canvas", "Web Audio API", "TypeScript"],
    role: "Endless Runner",
    gameUrl: "/games/neon-dash.html",
    gameTheme: "neon",
  },
  {
    title: "Street Fighting",
    label: "3D combat arena",
    description:
      "Enter the Kurogane Grand Dojo for a cinematic 3D fighter with a diverse roster, responsive combat, and adaptive AI.",
    technologies: ["Three.js", "GLB", "Web Audio"],
    role: "3D Fighting Game",
    gameUrl: "/games/eternal-combat.html",
    gameTheme: "eternal",
  },
  {
    title: "Flow Elements",
    label: "Elemental combat arena",
    description:
      "Master fire, water, earth, and air in a cinematic 4v4 fighting arena. Chain elemental abilities, train your combos, and adapt to each opponent.",
    technologies: ["Three.js", "GLB", "Procedural VFX"],
    role: "3D Elemental Fighting Game",
    gameUrl: "/games/flow-element.html",
    gameTheme: "flow",
  },
  {
    title: "My Little Cat",
    label: "Cozy cat life simulator",
    description:
      "Welcome to Mochi's little world: care for him, play together, and help him feel at home in a warm, detailed bedroom.",
    technologies: ["Three.js", "JavaScript", "WebGL"],
    role: "3D Cat Simulator",
    gameUrl: "/games/my-little-cat.html",
    gameTheme: "cat",
  },
  {
    title: "Web Profile",
    label: "Brand experience",
    description:
      "A modern digital profile showcasing personal identity, professional capabilities, and an interactive web experience.",
    image: "/portfolio/NewNws.webp",
    technologies: ["React", "Motion", "Sanity"],
    role: "Web development",
    live: "https://aryasatyanaryama-id.vercel.app",
  },
  {
    title: "Content Creation",
    label: "Social media",
    description:
      "Creative visual storytelling through cinematic video editing, digital content production, and engaging multimedia experiences.",
    image: "/portfolio/Soviet1.webp",
    technologies: ["Video editing", "Storytelling", "Social media"],
    role: "Content creation",
  },
  {
    title: "Data Analysis",
    label: "Data visualization",
    description:
      "An interactive data workspace that transforms complex spreadsheets into dynamic, real-time visual insights.",
    image: "/portfolio/Excel1.webp",
    technologies: ["TypeScript", "Canvas", "Node.js"],
    role: "Data analysis",
  },
];

const gameArtworkImages: Partial<Record<NonNullable<Project["gameTheme"]>, string>> = {
  knowledge: "/game-previews/knowledge.jpg",
  serene: "/game-previews/serene.jpg",
  neon: "/game-previews/neon.jpg",
  eternal: "/game-previews/street-fighting.jpg",
  flow: "/game-previews/flow-elements.jpg",
  cat: "/game-previews/my-little-cat.jpg",
};

const projectThumbnailImages: Record<string, string> = {
  "Knowledge Odyssey": "/project-artifacts/knowledge-odyssey.svg",
  "Serene Waters": "/project-artifacts/serene-waters.svg",
  "Neon Dash": "/project-artifacts/neon-dash.svg",
  "Street Fighting": "/project-artifacts/street-fighting.svg",
  "Flow Elements": "/project-artifacts/flow-elements.svg",
  "My Little Cat": "/project-artifacts/my-little-cat.svg",
  "Web Profile": "/project-artifacts/web-profile.svg",
  "Content Creation": "/project-artifacts/content-creation.svg",
  "Data Analysis": "/project-artifacts/data-analysis.svg",
};

const skills = [
  {
    group: "Frontend",
    name: "React / Next.js",
    detail: "Modern interfaces shaped around speed, clarity, and human interaction.",
  },
  {
    group: "Language",
    name: "TypeScript",
    detail: "Structured, maintainable foundations for complex web experiences.",
  },
  {
    group: "Creative",
    name: "WebGL / Canvas",
    detail: "Visual systems that add depth, motion, and atmosphere to the web.",
  },
  {
    group: "Motion",
    name: "GSAP / Motion",
    detail: "Purposeful movement that guides attention and strengthens storytelling.",
  },
  {
    group: "Backend",
    name: "Node.js",
    detail: "APIs, architecture, and connected digital platforms.",
  },
  {
    group: "Design",
    name: "Figma",
    detail: "Prototyping, design systems, interface thinking, and art direction.",
  },
  {
    group: "Web",
    name: "HTML · CSS · JavaScript",
    detail: "The core craft behind responsive, accessible, and useful websites.",
  },
  {
    group: "Tools",
    name: "VS Code · Creative Cloud",
    detail: "A practical toolkit for development, editing, and digital production.",
  },
];

const journey = [
  {
    date: "2026 — Now",
    title: "Data Analyst & Web Developer",
    place: "PT Astadeca Baswara Persada",
    text: "Analyzing raw material reports, building the company profile site, and designing a raw material ordering catalog.",
  },
  {
    date: "2025 — Now",
    title: "Undergraduate (S1), Digital Business",
    place: "National University of the Republic of Indonesia",
    text: "Focused on digital transformation, e-commerce strategy, and technology-driven business innovation.",
  },
  {
    date: "2021 — 2024",
    title: "Social Sciences Major",
    place: "State Senior High School 1 Telukjambe Timur",
    text: "Completed upper secondary education with a focus on social sciences.",
  },
];

const navItems = ["home", "about", "skills", "projects", "journey", "contact"];

function Icon({
  name,
  size = 18,
}: {
  name:
    | "arrow"
    | "play"
    | "pause"
    | "volume"
    | "mute"
    | "sliders"
    | "close"
    | "back"
    | "copy"
    | "menu";
  size?: number;
}) {
  const paths: Record<string, React.ReactNode> = {
    arrow: (
      <>
        <path d="M5 19 19 5" />
        <path d="M9 5h10v10" />
      </>
    ),
    play: <path d="m8 5 11 7-11 7V5Z" />,
    pause: (
      <>
        <path d="M9 5v14" />
        <path d="M15 5v14" />
      </>
    ),
    volume: (
      <>
        <path d="M5 9v6h4l5 4V5L9 9H5Z" />
        <path d="M18 9a5 5 0 0 1 0 6" />
      </>
    ),
    mute: (
      <>
        <path d="M5 9v6h4l5 4V5L9 9H5Z" />
        <path d="m18 10 4 4m0-4-4 4" />
      </>
    ),
    sliders: (
      <>
        <path d="M4 6h7m4 0h5M4 12h3m4 0h9M4 18h9m4 0h3" />
        <circle cx="13" cy="6" r="2" />
        <circle cx="9" cy="12" r="2" />
        <circle cx="15" cy="18" r="2" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12" />
        <path d="M18 6 6 18" />
      </>
    ),
    back: (
      <>
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </>
    ),
    copy: (
      <>
        <rect x="8" y="8" width="11" height="11" rx="2" />
        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
      </>
    ),
    menu: (
      <>
        <path d="M4 8h16" />
        <path d="M4 16h16" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function Bird({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 72 32" aria-hidden="true">
      <path className="wing wing-left" d="M35 18C24 4 9 3 2 10c13-1 20 7 30 14Z" />
      <path className="wing wing-right" d="M37 18C47 5 61 5 70 12 57 10 50 17 39 24Z" />
      <path className="bird-body" d="M27 19c7-5 16-4 22 1-8 1-13 5-17 10l1-7Z" />
    </svg>
  );
}

const MadaraBackground = memo(function MadaraBackground({
  enabled,
  warm,
}: {
  enabled: boolean;
  warm?: boolean;
}) {
  useEffect(() => {
    const background = document.getElementById("madara-background");
    const video = document.getElementById("madara-background-video");
    if (!background || !(video instanceof HTMLVideoElement)) {
      console.error("The persistent Madara background element is missing.");
      return;
    }

    const useStaticBackground = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    background.classList.toggle("is-inactive", !enabled);
    background.classList.toggle("is-static", useStaticBackground);
    video.preload = !useStaticBackground && (warm || enabled) ? "auto" : "none";
    video.autoplay = !useStaticBackground;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;

    const showVideo = () => video.classList.add("is-ready");
    const resumePlayback = () => {
      if (!warm && !enabled) {
        return;
      }
      if (useStaticBackground || document.visibilityState !== "visible" || (!video.paused && video.readyState >= 2)) {
        return;
      }
      void video.play().catch((error: unknown) => {
        if (document.visibilityState === "visible" && (warm || enabled)) {
          console.error("Unable to play the Madara background video.", error);
        }
      });
    };

    video.addEventListener("loadeddata", showVideo);
    video.addEventListener("canplaythrough", showVideo);
    video.addEventListener("pause", resumePlayback);
    video.addEventListener("canplay", resumePlayback);
    video.addEventListener("stalled", resumePlayback);
    video.addEventListener("waiting", resumePlayback);
    document.addEventListener("visibilitychange", resumePlayback);
    if (useStaticBackground) {
      video.pause();
    } else if (warm || enabled) {
      resumePlayback();
    }

    return () => {
      video.removeEventListener("loadeddata", showVideo);
      video.removeEventListener("canplaythrough", showVideo);
      video.removeEventListener("pause", resumePlayback);
      video.removeEventListener("canplay", resumePlayback);
      video.removeEventListener("stalled", resumePlayback);
      video.removeEventListener("waiting", resumePlayback);
      document.removeEventListener("visibilitychange", resumePlayback);
    };
  }, [enabled, warm]);

  return null;
});

const BirdCursor = memo(function BirdCursor() {
  const birdRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: -100, y: -100 });
  const current = useRef({ x: -100, y: -100 });
  const last = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    const initialPosition = isCoarsePointer
      ? { x: window.innerWidth * 0.72, y: window.innerHeight * 0.28 }
      : { x: -100, y: -100 };
    target.current = initialPosition;
    current.current = initialPosition;
    last.current = initialPosition;

    let frame = 0;
    let lastFrameTime = performance.now();
    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let lastTouchTime = -Infinity;
    let scrollVelocity = 0;

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      target.current = { x: event.clientX, y: event.clientY };
      scheduleFrame();
    };
    const down = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      birdRef.current?.classList.add("cursor-click");
    };
    const up = () => birdRef.current?.classList.remove("cursor-click");
    const over = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const interactive = (event.target as HTMLElement).closest(
        "a,button,input,textarea,[role='button']",
      );
      birdRef.current?.classList.toggle("cursor-hover", Boolean(interactive));
    };
    const touchStart = (event: TouchEvent) => {
      const touch = event.changedTouches[0];
      if (!touch) return;
      target.current = { x: touch.clientX, y: touch.clientY };
      lastTouchTime = performance.now();
      birdRef.current?.classList.add("cursor-click");
      birdRef.current?.classList.remove("cursor-hover");
      scheduleFrame();
    };
    const touchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      target.current = { x: touch.clientX, y: touch.clientY };
      lastTouchTime = performance.now();
      scheduleFrame();
    };
    const scroll = () => {
      if (!isCoarsePointer) return;

      const now = performance.now();
      const scrollY = window.scrollY;
      const deltaY = scrollY - lastScrollY;
      const elapsed = Math.max(now - lastScrollTime, 16);
      scrollVelocity = Math.max(-3, Math.min(3, deltaY / elapsed));
      lastScrollY = scrollY;
      lastScrollTime = now;

      if (now - lastTouchTime < 900) return;

      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollableHeight > 0 ? scrollY / scrollableHeight : 0;
      const arc = (Math.sin(progress * Math.PI * 4) + 1) / 2;
      target.current = {
        x: window.innerWidth * (0.22 + arc * 0.56),
        y: window.innerHeight * (0.24 + progress * 0.52),
      };
      scheduleFrame();
    };
    const tick = (now: number) => {
      frame = 0;
      const elapsed = Math.min(Math.max(now - lastFrameTime, 0), 50);
      const smoothing = 1 - Math.pow(0.84, elapsed / (1000 / 60));
      lastFrameTime = now;
      current.current.x += (target.current.x - current.current.x) * smoothing;
      current.current.y +=
        (target.current.y - scrollVelocity * 12 - current.current.y) * smoothing;
      const dx = current.current.x - last.current.x;
      const dy = current.current.y - last.current.y;
      const angle = Math.atan2(dy, Math.abs(dx)) * (180 / Math.PI);
      if (birdRef.current) {
        birdRef.current.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0) rotate(${angle * 0.35}deg) scaleX(${dx < -0.2 ? -1 : 1})`;
        birdRef.current.style.setProperty("--speed", `${Math.min(Math.hypot(dx, dy), 18)}`);
      }
      last.current = { ...current.current };
      scrollVelocity *= Math.pow(0.9, elapsed / (1000 / 60));
      if (
        Math.abs(target.current.x - current.current.x) > 0.1 ||
        Math.abs(target.current.y - current.current.y) > 0.1 ||
        Math.abs(scrollVelocity) > 0.01
      ) {
        scheduleFrame();
      }
    };
    const scheduleFrame = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointerover", over);
    window.addEventListener("touchstart", touchStart, { passive: true });
    window.addEventListener("touchmove", touchMove, { passive: true });
    window.addEventListener("touchend", up);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    scroll();
    scheduleFrame();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointerover", over);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchmove", touchMove);
      window.removeEventListener("touchend", up);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);

  return (
    <div ref={birdRef} className="bird-cursor">
      <span className="cursor-aura" />
      <Bird />
      <i />
      <i />
      <i />
    </div>
  );
});

function MusicPlayer({
  audioRef,
  musicOn,
  musicPending,
  setMusicOn,
  sfxOn,
  setSfxOn,
}: {
  audioRef: React.RefObject<HTMLAudioElement | null>;
  musicOn: boolean;
  musicPending: boolean;
  setMusicOn: (value: boolean) => void;
  sfxOn: boolean;
  setSfxOn: (value: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = volume;
    audioRef.current.muted = muted;
  }, [audioRef, volume, muted]);

  return (
    <aside className={`music-player ${expanded ? "expanded" : ""}`}>
      <audio ref={audioRef} src="/Dont.mp3?v=3" loop preload="none" />
      <button
        className="music-main"
        aria-label={musicOn || musicPending ? "Pause ambient music" : "Play ambient music"}
        aria-pressed={musicOn}
        onClick={() => setMusicOn(!(musicOn || musicPending))}
      >
        <span className={`waveform ${musicOn ? "playing" : ""}`}>
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} />
          ))}
        </span>
        <Icon name={musicOn || musicPending ? "pause" : "play"} size={14} />
      </button>
      <div className="track-info">
        <span>Atmosphere</span>
        <strong>VIBES</strong>
      </div>
      <button
        className={`music-settings-toggle ${expanded ? "active" : ""}`}
        onClick={() => setExpanded(!expanded)}
        aria-label={expanded ? "Hide sound settings" : "Show sound settings"}
        aria-expanded={expanded}
        aria-controls="music-settings"
      >
        <Icon name="sliders" size={15} />
      </button>
      <div
        id="music-settings"
        className="music-extra"
        aria-hidden={!expanded}
        inert={!expanded}
      >
        <button
          className="icon-button"
          onClick={() => setMuted(!muted)}
          aria-label={muted ? "Unmute music" : "Mute music"}
        >
          <Icon name={muted ? "mute" : "volume"} size={15} />
        </button>
        <label className="music-volume-control">
          <span className="sr-only">Music volume</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            aria-valuetext={`${Math.round(volume * 100)}%`}
            onChange={(event) => setVolume(Number(event.target.value))}
          />
          <span className="music-volume-value">{Math.round(volume * 100)}%</span>
        </label>
        <button
          className={`sfx-toggle ${sfxOn ? "active" : ""}`}
          onClick={() => setSfxOn(!sfxOn)}
          aria-pressed={sfxOn}
        >
          SFX {sfxOn ? "ON" : "OFF"}
        </button>
      </div>
    </aside>
  );
}

function ProjectModal({
  project,
  onClose,
  onPlayGame,
}: {
  project: Project;
  onClose: () => void;
  onPlayGame: (url: string) => void;
}) {
  const gameUrl = project.gameUrl;

  useEffect(() => {
    const key = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.body.classList.add("modal-open");
    window.addEventListener("keydown", key);
    return () => {
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", key);
    };
  }, [onClose]);
  return (
    <div
      className={`modal-backdrop${project.gameTheme ? ` modal-backdrop-game modal-backdrop-game-${project.gameTheme}` : ""}`}
      role="presentation"
      onMouseDown={onClose}
    >
      <article
        className={`project-modal${project.gameTheme ? ` project-modal-game project-modal-game-${project.gameTheme}` : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Close project details">
          <Icon name="close" />
        </button>
        <div className="modal-visual">
          {project.gameTheme ? (
            <GameArtwork project={project} />
          ) : (
            <img src={project.image} alt={`${project.title} project preview`} />
          )}
        </div>
        <div className="modal-copy">
          <p className="eyebrow">{project.label}</p>
          <h2 id="project-title">{project.title}</h2>
          {project.gameUrl && (
            <p className={`game-ready-status game-ready-status-${project.gameTheme}`}>
              <i />
              Ready to play // System armed
            </p>
          )}
          <p className="modal-lead">{project.description}</p>
          <div className="modal-facts">
            <div>
              <span>Role</span>
              <strong>{project.role}</strong>
            </div>
            <div>
              <span>{project.gameUrl ? "Developer" : "Technology"}</span>
              <strong>
                {project.gameUrl ? "Aryasatya Naryama" : project.technologies.join(" · ")}
              </strong>
            </div>
          </div>
          {!project.gameUrl && (
            <p className="verified-note">
              This overview reflects the information available in the original portfolio.
            </p>
          )}
          {gameUrl ? (
            <button
              type="button"
              onClick={() => onPlayGame(gameUrl)}
              className="game-start-button"
              data-game={project.gameTheme}
            >
              {project.gameTheme === "eternal" ? "Play Now" : "Start Arya's Game"}{" "}
              <Icon name="arrow" size={14} />
            </button>
          ) : project.live ? (
            <a href={project.live} target="_blank" rel="noreferrer" className="text-link">
              Visit live project <Icon name="arrow" size={14} />
            </a>
          ) : null}
        </div>
      </article>
    </div>
  );
}

function GameOverlay({
  url,
  onClose,
}: {
  url: string;
  onClose: () => void;
}) {
  const gamePath = new URL(url, window.location.href).pathname;
  const isNeonDashGame = gamePath.endsWith("/games/neon-dash.html");
  const isStreetFightingGame = gamePath.endsWith("/games/shadow-strike.html");
  const isMyLittleCatGame = gamePath.endsWith("/games/my-little-cat.html");
  const isSereneWatersGame = gamePath.endsWith("/games/serene-waters.html");
  const isKnowledgeOdysseyGame = gamePath.endsWith("/knowledge-odyssey.html");
  const isPortfolioFighterGame = gamePath.endsWith("/games/eternal-combat.html");
  const gameFrameRef = useRef<HTMLIFrameElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    document.body.classList.add("game-open");
    document.documentElement.classList.add("game-playing");
    const handleGameMessage = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== gameFrameRef.current?.contentWindow ||
        event.data?.type !== "portfolio:return-from-game"
      ) {
        return;
      }
      onCloseRef.current();
    };
    window.addEventListener("message", handleGameMessage);
    return () => {
      window.removeEventListener("message", handleGameMessage);
      document.body.classList.remove("game-open");
      document.documentElement.classList.remove("game-playing");
    };
  }, []);

  const overlayClasses = [
    "game-overlay",
    isNeonDashGame && "game-overlay-neon",
    (isStreetFightingGame || isPortfolioFighterGame) && "game-overlay-fighter",
    isMyLittleCatGame && "game-overlay-cat",
    isSereneWatersGame && "game-overlay-serene",
    isKnowledgeOdysseyGame && "game-overlay-knowledge",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={overlayClasses}
      role="dialog"
      aria-modal="true"
      aria-label="Game player"
    >
      <button
        className="game-overlay-close"
        onClick={onClose}
        aria-label="Return to portfolio"
      >
        <Icon name="back" />
      </button>
      <iframe
        ref={gameFrameRef}
        src={url}
        title="Interactive portfolio game"
        allow="autoplay; fullscreen"
      />
    </div>
  );
}

function GameArtwork({ project }: { project: Project }) {
  const isNeon = project.gameTheme === "neon";
  const isSerene = project.gameTheme === "serene";
  const isCat = project.gameTheme === "cat";
  const isKnowledge = project.gameTheme === "knowledge";
  const isEternal = project.gameTheme === "eternal";
  const isFlow = project.gameTheme === "flow";
  const artworkSrc = project.gameTheme ? gameArtworkImages[project.gameTheme] : undefined;

  return (
    <div
      className={`game-artwork game-artwork-${project.gameTheme}${isEternal ? " game-artwork-shadow" : ""}${artworkSrc ? " game-artwork-with-photo" : ""}`}
      aria-hidden="true"
    >
      <span className="game-art-topline">
        ARYA GAMES //{" "}
        {isKnowledge
          ? "ODYSSEY 001"
          : isSerene
            ? "VOYAGE 001"
            : isNeon
              ? "RUN 001"
              : isEternal
                ? "FIGHT 001"
                : isCat
                  ? "ROOM 004"
                  : isFlow
                    ? "ELEMENTS 001"
                    : "ARENA 002"}
      </span>
      {artworkSrc && <img className="game-artwork-photo" src={artworkSrc} alt="" />}
      {isKnowledge && (
        <svg
          className="wizard-learning-art"
          viewBox="0 0 800 500"
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
        >
          <circle cx="552" cy="106" r="2.5" fill="#f3d987" />
          <circle cx="730" cy="136" r="3" fill="#f3d987" opacity=".8" />
          <circle cx="493" cy="211" r="2" fill="#d5b9ff" />
          <circle cx="696" cy="78" r="2" fill="#d5b9ff" />
          <text x="520" y="164" fill="#f0d98f" fontSize="27" opacity=".72">
            A
          </text>
          <text x="729" y="274" fill="#d5b9ff" fontSize="24" opacity=".8">
            Σ
          </text>
          <path d="M420 430h340v70H420z" fill="#292142" />
          <path d="m450 431 118-29 113 29-112 31z" fill="#c59b57" />
          <path d="m450 431 119 27v45l-119-26z" fill="#e8d8ae" />
          <path d="m569 458 112-27v46l-112 26z" fill="#f5e8c8" />
          <path
            d="m472 438 94 21m-94-8 94 21m18-21 77-19m-77 32 77-19"
            stroke="#997b50"
            strokeWidth="2"
            opacity=".65"
          />
          <path d="M602 276 669 313 698 424l-42 30H548l-41-30 30-111z" fill="#493479" />
          <path d="m602 276 24 0 49 150H529l49-150z" fill="#7355b6" />
          <path d="m592 293 10 20 11-20 27 133h-75z" fill="#e4bd70" />
          <path
            d="M550 310 503 361l-31-18 55-70m111 37 45 45 26-21-58-66"
            fill="none"
            stroke="#7355b6"
            strokeWidth="24"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="478" cy="344" r="13" fill="#efc49a" />
          <circle cx="739" cy="323" r="13" fill="#efc49a" />
          <path d="m737 320 45-102" stroke="#d7bd77" strokeWidth="5" strokeLinecap="round" />
          <path d="m781 204 5 13 13 4-13 5-5 13-5-13-13-5 13-4z" fill="#f8e394" />
          <ellipse cx="604" cy="242" rx="49" ry="54" fill="#efc49a" />
          <path
            d="m558 211 40-90 37 48 48 38q-79-27-125 2z"
            fill="#39235f"
            stroke="#c7a6fa"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M550 213q52-25 108 0l17 15q-66-12-139 8z"
            fill="#4c3278"
            stroke="#c7a6fa"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M585 240h2m36 0h2" stroke="#38294a" strokeWidth="6" strokeLinecap="round" />
          <path
            d="M595 256q10 8 20 0"
            fill="none"
            stroke="#9e5e55"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M570 267q33 28 67 0l-11 38q-22 24-45 0z" fill="#f5e7d2" />
          <path d="m600 271 8 12 8-12-8 42z" fill="#d7bd77" />
          <path d="M583 424h25v38h-25zm36 0h25v38h-25z" fill="#28203a" />
          <path d="M576 462h35m-1 0h37" stroke="#d8b27b" strokeWidth="9" strokeLinecap="round" />
          <circle cx="462" cy="286" r="7" fill="#f5df8d" opacity=".8" />
          <circle cx="715" cy="176" r="6" fill="#d5b9ff" opacity=".8" />
        </svg>
      )}
      {isSerene && (
        <svg
          className="serene-landscape"
          viewBox="0 0 800 500"
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
        >
          <circle cx="602" cy="112" r="52" fill="#f3d89a" opacity=".92" />
          <path d="M0 245 118 150l87 70 124-118 146 141 97-91 132 102v116H0Z" fill="#6c9275" />
          <path d="m0 275 154-93 99 68 151-101 144 119 112-66 140 74v119H0Z" fill="#375f50" />
          <path d="M0 282q130 4 235-12t212 6 191-9 162 12v221H0Z" fill="#205d68" />
          <path
            d="M0 340q87-20 177 0t179 0 180 0 180 0 84-3"
            fill="none"
            stroke="#88c4ad"
            strokeWidth="7"
            opacity=".62"
          />
          <path
            d="M0 392q90-18 180 0t180 0 180 0 180 0 80-3"
            fill="none"
            stroke="#68a9a0"
            strokeWidth="5"
            opacity=".72"
          />
          <path
            d="M0 457q110-24 220 0t220 0 220 0 140-4"
            fill="none"
            stroke="#9bd1bd"
            strokeWidth="4"
            opacity=".5"
          />
          <path d="M70 274q85-85 194-45l54 52H70Z" fill="#315744" />
          <path d="M518 273q74-86 179-28l31 36H518Z" fill="#315744" />
          <path d="M605 224v-74l46 74Z" fill="#f7eed9" />
          <path d="M598 225h62l-10 15h-42Z" fill="#6b4c37" />
          <path d="M604 150v84" stroke="#704f39" strokeWidth="5" />
          <path
            d="M120 239v-41m0 16-17-12m17 24 18-14m-18 9 2 21"
            fill="none"
            stroke="#283f35"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="120" cy="186" r="25" fill="#486f50" />
          <circle cx="100" cy="196" r="18" fill="#587c58" />
          <circle cx="139" cy="198" r="19" fill="#3c6348" />
          <path d="M0 486q150-47 292-11t280 2 228-18v41H0Z" fill="#173f45" opacity=".8" />
        </svg>
      )}
      {isCat && (
        <svg
          className="cat-room-art"
          viewBox="0 0 800 500"
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
        >
          <rect width="800" height="500" fill="#806b60" />
          <path d="M0 0h800v285H0Z" fill="#9b8170" />
          <path d="M0 285h800v215H0Z" fill="#705b50" />
          <path d="M0 278h800v13H0Z" fill="#c4a489" />
          <path d="M0 292h800v5H0Z" fill="#4d403b" opacity=".45" />
          <rect x="548" y="58" width="184" height="164" rx="3" fill="#4b403c" />
          <rect x="558" y="68" width="164" height="144" fill="#36515a" />
          <path d="M558 165q43-48 83-12t81-9v68H558Z" fill="#647b6c" />
          <path d="M558 183q48-34 91-4t73-11v44H558Z" fill="#91a081" opacity=".82" />
          <path d="M638 68v144m-80-73h164" stroke="#d4b99e" strokeWidth="7" />
          <circle cx="690" cy="94" r="13" fill="#e9cf9f" opacity=".9" />
          <path d="M0 418h800m-800 36h800m-650-157v203m170-203v203m170-203v203m170-203v203" stroke="#a38770" strokeWidth="3" opacity=".36" />
          <path d="M76 285v-72m0 26-23-18m23 35 25-21m-25 34 3 21" fill="none" stroke="#584c3d" strokeWidth="8" strokeLinecap="round" />
          <circle cx="76" cy="199" r="29" fill="#63735b" />
          <circle cx="53" cy="211" r="19" fill="#7e8b67" />
          <circle cx="99" cy="211" r="20" fill="#758461" />
          <path d="M211 333h465v106H211Z" fill="#58473f" />
          <path d="M190 306q18-20 41 0h431q24-18 46 2l-17 108H202Z" fill="#e2cdb2" />
          <path d="M202 357q196-32 488 0v55H202Z" fill="#bf9574" />
          <path d="M226 304q80-38 155 2v53H226Z" fill="#f3e5d1" />
          <path d="M235 310q68-28 137 1" fill="none" stroke="#d8c2a8" strokeWidth="5" />
          <g transform="translate(110 0)">
            <ellipse cx="535" cy="311" rx="84" ry="37" fill="#d77d3f" />
            <ellipse cx="562" cy="301" rx="54" ry="34" fill="#e18c4c" />
            <path d="M481 319q-31 34-57 9t-4-34" fill="none" stroke="#d77d3f" strokeWidth="17" strokeLinecap="round" />
            <path d="m469 287 3-35 28 24m39 1 24-27 4 41" fill="#df8747" stroke="#b96334" strokeWidth="4" strokeLinejoin="round" />
            <ellipse cx="501" cy="288" rx="5" ry="7" fill="#473a34" />
            <ellipse cx="535" cy="288" rx="5" ry="7" fill="#473a34" />
            <path d="M512 302q6 5 12 0m-6 0v6m0 0q-7 8-14 1m14-1q7 8 14 1" fill="none" stroke="#744b3b" strokeWidth="3" strokeLinecap="round" />
            <path d="M454 370h19m22 2h19" stroke="#f0c69e" strokeWidth="11" strokeLinecap="round" />
          </g>
          <path d="M0 494q190-22 360 0t440 0v6H0Z" fill="#d5aa78" opacity=".65" />
        </svg>
      )}
      {isFlow && (
        <svg
          className="flow-element-art"
          viewBox="0 0 800 500"
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
        >
          <circle cx="635" cy="252" r="177" fill="rgba(34,211,238,.08)" />
          <circle cx="635" cy="252" r="145" fill="none" stroke="#67e8f9" strokeWidth="2" opacity=".48" />
          <circle cx="635" cy="252" r="119" fill="none" stroke="#c4b5fd" strokeWidth="1.5" strokeDasharray="4 12" opacity=".62" />
          <path d="M433 424h367" stroke="#d6b38b" strokeWidth="3" opacity=".55" />
          <path d="m585 418 17-92q4-19 22-20h23q19 1 23 20l19 92h-34l-13-57-10 57z" fill="#101c29" />
          <circle cx="636" cy="279" r="19" fill="#172333" />
          <path d="m606 329-43-48-18 17 42 61m76-31 34-56 20 14-29 67" fill="none" stroke="#172333" strokeWidth="19" strokeLinecap="round" />
          <path d="M716 155q-31-27-4-55 1 20 16 24 12-28 33-38-9 25 7 44 17 21-4 44-23 23-48 5z" fill="#fb923c" opacity=".9" />
          <path d="M709 355q23-19 48 0t48 0m-86 18q20-15 40 0t41 0" fill="none" stroke="#67e8f9" strokeWidth="8" strokeLinecap="round" opacity=".92" />
          <path d="m498 340 30-58 32 58zm28-27 21-42 24 42z" fill="#a3a18d" opacity=".86" />
          <path d="M522 189q34-37 74-15m-61 36q31-23 61-9" fill="none" stroke="#dbeafe" strokeWidth="4" strokeLinecap="round" opacity=".75" />
          <circle cx="717" cy="253" r="5" fill="#fed7aa" />
          <circle cx="536" cy="238" r="4" fill="#bae6fd" />
        </svg>
      )}
      <div className="game-art-center">
        <span>
          {isKnowledge
            ? "LEARN // EXPLORE // DISCOVER"
            : isSerene
              ? "SAIL // DISCOVER // RESTORE"
              : isNeon
                ? "RUN // SURVIVE"
                : isCat
                  ? "CARE // PLAY // REST"
                  : isFlow
                    ? "BEND // STRIKE // SURVIVE"
                    : "FIGHT // ADAPT"}
        </span>
        <strong>
          {isKnowledge ? (
            <>
              KNOWLEDGE
              <br />
              ODYSSEY
            </>
          ) : isSerene ? (
            <>
              SERENE
              <br />
              WATERS
            </>
          ) : isNeon ? (
            <>
              NEON
              <br />
              DASH
            </>
          ) : isCat ? (
            <>
              MY LITTLE
              <br />
              CAT
            </>
          ) : isFlow ? (
            "FLOW"
          ) : (
            <>
              STREET
              <br />
              FIGHTING
            </>
          )}
        </strong>
        <i>
          {isKnowledge
            ? "A WORLD BUILT FROM QUESTIONS."
            : isSerene
              ? "A QUIETER KIND OF ADVENTURE."
              : isNeon
                ? "THREE LANES. ONE CHANCE."
                : isCat
                  ? "MOCHI'S ROOM IS YOURS TO EXPLORE."
                  : isFlow
                    ? "MASTER THE FOUR ELEMENTS."
                  : "ENTER THE ARENA."}
        </i>
      </div>
      <span className="game-art-bottom">
        {isKnowledge
          ? "SIX REALMS OF KNOWLEDGE"
          : isSerene
            ? "NATURE AWAITS"
            : isNeon
              ? "PROTOCOL ACTIVE"
              : isCat
                ? "MOCHI'S ROOM"
                : isFlow
                  ? "FOUR ELEMENTS // ONE ARENA"
                : "SYSTEM ARMED"}{" "}
        <b>
            {isKnowledge
              ? "BEGIN THE QUEST ↗"
              : isCat
                ? "MEET MOCHI ↗"
                : isFlow
                  ? "ENTER THE ARENA ↗"
                  : "PLAY NOW ↗"}
        </b>
      </span>
    </div>
  );
}

function SkillEnergyOrbit() {
  return (
    <span className="skill-energy-orbit" aria-hidden="true">
      <span className="skill-orbit-track">
        <i className="skill-orbit-field" />
      </span>
    </span>
  );
}

export default function App() {
  const initialHash =
    typeof window !== "undefined" ? window.location.hash.slice(1) : "";
  const startsInPortfolio = navItems.includes(initialHash) && initialHash !== "home";
  const [entered, setEntered] = useState(startsInPortfolio);
  const [introVisible, setIntroVisible] = useState(!startsInPortfolio);
  const [entryTransition, setEntryTransition] = useState(false);
  const [loadingActive, setLoadingActive] = useState(false);
  const [loadingTransition, setLoadingTransition] = useState(false);
  const [returnTransition, setReturnTransition] = useState(false);
  const [active, setActive] = useState(initialHash || "home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  const [playingGameUrl, setPlayingGameUrl] = useState<string | null>(null);
  const [musicOn, setMusicOnState] = useState(false);
  const [musicPending, setMusicPending] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const [toast, setToast] = useState("");
  const audioRef = useRef<HTMLAudioElement>(null);
  const loadingAudioRef = useRef<HTMLAudioElement>(null);
  const loadingVideoRef = useRef<HTMLVideoElement>(null);
  const sfxAudioRef = useRef<HTMLAudioElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const scrollProgressRef = useRef<HTMLSpanElement>(null);
  const gameModalTimeoutRef = useRef<number | null>(null);
  const musicRequestRef = useRef(0);
  const activeSectionRef = useRef(active);
  const enteredRef = useRef(entered);
  const loadingVideoSource =
    typeof window !== "undefined" && window.matchMedia("(max-width: 680px)").matches
      ? `${import.meta.env.BASE_URL}guy-madara-loading-mobile.mp4?v=1`
      : `${import.meta.env.BASE_URL}guy-madara-loading.mp4?v=3`;
  enteredRef.current = entered;
  useEffect(() => {
    document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]').forEach((icon) => {
      icon.href = "/an-mark.svg";
      icon.type = "image/svg+xml";
    });
  }, []);

  useEffect(() => {
    const stopMusic = () => {
      musicRequestRef.current += 1;
      audioRef.current?.pause();
      setMusicOnState(false);
      setMusicPending(false);
    };
    const syncVisibility = () => {
      const isHidden = document.visibilityState === "hidden";
      document.documentElement.classList.toggle("page-hidden", isHidden);
      if (isHidden) stopMusic();
    };

    document.addEventListener("visibilitychange", syncVisibility);
    window.addEventListener("pagehide", stopMusic);
    syncVisibility();
    return () => {
      document.removeEventListener("visibilitychange", syncVisibility);
      window.removeEventListener("pagehide", stopMusic);
      document.documentElement.classList.remove("page-hidden");
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      if (!event.target.closest(".site-header")) setMenuOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("pointerdown", closeOnOutsidePress);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("pointerdown", closeOnOutsidePress);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!loadingTransition) return;

    const timer = window.setTimeout(
      () => {
        document.documentElement.classList.remove("portfolio-loading");
        setLoadingActive(false);
        setLoadingTransition(false);
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 1200,
    );
    return () => window.clearTimeout(timer);
  }, [loadingTransition]);

  useEffect(() => {
    if (!loadingActive) return;

    const video = loadingVideoRef.current;
    const reportLoadingFailure = (message: string) => {
      setToast(message);
      window.setTimeout(() => setToast(""), 4000);
    };
    if (!video) {
      console.error("The portfolio loading video element is missing.");
      reportLoadingFailure("Loading video is unavailable. Continuing to the portfolio.");
      setEntryTransition(false);
      setIntroVisible(false);
      setLoadingTransition(true);
      return;
    }

    let playbackTimer = 0;
    const finishLoading = () => {
      setEntryTransition(false);
      setIntroVisible(false);
      setLoadingTransition(true);
    };
    const blockScroll = (event: Event) => event.preventDefault();
    const blockScrollKeys = (event: KeyboardEvent) => {
      if (
        [" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(
          event.key,
        )
      ) {
        event.preventDefault();
      }
    };
    const clearPlaybackTimer = () => {
      window.clearTimeout(playbackTimer);
    };
    const startPlayback = () => {
      if (!video.paused) return;
      void video.play().catch((error: unknown) => {
        console.error("Unable to start the portfolio loading video.", error);
        reportLoadingFailure("Loading video could not start. Continuing to the portfolio.");
        finishLoading();
      });
    };
    const onWaiting = () => {
      clearPlaybackTimer();
      playbackTimer = window.setTimeout(() => {
        if (video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
          console.error("The portfolio loading video stopped buffering.");
          reportLoadingFailure("Loading video stalled. Continuing to the portfolio.");
          finishLoading();
        }
      }, 15000);
    };
    const onPlaying = () => clearPlaybackTimer();

    window.addEventListener("wheel", blockScroll, { capture: true, passive: false });
    window.addEventListener("touchmove", blockScroll, { capture: true, passive: false });
    window.addEventListener("keydown", blockScrollKeys, true);
    video.addEventListener("canplay", startPlayback, { once: true });
    video.addEventListener("playing", onPlaying);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("stalled", onWaiting);

    playbackTimer = window.setTimeout(() => {
      if (video.paused || video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
        console.error("The portfolio loading video did not start in time.");
        reportLoadingFailure("Loading video did not start. Continuing to the portfolio.");
        finishLoading();
      }
    }, 30000);
    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      video.removeEventListener("canplay", startPlayback);
      startPlayback();
    }

    return () => {
      clearPlaybackTimer();
      window.removeEventListener("wheel", blockScroll, true);
      window.removeEventListener("touchmove", blockScroll, true);
      window.removeEventListener("keydown", blockScrollKeys, true);
      video.removeEventListener("canplay", startPlayback);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("stalled", onWaiting);
    };
  }, [loadingActive]);

  useEffect(() => {
    return () => document.documentElement.classList.remove("portfolio-loading");
  }, []);

  useEffect(() => {
    if (!returnTransition) return;

    const timer = window.setTimeout(
      () => setReturnTransition(false),
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 1200,
    );
    return () => window.clearTimeout(timer);
  }, [returnTransition]);

  const playSfx = useCallback(() => {
    if (!sfxOn) return;
    const audio = sfxAudioRef.current;
    if (!audio) {
      console.error("Unable to play Bomb.mp3: audio element is unavailable.");
      return;
    }

    audio.currentTime = 0;
    void audio.play().catch((error: unknown) => {
      console.error("Unable to play Bomb.mp3.", error);
      setToast("Bomb.mp3 could not play. Check browser audio settings.");
      window.setTimeout(() => setToast(""), 4000);
    });
  }, [sfxOn]);

  const handleInteractiveSfx = (event: MouseEvent<HTMLDivElement>) => {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest("button,a");
    if (!control) return;
    if (control.matches(".intro-enter-button")) return;
    playSfx();
  };

  const setMusicOn = async (value: boolean) => {
    const audio = audioRef.current;
    if (!audio) return;
    const requestId = ++musicRequestRef.current;

    if (!value) {
      audio.pause();
      setMusicOnState(false);
      setMusicPending(false);
      return;
    }

    setMusicPending(true);
    try {
      await audio.play();
      if (requestId !== musicRequestRef.current) return;
      setMusicOnState(true);
      setMusicPending(false);
      setToast("");
    } catch (error) {
      if (requestId !== musicRequestRef.current) return;
      setMusicOnState(false);
      setMusicPending(false);
      console.error("Unable to play Dont.mp3.", error);
      setToast("Music could not start. Press play to try again.");
      window.setTimeout(() => setToast(""), 4000);
    }
  };

  useEffect(() => {
    if (
      window.matchMedia(
        "(pointer: coarse), (max-width: 680px), (prefers-reduced-motion: reduce)",
      ).matches
    ) {
      return;
    }

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.08,
      smoothWheel: false,
      syncTouch: false,
      stopInertiaOnNavigate: true,
    });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (project || !entered || introVisible) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [project, entered, introVisible]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle(
      "cinematic-scroll",
      entered || (introVisible && returnTransition),
    );
    root.classList.toggle("portfolio-entrance", introVisible);
    return () => root.classList.remove("cinematic-scroll", "portfolio-entrance");
  }, [entered, introVisible, returnTransition]);

  useEffect(() => {
    let lastFlockScrollY = window.scrollY;
    let flockResetTimer = 0;
    let scrollFrame = 0;
    let pointerFrame = 0;
    let pointerX = 0;
    let pointerY = 0;

    const updateScroll = () => {
      scrollFrame = 0;
      const root = document.documentElement;
      if (window.scrollY > 32) root.classList.add("page-scrolled");
      else if (window.scrollY < 16) root.classList.remove("page-scrolled");
      root.classList.add("page-scrolling");
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const progress = total > 0 ? window.scrollY / total : 0;
      const scrollDelta = window.scrollY - lastFlockScrollY;
      lastFlockScrollY = window.scrollY;
      scrollProgressRef.current?.style.setProperty(
        "transform",
        `scaleX(${Math.min(1, Math.max(0, progress))})`,
      );
      document.documentElement.style.setProperty(
        "--flock-scroll-y",
        `${Math.max(-24, Math.min(24, -scrollDelta * 0.16))}px`,
      );
      window.clearTimeout(flockResetTimer);
      flockResetTimer = window.setTimeout(
        () => {
          root.style.setProperty("--flock-scroll-y", "0px");
          root.classList.remove("page-scrolling");
        },
        180,
      );
    };
    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(updateScroll);
    };
    const updatePointer = () => {
      pointerFrame = 0;
      const { style } = document.documentElement;
      style.setProperty("--mouse-x", `${pointerX}px`);
      style.setProperty("--mouse-y", `${pointerY}px`);
      document.documentElement.style.setProperty(
        "--flock-pointer-x",
        `${(pointerX / window.innerWidth - 0.5) * 34}px`,
      );
      document.documentElement.style.setProperty(
        "--flock-pointer-y",
        `${(pointerY / window.innerHeight - 0.5) * 18}px`,
      );
      document.documentElement.style.setProperty(
        "--parallax-x",
        `${(pointerX / window.innerWidth - 0.5) * 18}px`,
      );
      document.documentElement.style.setProperty(
        "--parallax-y",
        `${(pointerY / window.innerHeight - 0.5) * 12}px`,
      );
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(updatePointer);
    };
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const intersectingSections = entries.filter((entry) => entry.isIntersecting);
        intersectingSections.forEach((entry) => entry.target.classList.add("in-view"));

        const activeLine = window.innerHeight * 0.35;
        const activeSection = Array.from(
          document.querySelectorAll<HTMLElement>("section[id]"),
        ).find((section) => {
          const bounds = section.getBoundingClientRect();
          return bounds.top <= activeLine && bounds.bottom > activeLine;
        });

        if (activeSection) {
          const sectionId = activeSection.id;
          activeSectionRef.current = sectionId;
          setActive((current) => (current === sectionId ? current : sectionId));
        }
      },
      { rootMargin: "-35% 0px -50%", threshold: 0.01 },
    );
    const sectionAnimationObserver = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          entry.target.classList.toggle("animations-active", entry.isIntersecting);
        }),
      { rootMargin: "100px 0px", threshold: 0 },
    );
    const revealObserver = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          }
        }),
      { rootMargin: "-10% 0px -15%", threshold: 0.01 },
    );
    document.querySelectorAll("section[id]").forEach((section) => {
      sectionObserver.observe(section);
      sectionAnimationObserver.observe(section);
    });
    document.querySelectorAll<HTMLElement>(".reveal").forEach((element, index) => {
      element.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
      revealObserver.observe(element);
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    onScroll();
    return () => {
      sectionObserver.disconnect();
      sectionAnimationObserver.disconnect();
      revealObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(pointerFrame);
      window.clearTimeout(flockResetTimer);
      document.documentElement.classList.remove("page-scrolled", "page-scrolling");
      if (gameModalTimeoutRef.current !== null) {
        window.clearTimeout(gameModalTimeoutRef.current);
      }
    };
  }, []);

  const scrollTo = (id: string, targetOverride?: HTMLElement) => {
    const target = targetOverride ?? document.getElementById(id);
    if (target) {
      if (!targetOverride) target.scrollTop = 0;
      activeSectionRef.current = id;
      startTransition(() => setActive(id));
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (window.location.hash !== `#${id}`) {
        window.history.pushState(null, "", `#${id}`);
      }
      if (lenisRef.current && enteredRef.current && !introVisible) {
        lenisRef.current.scrollTo(
          target,
          prefersReducedMotion
            ? { immediate: true, offset: targetOverride ? -100 : 0 }
            : { duration: 1.1, offset: targetOverride ? -100 : 0 },
        );
      } else {
        const top =
          window.scrollY + target.getBoundingClientRect().top - (targetOverride ? 100 : 0);
        window.scrollTo({
          top,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    }
    setMenuOpen(false);
  };

  const openGameProject = (item: Project) => {
    if (gameModalTimeoutRef.current !== null) {
      window.clearTimeout(gameModalTimeoutRef.current);
    }

    const target = item.gameTheme
      ? document.getElementById(`project-${item.gameTheme}`)
      : null;
    if (!target) {
      console.error(`Unable to find the project card for "${item.title}".`);
      return;
    }

    scrollTo("projects", target);
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gameModalTimeoutRef.current = window.setTimeout(
      () => {
        setProject(item);
        gameModalTimeoutRef.current = null;
      },
      prefersReducedMotion ? 0 : 1150,
    );
  };

  useEffect(() => {
    const syncLocationHash = () => {
      const id = window.location.hash.slice(1);
      if (!navItems.includes(id)) return;
      activeSectionRef.current = id;
      setActive(id);
    };

    syncLocationHash();
    window.addEventListener("hashchange", syncLocationHash);
    return () => window.removeEventListener("hashchange", syncLocationHash);
  }, []);

  const copyEmail = async () => {
    await navigator.clipboard.writeText("aryasatyya26@gmail.com");
    setToast("Email copied to clipboard");
    window.setTimeout(() => setToast(""), 2600);
  };

  const submitContact = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = String(data.get("subject") || "Portfolio inquiry");
    const message = String(data.get("message") || "");
    window.location.href = `mailto:aryasatyya26@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  };

  const enterPortfolio = useCallback(() => {
    if (loadingActive) return;

    document.documentElement.classList.add("portfolio-loading");
    const loadingAudio = loadingAudioRef.current;
    if (!loadingAudio) {
      console.error("The loading-fight.mp3 audio element is missing.");
      setToast("Loading audio is unavailable.");
      window.setTimeout(() => setToast(""), 4000);
    } else {
      loadingAudio.pause();
      loadingAudio.currentTime = 0;
      loadingAudio.loop = false;
      loadingAudio.volume = 1;
      void loadingAudio.play().catch((error: unknown) => {
        console.error("Unable to play loading-fight.mp3.", error);
        setToast("Loading audio could not start. Check browser audio settings.");
        window.setTimeout(() => setToast(""), 4000);
      });
    }

    setLoadingTransition(false);
    setLoadingActive(true);
    setEntryTransition(true);
    setReturnTransition(false);
    setEntered(true);
  }, [loadingActive]);

  const returnToEntrance = () => {
    document.documentElement.classList.remove("portfolio-loading");
    void setMusicOn(false);
    loadingVideoRef.current?.pause();
    if (loadingVideoRef.current) loadingVideoRef.current.currentTime = 0;
    setLoadingActive(false);
    setLoadingTransition(false);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`,
    );
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true, force: true });
    } else {
      window.scrollTo(0, 0);
    }
    setProject(null);
    setMenuOpen(false);
    activeSectionRef.current = "home";
    setActive("home");
    setEntered(false);
    setEntryTransition(false);
    setReturnTransition(true);
    setIntroVisible(true);
  };

  return (
    <div
      className={[
        "app",
        entered ? "experience-entered" : "",
        introVisible ? "intro-visible" : "",
        entryTransition ? "entry-transitioning" : "",
        loadingActive ? "loading-active" : "",
        returnTransition ? "returning-to-entrance" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClickCapture={handleInteractiveSfx}
    >
      <MadaraBackground
        enabled={!playingGameUrl && !introVisible}
        warm={!playingGameUrl}
      />
      <audio
        ref={loadingAudioRef}
        className="entry-loading-audio"
        src={`${import.meta.env.BASE_URL}loading-fight.mp3?v=3`}
        preload="auto"
      />
      <BirdCursor />

      {introVisible && (
        <div
          className={[
            "entrance-layer",
            entryTransition ? "intro-leaving" : "",
            returnTransition ? "intro-returning" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <div
            className="intro"
            role="dialog"
            aria-modal="true"
            aria-labelledby="entrance-title"
            style={{
              backgroundImage: `url("${import.meta.env.BASE_URL}guy-entrance-poster.jpg?v=2")`,
            }}
          >
            <video
              className="guy-entrance-video"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster={`${import.meta.env.BASE_URL}guy-entrance-poster.jpg?v=2`}
              aria-hidden="true"
            >
              <source
                src={`${import.meta.env.BASE_URL}guy-enterance.mp4?v=2`}
                type="video/mp4"
              />
            </video>
            <div className="guy-entrance-overlay" aria-hidden="true" />
            <div className="intro-copy">
              <p className="intro-kicker">Personal portfolio · 2026</p>
              <h1 id="entrance-title">
                Aryasatya
                <span>Naryama</span>
              </h1>
              <p className="intro-title">Data analyst · Web developer · Creative thinker</p>
            </div>
            <div className="intro-controls" aria-live="polite">
              <button className="intro-enter-button" onClick={enterPortfolio}>
                <span>Let&apos;s fight</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {loadingActive && (
        <div
          className={`fight-loading${loadingTransition ? " is-transitioning" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio loading"
        >
          <video
            ref={loadingVideoRef}
            className="fight-loading-video"
            autoPlay
            muted
            playsInline
            preload="auto"
            poster={`${import.meta.env.BASE_URL}guy-madara-loading-poster.jpg?v=2`}
            src={loadingVideoSource}
            onEnded={() => {
              setEntryTransition(false);
              setIntroVisible(false);
              setLoadingTransition(true);
            }}
            onError={(event) => {
              console.error("Unable to play guy-madara-loading.mp4.", event.currentTarget.error);
              setToast("Loading video could not play. Continuing to the portfolio.");
              window.setTimeout(() => setToast(""), 4000);
              setEntryTransition(false);
              setIntroVisible(false);
              setLoadingTransition(true);
            }}
          />
        </div>
      )}

      <div className="scroll-progress" aria-hidden="true">
        <span ref={scrollProgressRef} />
      </div>

      <header
        className="site-header relative z-10"
        aria-hidden={introVisible}
        inert={introVisible}
      >
        <button
          className="monogram"
          onClick={returnToEntrance}
          aria-label="ARYASATYA NARYAMA — return to entrance"
        >
          <span className="monogram-symbol">AN</span>
          <span className="brand-wordmark">
            <span>ARYASATYA</span>
            <span>NARYAMA</span>
          </span>
        </button>
        <nav className={menuOpen ? "open" : ""} aria-label="Primary navigation">
          {navItems.map((item, index) => (
            <button
              key={item}
              className={active === item ? "active" : ""}
              onClick={() => scrollTo(item)}
              aria-current={active === item ? "location" : undefined}
            >
              <i>0{index + 1}</i>
              {item}
            </button>
          ))}
        </nav>
        <button
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
        <p className="availability">
          <i />
          Indonesia · Open to select work
        </p>
      </header>

      <main aria-hidden={introVisible} inert={introVisible}>
        <section id="home" className={`hero${active === "home" ? " scene-active" : ""}`}>
          <div className="hero-coordinates">
            <span>06.2088° S</span>
            <span>106.8456° E</span>
          </div>
          <div className="hero-content reveal">
            <div className="hero-greeting-stage">
              <p className="hero-greeting">Haii</p>
              <div className="hero-game-launcher">
                <p>Start Arya's Games</p>
                <button
                  data-game="knowledge"
                  onClick={() => openGameProject(projects[0])}
                >
                  <span>Knowledge Odyssey</span>
                  <span className="launcher-star" aria-hidden="true">
                    ✦
                  </span>
                </button>
                <button
                  data-game="shadow"
                  onClick={() => openGameProject(projects[3])}
                >
                  <span>street fighting</span>
                  <span className="launcher-star" aria-hidden="true">
                    ✦
                  </span>
                </button>
                <button data-game="serene" onClick={() => openGameProject(projects[1])}>
                  <span>serene waters</span>
                  <span className="launcher-star" aria-hidden="true">
                    ✦
                  </span>
                </button>
              </div>
            </div>
            <p className="eyebrow">Data analyst · Web developer</p>
            <h1>
              <span>Aryasatya</span>
              <em>Naryama</em>
            </h1>
            <div className="hero-bottom">
              <p>
                Building modern websites, useful digital experiences, and clear stories from
                complex information.
              </p>
              <div className="hero-actions">
                <button className="primary-button magnetic" onClick={() => scrollTo("projects")}>
                  Explore projects <Icon name="arrow" size={15} />
                </button>
                <button className="quiet-button" onClick={() => scrollTo("contact")}>
                  Start a conversation
                </button>
              </div>
            </div>
          </div>
          <div className="hero-portrait">
            <img
              src="/portfolio/Aryasatya.webp"
              alt="Aryasatya Naryama outdoors"
              fetchPriority="high"
              decoding="async"
              onError={(event) => {
                const image = event.currentTarget;
                if (image.dataset.fallbackApplied) return;
                image.dataset.fallbackApplied = "true";
                image.src = "/portfolio/Aryasatya.jpg";
              }}
            />
            <span></span>
          </div>
          <button
            className="scroll-cue"
            onClick={() => scrollTo("about")}
            aria-label="Scroll to the about section"
          >
            <span>Scroll to about</span>
            <i />
          </button>
        </section>

        <section id="about" className={`chapter about${active === "about" ? " scene-active" : ""}`}>
          <div className="section-label reveal">
            <span>02</span>
            <i />
            <p>Beyond the surface</p>
          </div>
          <div className="about-grid">
            <div className="about-portrait">
              <img
                src="/portfolio/THEGREAT.webp"
                alt="Aryasatya Naryama portrait"
                loading="lazy"
                decoding="async"
                onError={(event) => {
                  const image = event.currentTarget;
                  if (image.dataset.fallbackApplied) return;
                  image.dataset.fallbackApplied = "true";
                  image.src = "/portfolio/THEGREAT.jpg";
                }}
              />
              <span>Based in Indonesia · Working globally</span>
            </div>
            <div className="about-copy reveal">
              <p className="eyebrow">A story shaped by persistence</p>
              <h2>
                Curiosity becomes craft when it is given <em>purpose.</em>
              </h2>
              <p className="lead">
                I’m a web developer, data analyst, and content creator who turns ambitious ideas
                into modern websites and engaging digital content.
              </p>
              <div className="body-columns">
                <p>
                  Part engineer, part designer, always curious. I develop fast, responsive, and
                  user-friendly websites using modern technologies.
                </p>
                <p>
                  My approach combines practical problem-solving with careful implementation,
                  from the first analysis through the final polished experience.
                </p>
              </div>
              <blockquote>
                Strength is built through mental perseverance—and through honoring the people who
                make the journey worth continuing.
              </blockquote>
              <a className="text-link" href="/portfolio/Aryasatya%20-%20CV.txt" download>
                Download résumé <Icon name="arrow" size={14} />
              </a>
            </div>
          </div>
        </section>

        <section id="skills" className={`chapter skills${active === "skills" ? " scene-active" : ""}`}>
          <div className="section-label reveal">
            <span>03</span>
            <i />
            <p>Constellation of craft</p>
          </div>
          <div className="skills-heading reveal">
            <h2>
              Ideas need
              <em>craft.</em>
            </h2>
            <p>
              A focused toolkit for making complex digital experiences feel clear, fast, and
              distinctly human. Select a node to discover its role.
            </p>
          </div>
          <div className="skill-world reveal">
            <div className="skill-orbit orbit-a" />
            <div className="skill-orbit orbit-b" />
            <span className="skill-core">AN</span>
            {skills.map((skill, index) => (
              <button
                className={`skill-node node-${index + 1}`}
                key={skill.name}
                style={{ "--node": index } as React.CSSProperties}
              >
                <SkillEnergyOrbit />
                <i />
                <span>{skill.group}</span>
                <strong>{skill.name}</strong>
                <small>{skill.detail}</small>
              </button>
            ))}
          </div>
        </section>

        <section id="projects" className={`chapter projects${active === "projects" ? " scene-active" : ""}`}>
          <div className="section-label reveal">
            <span>04</span>
            <i />
            <p>Selected work</p>
          </div>
          <div className="projects-heading reveal">
            <h2>Projects</h2>
            <p>Proof of thought, shaped into experiences.</p>
          </div>
          <div className="project-list relative z-10">
            {projects.map((item) => (
              <article
                id={item.gameTheme ? `project-${item.gameTheme}` : undefined}
                className={`project-card bg-black/50 backdrop-blur-md border border-white/10${
                  item.gameTheme ? ` project-card-${item.gameTheme}` : ""
                }`}
                key={item.title}
              >
                <button
                  className="project-visual"
                  onClick={() => setProject(item)}
                  onPointerMove={(event) => {
                    if (event.pointerType === "touch") return;
                    const bounds = event.currentTarget.getBoundingClientRect();
                    const x = (event.clientX - bounds.left) / bounds.width;
                    const y = (event.clientY - bounds.top) / bounds.height;
                    event.currentTarget.style.setProperty(
                      "--thumbnail-rotate-x",
                      `${((0.5 - y) * 6).toFixed(2)}deg`,
                    );
                    event.currentTarget.style.setProperty(
                      "--thumbnail-rotate-y",
                      `${((x - 0.5) * 8).toFixed(2)}deg`,
                    );
                  }}
                  onPointerLeave={(event) => {
                    event.currentTarget.style.setProperty("--thumbnail-rotate-x", "0deg");
                    event.currentTarget.style.setProperty("--thumbnail-rotate-y", "0deg");
                  }}
                  aria-label={
                    item.gameUrl
                      ? `Open ${item.title} game details`
                      : `View ${item.title} project details`
                  }
                >
                  <img
                    className="project-thumbnail"
                    src={projectThumbnailImages[item.title]}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                  />
                  {item.gameUrl && (
                    <span className="project-open project-open-game">
                      Start
                    </span>
                  )}
                </button>
                <div className="project-copy">
                  <p className="eyebrow">{item.label}</p>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <div>
                    {item.technologies.map((technology) => (
                      <span key={technology}>{technology}</span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="journey" className={`chapter journey${active === "journey" ? " scene-active" : ""}`}>
          <div className="section-label reveal">
            <span>05</span>
            <i />
            <p>Journey</p>
          </div>
          <div className="journey-layout">
            <div className="journey-sticky reveal">
              <h2>
                Built through
                <em>practice.</em>
              </h2>
              <p>
                A path through social science, digital business, analysis, development, and
                creative production.
              </p>
            </div>
            <div className="timeline">
              {journey.map((item, index) => (
                <article className="timeline-item reveal" key={item.date}>
                  <span className="timeline-index">0{index + 1}</span>
                  <time>{item.date}</time>
                  <h3>{item.title}</h3>
                  <h4>{item.place}</h4>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className={`chapter contact${active === "contact" ? " scene-active" : ""}`}>
          <div className="contact-bird">
            <Bird />
          </div>
          <div className="section-label reveal">
            <span>06</span>
            <i />
            <p>Final chapter</p>
          </div>
          <div className="contact-heading reveal">
            <p className="eyebrow">The horizon is open</p>
            <h2>
              Let’s create
              <br />
              <em>something meaningful.</em>
            </h2>
          </div>
          <div className="contact-grid reveal">
            <div className="contact-copy">
              <p>
                Have a bold idea, an impossible brief, or simply want to say hello? My inbox is
                open.
              </p>
              <a href="mailto:aryasatyya26@gmail.com">aryasatyya26@gmail.com</a>
              <div className="contact-actions">
                <button className="primary-button" onClick={copyEmail}>
                  Copy email <Icon name="copy" size={15} />
                </button>
                <a
                  className="quiet-button"
                  href="https://www.instagram.com/steadynai"
                  target="_blank"
                  rel="noreferrer"
                >
                  Instagram @steadynai <Icon name="arrow" size={14} />
                </a>
              </div>
            </div>
            <form onSubmit={submitContact}>
              <label>
                <span>Your name</span>
                <input name="name" required placeholder="Your name" />
              </label>
              <label>
                <span>Email address</span>
                <input name="email" required type="email" placeholder="you@example.com" />
              </label>
              <label>
                <span>Subject</span>
                <input name="subject" required placeholder="A new digital experience" />
              </label>
              <label>
                <span>Tell me about it</span>
                <textarea
                  name="message"
                  required
                  rows={3}
                  placeholder="A few details about your idea..."
                />
              </label>
              <button className="primary-button" type="submit">
                Open email draft <Icon name="arrow" size={15} />
              </button>
            </form>
          </div>
          <footer>
            <p>© 2026 Aryasatya Naryama</p>
            <button onClick={() => scrollTo("home")}>Back to the beginning ↑</button>
            <p>Data · Design · Digital</p>
          </footer>
        </section>
      </main>

      <MusicPlayer
        audioRef={audioRef}
        musicOn={musicOn}
        musicPending={musicPending}
        setMusicOn={setMusicOn}
        sfxOn={sfxOn}
        setSfxOn={setSfxOn}
      />
      {playingGameUrl && (
        <GameOverlay url={playingGameUrl} onClose={() => setPlayingGameUrl(null)} />
      )}
      {project && (
        <ProjectModal
          project={project}
          onClose={() => setProject(null)}
          onPlayGame={(url) => {
            setProject(null);
            setPlayingGameUrl(url);
          }}
        />
      )}
      <div className={`toast ${toast ? "visible" : ""}`} role="status">
        {toast}
      </div>
      <audio
        ref={sfxAudioRef}
        src="/Bomb.mp3?v=3"
        preload="auto"
        aria-hidden="true"
      />
    </div>
  );
}

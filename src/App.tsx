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
import { createPortal } from "react-dom";
import Lenis from "lenis";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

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
const HOME_WELCOME_DURATION = 2400;
const SCENE_TRANSITION_DURATION = 2600;
const STORY_CAMERA_VIEWS = [
  { azimuth: 0, distance: 3.7, height: 1.38, targetX: -0.18, targetY: 0.72, fov: 27 },
  { azimuth: 34, distance: 4.35, height: 1.48, targetX: 0.18, targetY: 0.58, fov: 27 },
  { azimuth: 78, distance: 4.55, height: 1.52, targetX: -0.08, targetY: 0.62, fov: 27 },
  { azimuth: 8, distance: 3.55, height: 1.62, targetX: 0.22, targetY: 0.68, fov: 26 },
  { azimuth: 145, distance: 4.75, height: 1.48, targetX: 0.08, targetY: 0.48, fov: 27 },
  { azimuth: -28, distance: 4.15, height: 1.32, targetX: -0.12, targetY: 0.58, fov: 27 },
] as const;
const SECTION_ANIMATION_SPEEDS = [0.72, 0.38, 0.48, 0.82, 0.42, 0.34];
const SECTION_CHARACTER_YAWS = [
  0,
  THREE.MathUtils.degToRad(24),
  THREE.MathUtils.degToRad(-16),
  THREE.MathUtils.degToRad(12),
  THREE.MathUtils.degToRad(-28),
  THREE.MathUtils.degToRad(8),
];
const SECTION_CHARACTER_X = [-0.05, 0.42, -0.28, 0.58, -0.36, -0.18];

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

function FireBackgroundCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;

    type Flame = {
      x: number;
      width: number;
      height: number;
      angle: number;
      speed: number;
      sway: number;
    };

    type Spark = {
      x: number;
      y: number;
      speed: number;
      drift: number;
      length: number;
      radius: number;
      phase: number;
      ceiling: number;
    };

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let frame = 0;
    let previousTime = performance.now();
    const frameInterval = 1000 / 30;
    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const isLowPowerDevice =
      navigator.hardwareConcurrency <= 4 ||
      (typeof deviceMemory === "number" && deviceMemory <= 4);
    let flames: Flame[] = [];
    let sparks: Spark[] = [];

    const createFlame = (index: number, count: number): Flame => ({
      x: ((index + Math.random()) / count) * width,
      width: width * (0.1 + Math.random() * 0.06),
      height:
        height *
        (Math.random() > 0.76
          ? 0.24 + Math.random() * 0.1
          : 0.1 + Math.random() * 0.14),
      angle: Math.random() * Math.PI * 2,
      speed: 0.002 + Math.random() * 0.003,
      sway: 0.24 + Math.random() * 0.3,
    });

    const createSpark = (): Spark => ({
      x: Math.random() * width,
      y: height * (0.66 + Math.random() * 0.36),
      speed: 36 + Math.random() * 115,
      drift: 7 + Math.random() * 26,
      length: 2 + Math.random() * 7,
      radius: 0.6 + Math.random() * 1.25,
      phase: Math.random() * Math.PI * 2,
      ceiling: height * (0.18 + Math.random() * 0.2),
    });

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, isLowPowerDevice ? 0.55 : 0.68);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      const flameCount = Math.max(
        7,
        Math.min(isLowPowerDevice ? 12 : 18, Math.round(width / 88)),
      );
      const sparkCount = Math.max(
        14,
        Math.min(isLowPowerDevice ? 24 : 38, Math.round((width * height) / 44000)),
      );
      flames = Array.from({ length: flameCount }, (_, index) =>
        createFlame(index, flameCount),
      );
      sparks = Array.from({ length: sparkCount }, createSpark);
    };

    const draw = (now: number) => {
      if (document.hidden) return;
      frame = window.requestAnimationFrame(draw);
      if (now - previousTime < frameInterval) return;
      const delta = Math.min((now - previousTime) / 1000, 0.04);
      previousTime = now;
      context.clearRect(0, 0, width, height);

      const baseY = height * 0.99;
      const baseGlow = context.createLinearGradient(0, height * 0.55, 0, height);
      baseGlow.addColorStop(0, "rgba(255, 61, 8, 0)");
      baseGlow.addColorStop(0.52, "rgba(195, 43, 4, 0.26)");
      baseGlow.addColorStop(1, "rgba(255, 102, 11, 0.46)");
      context.fillStyle = baseGlow;
      context.fillRect(0, height * 0.55, width, height * 0.45);

      context.save();
      context.globalAlpha = 0.88;
      context.globalCompositeOperation = "lighter";
      context.filter = isLowPowerDevice ? "blur(5px)" : "blur(6px)";
      for (const flame of flames) {
        const flicker =
          0.77 +
          Math.sin(now * flame.speed + flame.angle) * 0.17 +
          Math.sin(now * flame.speed * 1.7 + flame.angle * 1.6) * 0.08;
        const flameHeight = flame.height * flicker;
        const flameWidth = flame.width * (0.86 + flicker * 0.2);
        const sway = Math.sin(now * flame.speed * 1.35 + flame.angle) * flame.width * flame.sway;
        const bend = Math.sin(now * flame.speed * 0.8 + flame.angle) * flameWidth * 0.22;
        const tipX = flame.x + sway;
        const tipY = baseY - flameHeight;
        const halfWidth = flameWidth / 2;

        context.beginPath();
        context.moveTo(flame.x - halfWidth, baseY);
        context.bezierCurveTo(
          flame.x - halfWidth * 0.82,
          baseY - flameHeight * 0.24,
          tipX - halfWidth * 0.54 + bend,
          tipY + flameHeight * 0.3,
          tipX - halfWidth * 0.2,
          tipY + flameHeight * 0.07,
        );
        context.bezierCurveTo(
          tipX - halfWidth * 0.04,
          tipY - flameHeight * 0.02,
          tipX + halfWidth * 0.1,
          tipY - flameHeight * 0.01,
          tipX + halfWidth * 0.2,
          tipY + flameHeight * 0.05,
        );
        context.bezierCurveTo(
          tipX + halfWidth * 0.52 - bend,
          tipY + flameHeight * 0.28,
          flame.x + halfWidth * 0.82,
          baseY - flameHeight * 0.22,
          flame.x + halfWidth,
          baseY,
        );
        context.closePath();

        const flameGradient = context.createLinearGradient(0, baseY, 0, tipY);
        flameGradient.addColorStop(0, "rgba(255, 237, 154, 0.96)");
        flameGradient.addColorStop(0.16, "rgba(255, 170, 42, 0.94)");
        flameGradient.addColorStop(0.54, "rgba(255, 76, 11, 0.78)");
        flameGradient.addColorStop(0.88, "rgba(199, 31, 2, 0.3)");
        flameGradient.addColorStop(1, "rgba(128, 16, 0, 0)");
        context.fillStyle = flameGradient;
        context.fill();
      }
      context.restore();

      context.beginPath();
      for (const spark of sparks) {
        spark.y -= spark.speed * delta;
        spark.x +=
          Math.sin(now * 0.001 + spark.phase) * spark.drift * delta;
        if (spark.y < spark.ceiling) {
          spark.x = Math.random() * width;
          spark.y = height * (0.9 + Math.random() * 0.15);
          spark.ceiling = height * (0.18 + Math.random() * 0.2);
        }
        context.moveTo(spark.x, spark.y);
        context.lineTo(
          spark.x - Math.sin(spark.phase) * spark.length * 0.4,
          spark.y + spark.length,
        );
      }
      context.strokeStyle = "rgba(255, 142, 49, 0.76)";
      context.lineWidth = 1.15;
      context.lineCap = "round";
      context.stroke();

      context.beginPath();
      sparks.forEach((spark) => {
        context.moveTo(spark.x + spark.radius, spark.y);
        context.arc(spark.x, spark.y, spark.radius, 0, Math.PI * 2);
      });
      context.fillStyle = "rgba(255, 194, 91, 0.88)";
      context.fill();
    };

    const syncVisibility = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      if (!document.hidden) {
        previousTime = performance.now();
        frame = window.requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", syncVisibility);
    syncVisibility();
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="fire-background-canvas" />;
}

function FireBackgroundView({ enabled }: { enabled: boolean }) {
  return createPortal(
    <div className="background-scene" aria-hidden="true">
      {enabled && <FireBackgroundCanvas />}
    </div>,
    document.body,
  );
}

const FireBackground = memo(FireBackgroundView);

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

function disposeThreeObject(root: THREE.Object3D) {
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((material) => {
      Object.values(material).forEach((value) => {
        if (value instanceof THREE.Texture) value.dispose();
      });
      material.dispose();
    });
  });
}

function prepareEntranceTextures(root: THREE.Object3D, maxDimension = 1024) {
  const processed = new Set<THREE.Texture>();
  const resizedImages = new Map<CanvasImageSource, HTMLCanvasElement>();

  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((material) => {
      Object.values(material).forEach((value) => {
        if (!(value instanceof THREE.Texture) || processed.has(value)) return;
        processed.add(value);

        const image = value.image as
          | (CanvasImageSource & { width?: number; height?: number; close?: () => void })
          | null;
        if (!image?.width || !image.height || Math.max(image.width, image.height) <= maxDimension) {
          return;
        }

        const resizedImage = resizedImages.get(image);
        if (resizedImage) {
          value.image = resizedImage;
          value.needsUpdate = true;
          return;
        }

        const scale = maxDimension / Math.max(image.width, image.height);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Unable to create a texture canvas for the entrance model.");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        value.image = canvas;
        value.needsUpdate = true;
        resizedImages.set(image, canvas);
        image.close?.();
      });
    });
  });
}

function PersistentCharacterWorld({
  entered,
  introVisible,
  entryTransition,
  returnTransition,
  section,
  sectionIndex,
  activeSectionRef,
  onEnter,
  suspended,
}: {
  entered: boolean;
  introVisible: boolean;
  entryTransition: boolean;
  returnTransition: boolean;
  section: string;
  sectionIndex: number;
  activeSectionRef: { current: string };
  onEnter: () => void;
  suspended: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadStateRef = useRef<"loading" | "ready" | "error">("loading");
  const sectionStateRef = useRef({
    entered,
    introVisible,
    sectionIndex,
    returnTransition,
    suspended,
  });
  const onEnterRef = useRef(onEnter);
  const beginEntryRef = useRef<() => void>(() => {});
  const entryStartProgressRef = useRef(0);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [loadProgress, setLoadProgress] = useState<number | null>(null);
  const [approachProgress, setApproachProgress] = useState(0);
  const [isEntering, setIsEntering] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const isEnteringRef = useRef(false);
  loadStateRef.current = loadState;
  sectionStateRef.current = {
    entered,
    introVisible,
    sectionIndex,
    returnTransition,
    suspended,
  };
  onEnterRef.current = onEnter;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let active = true;
    let frame = 0;
    let renderer: THREE.WebGLRenderer;
    let model: THREE.Group | null = null;
    let mixer: THREE.AnimationMixer | null = null;
    let action: THREE.AnimationAction | null = null;
    let idleSpine: THREE.Object3D | null = null;
    let idleHead: THREE.Object3D | null = null;
    let idleHeadBaseY = 0;
    let idleHeadBaseZ = 0;
    let clipDuration = 0;
    let modelBaseY = 0;
    let initialDistance = 9;
    let cameraInitialized = false;
    let entryStartedAt: number | null = null;
    let returnStartedAt: number | null = null;
    let wasReturning = false;
    let oneShotEndsAt = 0;
    let lastProgressUpdate = 0;
    let animationWeight = 0;
    let previousFrameTime = performance.now();
    const renderFrameInterval = 1000 / 30;
    let qualitySampleStartedAt = previousFrameTime;
    let qualityFrameCount = 0;
    let qualityFrameDuration = 0;
    let previousSectionIndex = sectionIndex;
    let manualYaw = 0;
    let dragging = false;
    let pointerStart: {
      id: number;
      x: number;
      y: number;
      lastX: number;
      moved: boolean;
      type: string;
    } | null = null;
    const cameraTarget = new THREE.Vector3();
    const entryStartPosition = new THREE.Vector3();
    const entryStartTarget = new THREE.Vector3();
    const returnStartPosition = new THREE.Vector3();
    const returnStartTarget = new THREE.Vector3();
    const entrancePosition = new THREE.Vector3();
    const entranceTarget = new THREE.Vector3();
    const desiredPosition = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    const pointer = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const isLowPowerDevice =
      navigator.hardwareConcurrency <= 4 ||
      (typeof deviceMemory === "number" && deviceMemory <= 4);
    const pixelRatioCap = isLowPowerDevice
      ? 0.72
      : window.innerWidth <= 680
        ? 0.82
        : 0.95;
    const initialPixelRatio = Math.min(window.devicePixelRatio || 1, pixelRatioCap);
    const minPixelRatio = Math.min(initialPixelRatio, 0.55);

    const hemisphereLight = new THREE.HemisphereLight(0xc9d9e3, 0x1b1110, 1.8);
    scene.add(hemisphereLight);
    const keyLight = new THREE.DirectionalLight(0xffe6c1, 3.2);
    keyLight.position.set(3.5, 4, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x779bb3, 2.5);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);
    const stageRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.008, 5, 96),
      new THREE.MeshBasicMaterial({
        color: 0xc49a56,
        transparent: true,
        opacity: 0.38,
      }),
    );
    stageRing.rotation.x = Math.PI / 2;
    stageRing.position.y = -1.58;
    scene.add(stageRing);

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(initialPixelRatio);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.setClearColor(0x000000, 0);
    } catch (error) {
      console.error("Unable to initialize the persistent 3D scene.", error);
      setLoadState("error");
      return () => {
        active = false;
        stageRing.geometry.dispose();
        (stageRing.material as THREE.Material).dispose();
      };
    }

    const resize = () => {
      if (!active) return;
      const width = Math.max(canvas.clientWidth, 1);
      const height = Math.max(canvas.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (model) {
        const bounds = new THREE.Box3().setFromObject(model, true);
        const size = bounds.getSize(new THREE.Vector3());
        const verticalDistance =
          size.y / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
        const horizontalDistance =
          size.x / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
        initialDistance = Math.max(verticalDistance, horizontalDistance) * 1.38;
        if (!cameraInitialized) {
          camera.position.set(0, 0, initialDistance);
          cameraInitialized = true;
        }
        camera.lookAt(cameraTarget);
      }
    };

    camera.position.set(0, 0, initialDistance);
    resize();
    const beginEntry = () => {
      if (loadStateRef.current !== "ready" || isEnteringRef.current) return;
      isEnteringRef.current = true;
      entryStartedAt = performance.now();
      returnStartedAt = null;
      entryStartPosition.copy(camera.position);
      entryStartTarget.copy(cameraTarget);
      entryStartProgressRef.current = 0;
      setIsEntering(true);
      onEnterRef.current();
    };
    beginEntryRef.current = beginEntry;

    const updatePointerPosition = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!model || event.button !== 0 || pointerStart) return;
      if (
        event.target instanceof Element &&
        event.target.closest(
          "button, a, input, textarea, select, .site-header, .music-player, .project-modal, .game-overlay",
        )
      ) {
        return;
      }
      updatePointerPosition(event);
      if (raycaster.intersectObject(model, true).length === 0) return;
      pointerStart = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        lastX: event.clientX,
        moved: false,
        type: event.pointerType,
      };
      canvas.style.cursor = "grabbing";
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!pointerStart || event.pointerId !== pointerStart.id || !model) return;
      const deltaX = event.clientX - pointerStart.lastX;
      const totalX = event.clientX - pointerStart.x;
      const totalY = event.clientY - pointerStart.y;
      if (
        pointerStart.type === "touch" &&
        !dragging &&
        Math.abs(totalY) > Math.abs(totalX) * 1.15
      ) {
        pointerStart = null;
        return;
      }
      if (Math.abs(totalX) + Math.abs(totalY) > 6) {
        pointerStart.moved = true;
        dragging = true;
      }
      if (dragging) {
        if (event.cancelable) event.preventDefault();
        manualYaw += deltaX * 0.008;
        model.rotation.y = manualYaw;
      }
      pointerStart.lastX = event.clientX;
    };
    const onPointerUp = (event: PointerEvent) => {
      if (!pointerStart || event.pointerId !== pointerStart.id) return;
      if (!pointerStart.moved && model) {
        const state = sectionStateRef.current;
        if (state.entered && state.sectionIndex === 0 && action && clipDuration > 0) {
          oneShotEndsAt = performance.now() + Math.min(clipDuration, 1.05) * 1000;
          action.reset();
          action.setLoop(THREE.LoopOnce, 1);
          action.clampWhenFinished = true;
          action.play();
        } else if (state.entered && state.sectionIndex > 0) {
          manualYaw += 0.14;
        }
      }
      pointerStart = null;
      dragging = false;
      canvas.style.cursor = "grab";
    };
    const onPointerCancel = () => {
      pointerStart = null;
      dragging = false;
      canvas.style.cursor = "grab";
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      "/boxerOf.glb",
      (gltf) => {
        if (!active) {
          disposeThreeObject(gltf.scene);
          return;
        }

        try {
          prepareEntranceTextures(gltf.scene, isLowPowerDevice ? 768 : 1024);
        } catch (error) {
          console.error("Unable to prepare textures for public/boxerOf.glb.", error);
          disposeThreeObject(gltf.scene);
          setLoadState("error");
          return;
        }
        gltf.scene.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            if (
              material instanceof THREE.MeshStandardMaterial &&
              (material.name === "Mask.002" || material.name === "Helmet.001")
            ) {
              material.emissive = new THREE.Color(0xff9a32);
              material.emissiveIntensity = 0.08;
            }
          });
        });

        model = new THREE.Group();
        model.add(gltf.scene);
        model.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(model, true);
        const size = bounds.getSize(new THREE.Vector3());
        if (!Number.isFinite(size.y) || size.y <= 0) {
          console.error("The portfolio character has invalid dimensions.");
          disposeThreeObject(model);
          setLoadState("error");
          return;
        }
        model.scale.setScalar(3.45 / size.y);
        model.updateMatrixWorld(true);
        const scaledBounds = new THREE.Box3().setFromObject(model, true);
        const scaledHeight = scaledBounds.getSize(new THREE.Vector3()).y;
        if (!Number.isFinite(scaledHeight) || scaledHeight <= 0) {
          console.error("The portfolio character has invalid scaled dimensions.");
          disposeThreeObject(model);
          model = null;
          setLoadState("error");
          return;
        }
        model.scale.multiplyScalar(3.45 / scaledHeight);
        model.updateMatrixWorld(true);
        const normalizedBounds = new THREE.Box3().setFromObject(model, true);
        const normalizedCenter = normalizedBounds.getCenter(new THREE.Vector3());
        model.position.sub(normalizedCenter);
        modelBaseY = model.position.y;
        scene.add(model);
        stageRing.position.y = normalizedBounds.min.y - normalizedCenter.y + 0.02;
        resize();

        if (gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(gltf.scene);
          const clip = gltf.animations[0];
          clip.tracks = clip.tracks.filter(
            (track) =>
              !/^(?:mixamorig:(?:Left|Right)Hand(?:Thumb|Index|Middle|Ring|Pinky)|mixamorig:(?:Left|Right)(?:Toe|Foot|Leg|UpLeg))/.test(
                track.name,
              ),
          );
          clip.resetDuration();
          clipDuration = clip.duration;
          action = mixer.clipAction(clip);
          action.setEffectiveWeight(0);
        }
        idleSpine = gltf.scene.getObjectByName("mixamorig:Spine2_04") ?? null;
        idleHead = gltf.scene.getObjectByName("mixamorig:Head_06") ?? null;
        if (idleHead) {
          idleHeadBaseY = idleHead.rotation.y;
          idleHeadBaseZ = idleHead.rotation.z;
        }
        setLoadProgress(100);
        setLoadState("ready");
      },
      (event) => {
        if (!active || !event.lengthComputable || event.total <= 0) return;
        setLoadProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
      },
      (error) => {
        if (!active) return;
        console.error("Unable to load public/boxerOf.glb.", error);
        setLoadState("error");
      },
    );

    const animate = (now: number) => {
      if (!active) return;
      frame = window.requestAnimationFrame(animate);
      if (sectionStateRef.current.suspended) {
        previousFrameTime = now;
        return;
      }
      if (now - previousFrameTime < renderFrameInterval) return;
      const frameDuration = now - previousFrameTime;
      const delta = Math.min(frameDuration / 1000, 0.05);
      previousFrameTime = now;
      qualityFrameCount += 1;
      qualityFrameDuration += frameDuration;
      if (now - qualitySampleStartedAt >= 1600) {
        const averageFrameDuration = qualityFrameDuration / qualityFrameCount;
        const pixelRatio = renderer.getPixelRatio();
        if (
          averageFrameDuration > renderFrameInterval * 1.25 &&
          pixelRatio > minPixelRatio
        ) {
          renderer.setPixelRatio(Math.max(minPixelRatio, pixelRatio - 0.1));
          renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
        }
        qualitySampleStartedAt = now;
        qualityFrameCount = 0;
        qualityFrameDuration = 0;
      }
      const state = sectionStateRef.current;
      if (state.returnTransition && !wasReturning) {
        returnStartedAt = now;
        entryStartedAt = null;
        returnStartPosition.copy(camera.position);
        returnStartTarget.copy(cameraTarget);
      }
      wasReturning = state.returnTransition;
      if (!state.entered && state.introVisible && entryStartedAt !== null) {
        entryStartedAt = null;
        isEnteringRef.current = false;
        entryStartProgressRef.current = 0;
        setApproachProgress(0);
        setIsEntering(false);
      }
      state.sectionIndex = Math.max(0, navItems.indexOf(activeSectionRef.current));
      if (state.sectionIndex !== previousSectionIndex) {
        if (state.sectionIndex > 0 && clipDuration > 0) {
          oneShotEndsAt = now + Math.min(clipDuration, 1.05) * 1000;
        }
        previousSectionIndex = state.sectionIndex;
      }
      const view = STORY_CAMERA_VIEWS[Math.min(state.sectionIndex, STORY_CAMERA_VIEWS.length - 1)];
      const mobileScale = window.innerWidth <= 680 ? 1.16 : 1;
      const angle = THREE.MathUtils.degToRad(view.azimuth);
      if (!state.entered && entryStartedAt === null) {
        desiredTarget.set(0, 0, 0);
        desiredPosition.set(0, 0, initialDistance);
      } else {
        desiredTarget.set(view.targetX, view.targetY, 0);
        desiredPosition.set(
          view.targetX + Math.sin(angle) * view.distance * mobileScale,
          view.height,
          Math.cos(angle) * view.distance * mobileScale,
        );
      }

      if (returnStartedAt !== null) {
        const duration = reducedMotion ? 700 : SCENE_TRANSITION_DURATION;
        const progress = Math.min(1, (now - returnStartedAt) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        entrancePosition.set(0, 0, initialDistance);
        entranceTarget.set(0, 0, 0);
        camera.position.lerpVectors(returnStartPosition, entrancePosition, eased);
        cameraTarget.lerpVectors(returnStartTarget, entranceTarget, eased);
        if (progress === 1) returnStartedAt = null;
      } else if (entryStartedAt !== null) {
        const duration = reducedMotion ? 700 : SCENE_TRANSITION_DURATION;
        const progress = Math.min(1, (now - entryStartedAt) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        camera.position.lerpVectors(entryStartPosition, desiredPosition, eased);
        cameraTarget.lerpVectors(entryStartTarget, desiredTarget, eased);
        if (now - lastProgressUpdate > 45 || progress === 1) {
          lastProgressUpdate = now;
          entryStartProgressRef.current = Math.round(progress * 100);
          setApproachProgress(entryStartProgressRef.current);
        }
        if (progress === 1) {
          entryStartedAt = null;
          isEnteringRef.current = false;
          setIsEntering(false);
        }
      } else {
        const cameraEase = 1 - Math.exp(-delta * (reducedMotion ? 12 : 2.1));
        camera.position.lerp(desiredPosition, cameraEase);
        cameraTarget.lerp(desiredTarget, cameraEase);
      }
      camera.lookAt(cameraTarget);

      if (model) {
        const shouldAnimate =
          (!state.entered && state.introVisible) ||
          entryStartedAt !== null ||
          oneShotEndsAt > now;
        if (action && mixer) {
          if (shouldAnimate && !action.isRunning()) {
            action.reset();
            action.enabled = true;
            action.paused = false;
            action.setLoop(
              oneShotEndsAt > now && state.sectionIndex === 0 ? THREE.LoopOnce : THREE.LoopRepeat,
              oneShotEndsAt > now && state.sectionIndex === 0 ? 1 : Infinity,
            );
            action.clampWhenFinished = oneShotEndsAt > now && state.sectionIndex === 0;
            action.play();
          }
          if (shouldAnimate || action.isRunning() || animationWeight > 0.005) {
            const targetWeight = shouldAnimate ? 1 : 0;
            const weightEase = 1 - Math.exp(-delta * (shouldAnimate ? 2.6 : 1.9));
            animationWeight += (targetWeight - animationWeight) * weightEase;
            action.setEffectiveWeight(animationWeight);
            if (!shouldAnimate && animationWeight < 0.005) {
              action.stop();
              animationWeight = 0;
            } else {
                action.setEffectiveTimeScale(
                  SECTION_ANIMATION_SPEEDS[state.sectionIndex] ?? SECTION_ANIMATION_SPEEDS[0],
                );
              mixer.update(delta);
            }
          }
        }

        if (state.entered && !reducedMotion) {
          const breath = Math.sin(now * 0.00145);
          if (idleSpine) idleSpine.scale.y = 1 + breath * 0.006;
          if (idleHead) {
            idleHead.rotation.y = idleHeadBaseY + Math.sin(now * 0.00037) * 0.025;
            idleHead.rotation.z = idleHeadBaseZ + Math.sin(now * 0.00029) * 0.012;
          }
        }

        if (!dragging && manualYaw !== 0) {
          manualYaw = reducedMotion ? 0 : manualYaw * Math.exp(-delta * 1.25);
        }
        const sectionYaw = SECTION_CHARACTER_YAWS[state.sectionIndex] ?? 0;
        model.rotation.y = THREE.MathUtils.lerp(
          model.rotation.y,
          sectionYaw + manualYaw,
          1 - Math.exp(-delta * (reducedMotion ? 12 : 2.4)),
        );
        const sectionPositionX = SECTION_CHARACTER_X[state.sectionIndex] ?? 0;
        model.position.x = THREE.MathUtils.lerp(
          model.position.x,
          sectionPositionX,
          1 - Math.exp(-delta * (reducedMotion ? 12 : 1.8)),
        );
        model.position.y =
          modelBaseY +
          (state.entered && !reducedMotion
            ? Math.sin(now * (state.sectionIndex === 0 ? 0.001 : 0.00082)) *
              (state.sectionIndex === 0 ? 0.012 : 0.008)
            : 0);
      }

      renderer.render(scene, camera);
    };
    frame = window.requestAnimationFrame(animate);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(frame);
        frame = 0;
        return;
      }
      previousFrameTime = performance.now();
      if (!frame) frame = window.requestAnimationFrame(animate);
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    window.addEventListener("resize", resize);

    return () => {
      active = false;
      beginEntryRef.current = () => {};
      window.cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      if (model) disposeThreeObject(model);
      stageRing.geometry.dispose();
      stageRing.material.dispose();
      renderer.dispose();
    };
  }, [retryCount]);

  const beginEntry = () => beginEntryRef.current();
  const retryModel = () => {
    setLoadState("loading");
    setLoadProgress(null);
    setApproachProgress(0);
    setRetryCount((count) => count + 1);
  };

  return (
    <div className="character-world" data-section={section}>
      <canvas
        ref={canvasRef}
        className="character-world-canvas"
        aria-label="Interactive 3D portfolio character"
      />
      {introVisible && (
        <div
          className={[
            entryTransition ? "intro-leaving" : "",
            returnTransition ? "intro-returning" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <IntroPanel
            loadState={loadState}
            loadProgress={loadProgress}
            approachProgress={approachProgress}
            isEntering={isEntering}
            onEnter={beginEntry}
            onRetry={retryModel}
          />
        </div>
      )}
      {!introVisible && entered && (
        <p className="character-interaction-hint" aria-hidden="true">
          Drag the character to rotate
        </p>
      )}
    </div>
  );
}

function IntroPanel({
  loadState,
  loadProgress,
  approachProgress,
  isEntering,
  onEnter,
  onRetry,
}: {
  loadState: "loading" | "ready" | "error";
  loadProgress: number | null;
  approachProgress: number;
  isEntering: boolean;
  onEnter: () => void;
  onRetry: () => void;
}) {
  const canEnter = loadState === "ready" && !isEntering;

  return (
    <div className={`intro${isEntering ? " is-entering" : ""}`} role="dialog" aria-label="Portfolio entrance">
      <div className="intro-copy">
        <p className="intro-kicker">Personal portfolio · 2026</p>
        <h1>
          Aryasatya
          <span>Naryama</span>
        </h1>
        <p className="intro-title">Data analyst · Web developer · Creative thinker</p>
      </div>

      <p className="intro-model-note">
        <span>One character · persistent 3D world</span>
        <strong>boxerOf.glb</strong>
      </p>

      <div className="intro-controls" aria-live="polite">
        {loadState === "error" ? (
          <button className="intro-enter-button" onClick={onRetry}>
            Let&apos;s fight
          </button>
        ) : loadState === "ready" ? (
          <>
            {isEntering && (
              <div
                className="intro-progress"
                role="progressbar"
                aria-label="Entering portfolio"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={approachProgress}
              >
                <span style={{ width: `${approachProgress}%` }} />
              </div>
            )}
            <button className="intro-enter-button" onClick={onEnter} disabled={!canEnter}>
              <span>Let&apos;s fight</span>
            </button>
          </>
        ) : (
          <div
            className={`intro-progress${loadProgress === null ? " is-indeterminate" : ""}`}
            role="progressbar"
            aria-label="Loading 3D model"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={loadProgress ?? undefined}
          >
            <span style={loadProgress === null ? undefined : { width: `${loadProgress}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}

function Intro({ onEnter }: { onEnter: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [loadProgress, setLoadProgress] = useState<number | null>(null);
  const [approachProgress, setApproachProgress] = useState(0);
  const [isEntering, setIsEntering] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const isEnteringRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let active = true;
    let frame = 0;
    let renderer: THREE.WebGLRenderer;
    let model: THREE.Group | null = null;
    let modelBaseY = 0;
    let initialDistance = 6;
    let approachStartedAt: number | null = null;
    let lastProgressUpdate = 0;
    const cameraTarget = new THREE.Vector3(0, 0, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    scene.add(new THREE.HemisphereLight(0xc9d9e3, 0x1b1110, 2.2));

    const keyLight = new THREE.DirectionalLight(0xffe6c1, 3.2);
    keyLight.position.set(3.5, 4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x779bb3, 2.5);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const resize = () => {
      if (!active) return;
      const width = Math.max(canvas.clientWidth, 1);
      const height = Math.max(canvas.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (model) {
        const bounds = new THREE.Box3().setFromObject(model, true);
        const size = bounds.getSize(new THREE.Vector3());
        const verticalDistance = size.y / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
        const horizontalDistance =
          size.x / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
        initialDistance = Math.max(verticalDistance, horizontalDistance) * 2.4;
        if (!isEnteringRef.current) camera.position.z = initialDistance;
        camera.lookAt(cameraTarget);
      }
    };

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      resize();
    } catch (error) {
      console.error("Unable to initialize the entrance 3D scene.", error);
      setLoadState("error");
      return;
    }

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      "/boxerOf.glb",
      (gltf) => {
        if (!active) {
          disposeThreeObject(gltf.scene);
          return;
        }

        try {
          prepareEntranceTextures(gltf.scene);
        } catch (error) {
          console.error("Unable to prepare textures for public/boxerOf.glb.", error);
          disposeThreeObject(gltf.scene);
          setLoadState("error");
          return;
        }

        model = new THREE.Group();
        model.add(gltf.scene);
        model.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(model, true);
        const size = bounds.getSize(new THREE.Vector3());
        if (!Number.isFinite(size.y) || size.y <= 0) {
          console.error("The entrance model has invalid dimensions.");
          setLoadState("error");
          return;
        }
        model.scale.setScalar(3.2 / size.y);
        model.updateMatrixWorld(true);
        const normalizedBounds = new THREE.Box3().setFromObject(model, true);
        const normalizedCenter = normalizedBounds.getCenter(new THREE.Vector3());
        model.position.sub(normalizedCenter);
        modelBaseY = model.position.y;
        scene.add(model);
        resize();
        setLoadProgress(100);
        setLoadState("ready");
      },
      (event) => {
        if (!active || !event.lengthComputable || event.total <= 0) return;
        setLoadProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
      },
      (error) => {
        if (!active) return;
        console.error("Unable to load public/boxerOf.glb.", error);
        setLoadState("error");
      },
    );

    const animate = (now: number) => {
      if (!active) return;
      frame = window.requestAnimationFrame(animate);

      if (model) {
        if (isEnteringRef.current) {
          if (approachStartedAt === null) approachStartedAt = now;
          const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? 700
            : 2600;
          const progress = Math.min(1, (now - approachStartedAt) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          camera.position.z = initialDistance * (1 - 0.34 * eased);
          camera.lookAt(cameraTarget);
          model.rotation.y = Math.sin(now * 0.00022) * 0.06 + eased * 0.32;

          if (now - lastProgressUpdate > 45 || progress === 1) {
            lastProgressUpdate = now;
            setApproachProgress(Math.round(progress * 100));
          }
          if (progress === 1) {
            active = false;
            onEnter();
            return;
          }
        } else {
          model.rotation.y = Math.sin(now * 0.00022) * 0.06;
          model.position.y = modelBaseY + Math.sin(now * 0.001) * 0.025;
        }
      }

      renderer.render(scene, camera);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    window.addEventListener("resize", resize);
    frame = window.requestAnimationFrame(animate);

    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      if (model) disposeThreeObject(model);
      renderer.dispose();
    };
  }, [onEnter, retryCount]);

  const canEnter = loadState === "ready" && !isEntering;

  return (
    <div className={`intro${isEntering ? " is-entering" : ""}`} role="dialog" aria-label="Portfolio entrance">
      <canvas key={retryCount} ref={canvasRef} className="intro-scene" aria-hidden="true" />
      <div className="intro-copy">
        <p className="intro-kicker">Personal portfolio · 2026</p>
        <h1>
          Aryasatya
          <span>Naryama</span>
        </h1>
        <p className="intro-title">Data analyst · Web developer · Creative thinker</p>
      </div>

      <p className="intro-model-note">
        <span>3D character preview</span>
        <strong>boxerOf.glb</strong>
      </p>

      <div className="intro-controls" aria-live="polite">
        <p className="intro-status">
          {isEntering
            ? "Approaching model"
            : loadState === "ready"
              ? "Model ready"
              : loadState === "error"
                ? "Model could not be loaded"
                : loadProgress === null
                  ? "Preparing model"
                  : `Loading model · ${loadProgress}%`}
        </p>
        {loadState === "loading" || isEntering ? (
          <div
            className={`intro-progress${loadProgress === null && !isEntering ? " is-indeterminate" : ""}`}
            role="progressbar"
            aria-label={isEntering ? "Approaching model" : "Loading 3D model"}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={isEntering ? approachProgress : (loadProgress ?? undefined)}
          >
            <span
              style={{
                width: isEntering
                  ? `${approachProgress}%`
                  : loadProgress === null
                    ? undefined
                    : `${loadProgress}%`,
              }}
            />
          </div>
        ) : loadState === "error" ? (
          <button
            className="intro-enter-button"
            onClick={() => {
              setLoadState("loading");
              setLoadProgress(null);
              setRetryCount((count) => count + 1);
            }}
          >
            Retry model
          </button>
        ) : (
          <button
            className="intro-enter-button"
            onClick={() => {
              isEnteringRef.current = true;
              setIsEntering(true);
            }}
            disabled={!canEnter}
          >
            Enter portfolio <span aria-hidden="true">↗</span>
          </button>
        )}
      </div>
    </div>
  );
}

function HomeWelcomeFlight() {
  return (
    <div className="home-welcome-flight" aria-hidden="true">
      <Bird className="home-welcome-bird bird-one" />
      <Bird className="home-welcome-bird bird-two" />
    </div>
  );
}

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

  return (
    <div
      className={`game-artwork game-artwork-${project.gameTheme}${isEternal ? " game-artwork-shadow" : ""}`}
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

function PerformanceHud({ enabled }: { enabled: boolean }) {
  const [fps, setFps] = useState<number | null>(null);

  useEffect(() => {
    if (
      !enabled ||
      window.matchMedia("(pointer: coarse), (max-width: 680px)").matches
    ) {
      return;
    }

    let frame = 0;
    let frames = 0;
    let intervalStart = performance.now();

    const measure = (now: number) => {
      frame = 0;
      if (document.visibilityState === "hidden") return;

      frames += 1;
      const elapsed = now - intervalStart;
      if (elapsed >= 500) {
        setFps(Math.round((frames * 1000) / elapsed));
        frames = 0;
        intervalStart = now;
      }
      frame = requestAnimationFrame(measure);
    };
    const syncVisibility = () => {
      if (document.visibilityState === "hidden") {
        window.cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        frames = 0;
        intervalStart = performance.now();
        frame = requestAnimationFrame(measure);
      }
    };

    document.addEventListener("visibilitychange", syncVisibility);
    syncVisibility();
    return () => {
      document.removeEventListener("visibilitychange", syncVisibility);
      window.cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <output
      className={`performance-hud${fps !== null && fps < 50 ? " is-low" : ""}`}
      aria-label={`Current frame rate: ${fps ?? "measuring"} frames per second`}
      aria-live="off"
    >
      <i />
      <span>{fps ?? "--"}</span>
      <small>FPS</small>
    </output>
  );
}

export default function App() {
  const initialHash =
    typeof window !== "undefined" ? window.location.hash.slice(1) : "";
  const returningToScene =
    navItems.includes(initialHash) && initialHash !== "home";
  const [entered, setEntered] = useState(returningToScene);
  const [introVisible, setIntroVisible] = useState(!returningToScene);
  const [entryTransition, setEntryTransition] = useState(false);
  const [returnTransition, setReturnTransition] = useState(false);
  const [homeWelcome, setHomeWelcome] = useState(false);
  const [active, setActive] = useState(initialHash || "home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  const [playingGameUrl, setPlayingGameUrl] = useState<string | null>(null);
  const [musicOn, setMusicOnState] = useState(false);
  const [musicPending, setMusicPending] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const [toast, setToast] = useState("");
  const audioRef = useRef<HTMLAudioElement>(null);
  const sfxAudioRef = useRef<HTMLAudioElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const scrollProgressRef = useRef<HTMLSpanElement>(null);
  const gameModalTimeoutRef = useRef<number | null>(null);
  const musicRequestRef = useRef(0);
  const activeSectionRef = useRef(active);
  const enteredRef = useRef(entered);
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
    if (!entryTransition) return;

    const timer = window.setTimeout(() => {
      setEntryTransition(false);
      setIntroVisible(false);
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 700
      : SCENE_TRANSITION_DURATION);
    return () => window.clearTimeout(timer);
  }, [entryTransition]);

  useEffect(() => {
    if (!returnTransition) return;

    const timer = window.setTimeout(
      () => setReturnTransition(false),
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 700
        : SCENE_TRANSITION_DURATION,
    );
    return () => window.clearTimeout(timer);
  }, [returnTransition]);

  useEffect(() => {
    if (!homeWelcome) return;

    const timer = window.setTimeout(() => setHomeWelcome(false), HOME_WELCOME_DURATION);
    return () => window.clearTimeout(timer);
  }, [homeWelcome]);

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

  const enter = useCallback(() => {
    setEntryTransition(true);
    setReturnTransition(false);
    setHomeWelcome(true);
    setEntered(true);
  }, []);

  const returnToEntrance = () => {
    void setMusicOn(false);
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
    setHomeWelcome(false);
    setIntroVisible(true);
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
      smoothWheel: true,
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
    if (introVisible || project || !entered) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [introVisible, project, entered]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("cinematic-scroll", entered && !introVisible);
    return () => root.classList.remove("cinematic-scroll");
  }, [entered, introVisible]);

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
      if (lenisRef.current && !enteredRef.current) {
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

  return (
    <div
      className={`app ${entered ? "experience-entered" : ""}${
        introVisible ? " intro-visible" : ""
      }${entryTransition ? " entry-transitioning" : ""}${
        returnTransition ? " returning-to-entrance" : ""
      }`}
      onClickCapture={handleInteractiveSfx}
    >
      <FireBackground enabled={!playingGameUrl} />
      <PersistentCharacterWorld
        entered={entered}
        introVisible={introVisible}
        entryTransition={entryTransition}
        returnTransition={returnTransition}
        suspended={Boolean(playingGameUrl)}
        section={active}
        sectionIndex={Math.max(0, navItems.indexOf(active))}
        activeSectionRef={activeSectionRef}
        onEnter={enter}
      />
      <BirdCursor />
      <PerformanceHud enabled={!playingGameUrl && entered && !introVisible} />
      {homeWelcome && <HomeWelcomeFlight />}

      <div className="scroll-progress" aria-hidden="true">
        <span ref={scrollProgressRef} />
      </div>

      <header className="site-header">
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

      <main>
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
          <div className="project-list">
            {projects.map((item) => (
              <article
                id={item.gameTheme ? `project-${item.gameTheme}` : undefined}
                className={`project-card${item.gameTheme ? ` project-card-${item.gameTheme}` : ""}`}
                key={item.title}
              >
                <button
                  className="project-visual"
                  onClick={() => setProject(item)}
                  aria-label={`Start ${item.title}`}
                >
                  {item.gameTheme ? (
                    <GameArtwork project={item} />
                  ) : (
                    <img
                      src={item.image}
                      alt={`${item.title} preview`}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <span className="project-open">
                    Start <Icon name="arrow" />
                  </span>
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

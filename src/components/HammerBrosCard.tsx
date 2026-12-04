import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ArrowUpRightIcon, CloseIcon, PlayIcon } from "~/components/Icons";
import { type InteractiveShowcase } from "~/data/resume";
import { env } from "~/env.mjs";
import { cx } from "~/lib/cx";
import styles from "./HammerBrosCard.module.css";

interface HammerBrosCardProps {
  readonly showcase: InteractiveShowcase;
}

interface ResizeMessageData {
  type?: unknown;
  height?: unknown;
}

const MIN_FRAME_HEIGHT = 300;
const MAX_FRAME_HEIGHT = 920;

function readControlsOverride(): "touch" | "desktop" | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const param = new URLSearchParams(window.location.search).get("controls");
    if (param === "touch" || param === "mobile") {
      return "touch";
    }
    if (param === "desktop" || param === "keyboard") {
      return "desktop";
    }
  } catch {
    // Ignore malformed query strings.
  }
  return null;
}

function detectTouchSurface(): boolean {
  const override = readControlsOverride();
  if (override === "touch") {
    return true;
  }
  if (override === "desktop") {
    return false;
  }
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const noHover = window.matchMedia("(hover: none)").matches;
  const hasTouchPoints =
    typeof navigator !== "undefined" && navigator.maxTouchPoints > 0;

  if (coarsePointer && (noHover || window.innerWidth <= 1024)) {
    return true;
  }

  return noHover && hasTouchPoints;
}

function subscribeStaticClientValue(): () => void {
  return () => undefined;
}

function subscribeTouchSurface(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const queries =
    typeof window.matchMedia === "function"
      ? [
          window.matchMedia("(pointer: coarse)"),
          window.matchMedia("(hover: none)"),
        ]
      : [];

  for (const mql of queries) {
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onStoreChange);
    }
  }
  window.addEventListener("resize", onStoreChange, { passive: true });

  return () => {
    for (const mql of queries) {
      if (typeof mql.removeEventListener === "function") {
        mql.removeEventListener("change", onStoreChange);
      }
    }
    window.removeEventListener("resize", onStoreChange);
  };
}

function buildUrls(
  baseUrl: string,
  controlsOverride: "touch" | "desktop" | null,
): {
  readonly standaloneUrl: string;
  readonly embedUrl: string;
  readonly origin: string | null;
} {
  try {
    const standalone = new URL(baseUrl);
    const embed = new URL(baseUrl);
    embed.searchParams.set("embed", "1");
    if (controlsOverride) {
      standalone.searchParams.set("controls", controlsOverride);
      embed.searchParams.set("controls", controlsOverride);
    }
    return {
      standaloneUrl: standalone.toString(),
      embedUrl: embed.toString(),
      origin: embed.origin,
    };
  } catch {
    const separator = baseUrl.includes("?") ? "&" : "?";
    return {
      standaloneUrl: baseUrl,
      embedUrl: `${baseUrl}${separator}embed=1`,
      origin: null,
    };
  }
}

export function HammerBrosCard({ showcase }: HammerBrosCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [frameHeight, setFrameHeight] = useState<number | null>(null);

  const controlsOverride = useSyncExternalStore<"touch" | "desktop" | null>(
    subscribeStaticClientValue,
    readControlsOverride,
    () => null,
  );
  const isMobileSurface = useSyncExternalStore(
    subscribeTouchSurface,
    detectTouchSurface,
    () => false,
  );

  const configuredBaseUrl = env.NEXT_PUBLIC_HAMMER_BROS_URL ?? showcase.liveUrl;

  const { standaloneUrl, embedUrl, origin } = useMemo(
    () => buildUrls(configuredBaseUrl, controlsOverride),
    [configuredBaseUrl, controlsOverride],
  );

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const handleMessage = (event: MessageEvent<ResizeMessageData>) => {
      if (origin !== null && event.origin !== origin) {
        return;
      }
      if (!event.data || typeof event.data !== "object") {
        return;
      }
      if (
        event.data.type === "hammer-bros-resize" &&
        typeof event.data.height === "number" &&
        Number.isFinite(event.data.height)
      ) {
        const clamped = Math.max(
          MIN_FRAME_HEIGHT,
          Math.min(MAX_FRAME_HEIGHT, Math.ceil(event.data.height)),
        );
        setFrameHeight(clamped);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isPlaying, origin]);

  const handleLaunch = () => {
    setIsLoaded(false);
    setFrameHeight(null);
    setIsPlaying(true);
  };

  const handleClose = () => {
    setIsPlaying(false);
    setIsLoaded(false);
    setFrameHeight(null);
  };

  const activeControls = isMobileSurface
    ? showcase.mobileControls ?? showcase.controls
    : showcase.controls;

  return (
    <article
      id={`showcase-${showcase.id}`}
      className={styles.card}
      aria-labelledby={`heading-showcase-${showcase.id}`}
    >
      <div className={styles.meta}>
        <span className={styles.badge}>{showcase.badge}</span>
        <span className={styles.stackLabel}>{showcase.stackLabel}</span>
      </div>

      <h3 id={`heading-showcase-${showcase.id}`} className={styles.title}>
        <a
          href={showcase.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.titleLink}
        >
          <span>{showcase.title}</span>
          <ArrowUpRightIcon
            size={18}
            className={cx(styles.titleIcon, "no-print")}
          />
        </a>
      </h3>

      <p className={styles.summary}>{showcase.summary}</p>

      <ul className={styles.topicList} aria-label="Technical stack">
        {showcase.topics.map((topic) => (
          <li key={topic} className={styles.topicTag}>
            {topic}
          </li>
        ))}
      </ul>

      <div className={cx(styles.stageSection, "no-print")}>
        {!isPlaying ? (
          <div className={styles.previewStage}>
            <div className={styles.previewInner}>
              <div className={styles.previewCopy}>
                <span className={styles.previewEyebrow}>
                  <span className={styles.broDots} aria-hidden="true">
                    <span className={styles.broDotOne} />
                    <span className={styles.broDotTwo} />
                  </span>
                  <span>
                    {isMobileSurface
                      ? "Live WebAssembly Build · Touch Controls + Bot Bro"
                      : "Live WebAssembly Build · 1P + Bot Bro or 2P Local"}
                  </span>
                </span>
                <p className={styles.previewHeadline}>
                  Play all 10 co-op waves directly in your browser.
                </p>
                <ul className={styles.controlChips} aria-label="Game controls">
                  {activeControls.map((control) => (
                    <li key={control.label} className={styles.controlChip}>
                      <span className={styles.controlLabel}>
                        {control.label}:
                      </span>
                      <span>{control.keys}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                id="hammer-bros-launch-button"
                className={styles.playButton}
                onClick={handleLaunch}
              >
                <PlayIcon size={14} />
                <span>Play Inline</span>
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.liveStage}>
            {!isLoaded && (
              <div className={styles.loadingOverlay} role="status">
                Loading HammerBros WebAssembly module...
              </div>
            )}
            <iframe
              src={embedUrl}
              title={`${showcase.title} — interactive Rust and WebAssembly game`}
              className={styles.iframe}
              style={
                frameHeight !== null ? { height: `${frameHeight}px` } : undefined
              }
              allow="autoplay"
              onLoad={() => setIsLoaded(true)}
            />
            <div className={styles.stageBar}>
              <span>
                {isMobileSurface
                  ? "Drag left thumbstick to move · Tap SMASH to swing · 1P + Bot Bro"
                  : "Click inside the arena to focus controls · B toggles Bot Bro · P pauses · R replays"}
              </span>
              <button
                type="button"
                id="hammer-bros-close-button"
                className={styles.closeButton}
                onClick={handleClose}
              >
                <CloseIcon size={13} />
                <span>Close Game</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <p className={cx(styles.printUrl, "print-only")}>
        {showcase.repoUrl.replace(/^https?:\/\//, "")} ·{" "}
        {standaloneUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
      </p>

      <div className={cx(styles.footer, "no-print")}>
        <div className={styles.footerActions}>
          <button
            type="button"
            className={styles.inlineActionPrimary}
            onClick={isPlaying ? handleClose : handleLaunch}
          >
            {isPlaying ? (
              <>
                <CloseIcon size={14} />
                <span>Close Inline Player</span>
              </>
            ) : (
              <>
                <PlayIcon size={13} />
                <span>Launch Inline Player</span>
              </>
            )}
          </button>

          <a
            href={standaloneUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.inlineLinkMuted}
          >
            <span>Open Standalone</span>
            <ArrowUpRightIcon size={13} />
          </a>
        </div>

        <a
          href={showcase.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.inlineLinkMuted}
        >
          <span>View Source on GitHub</span>
          <ArrowUpRightIcon size={13} />
        </a>
      </div>
    </article>
  );
}

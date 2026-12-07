import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRightIcon,
  ChartLineIcon,
  CloseIcon,
} from "~/components/Icons";
import { type InteractiveShowcase } from "~/data/resume";
import { env } from "~/env.mjs";
import { cx } from "~/lib/cx";
import { useTheme, type Theme } from "~/lib/theme";
import styles from "./PortfolioRiskCard.module.css";

interface PortfolioRiskCardProps {
  readonly showcase: InteractiveShowcase;
}

interface ResizeMessageData {
  type?: unknown;
  height?: unknown;
}

const MIN_FRAME_HEIGHT = 460;
const MAX_FRAME_HEIGHT = 1120;

function buildUrls(
  baseUrl: string,
  initialTheme: Theme,
): {
  readonly standaloneUrl: string;
  readonly embedUrl: string;
  readonly origin: string | null;
} {
  try {
    const standalone = new URL(baseUrl);
    const embed = new URL(baseUrl);
    embed.searchParams.set("embed", "1");
    embed.searchParams.set("theme", initialTheme);
    return {
      standaloneUrl: standalone.toString(),
      embedUrl: embed.toString(),
      origin: embed.origin,
    };
  } catch {
    const separator = baseUrl.includes("?") ? "&" : "?";
    return {
      standaloneUrl: baseUrl,
      embedUrl: `${baseUrl}${separator}embed=1&theme=${initialTheme}`,
      origin: null,
    };
  }
}

export function PortfolioRiskCard({ showcase }: PortfolioRiskCardProps) {
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [frameHeight, setFrameHeight] = useState<number | null>(null);
  const [launchTheme, setLaunchTheme] = useState<Theme>(theme);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const configuredBaseUrl =
    env.NEXT_PUBLIC_PORTFOLIO_RISK_URL ?? showcase.liveUrl;

  const { standaloneUrl, embedUrl, origin } = useMemo(
    () => buildUrls(configuredBaseUrl, launchTheme),
    [configuredBaseUrl, launchTheme],
  );

  // Sync theme changes live into the already-loaded iframe without reloading it
  useEffect(() => {
    if (!isOpen || !isLoaded) {
      return;
    }
    const targetWindow = iframeRef.current?.contentWindow;
    if (!targetWindow) {
      return;
    }
    targetWindow.postMessage(
      { type: "portfolio-risk-theme", theme },
      origin ?? "*",
    );
  }, [isOpen, isLoaded, theme, origin]);

  // Listen for dynamic height updates from the embedded explorer
  useEffect(() => {
    if (!isOpen) {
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
        event.data.type === "portfolio-risk-resize" &&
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
  }, [isOpen, origin]);

  const handleLaunch = () => {
    setLaunchTheme(theme);
    setIsLoaded(false);
    setFrameHeight(null);
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setIsLoaded(false);
    setFrameHeight(null);
  };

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
        {!isOpen ? (
          <div className={styles.previewStage}>
            <div className={styles.previewInner}>
              <div className={styles.previewCopy}>
                <span className={styles.previewEyebrow}>
                  <span className={styles.legendDots} aria-hidden="true">
                    <span className={styles.dotBlue} />
                    <span className={styles.dotAmber} />
                    <span className={styles.dotEmerald} />
                  </span>
                  <span>Interactive Canvas2D Backtest Explorer · 31 Strategies · 2007–2026 &amp; Quant Lab v4</span>
                </span>
                <p className={styles.previewHeadline}>
                  Inspect 20-year cumulative returns, anytime-valid Alpha
                  E-Processes, drawdowns, 63d excess Sharpe, diverging Long-Short
                  allocations &amp; signed Euler risk budgets, Embargoed
                  Walk-Forward CV, live Newey-West HAC factor attribution, CSCV
                  PBO, and crisis scorecards directly inline.
                </p>
                <ul className={styles.controlChips} aria-label="Explorer highlights">
                  {showcase.controls.map((control) => (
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
                id="portfolio-risk-launch-button"
                className={styles.launchButton}
                onClick={handleLaunch}
              >
                <ChartLineIcon size={15} />
                <span>Explore Charts</span>
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.liveStage}>
            {!isLoaded && (
              <div className={styles.loadingOverlay} role="status">
                Loading interactive backtest explorer...
              </div>
            )}
            <iframe
              ref={iframeRef}
              src={embedUrl}
              title={`${showcase.title} — interactive portfolio backtest explorer`}
              className={styles.iframe}
              style={
                frameHeight !== null ? { height: `${frameHeight}px` } : undefined
              }
              onLoad={() => setIsLoaded(true)}
            />
            <div className={styles.stageBar}>
              <span>
                Drag across any chart to zoom · Double-click to reset · Hosted
                from jsontm/ml_portfolio_risk_manager
              </span>
              <button
                type="button"
                id="portfolio-risk-close-button"
                className={styles.closeButton}
                onClick={handleClose}
              >
                <CloseIcon size={13} />
                <span>Close Explorer</span>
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
            onClick={isOpen ? handleClose : handleLaunch}
          >
            {isOpen ? (
              <>
                <CloseIcon size={14} />
                <span>Close Interactive Explorer</span>
              </>
            ) : (
              <>
                <ChartLineIcon size={14} />
                <span>Launch Interactive Explorer</span>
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

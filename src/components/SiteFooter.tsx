import Link from "next/link";
import { RESUME } from "~/data/resume";
import { cx } from "~/lib/cx";
import { ArrowUpRightIcon } from "./Icons";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className={cx(styles.footer, "no-print")}>
      <div className={styles.inner}>
        <div className={styles.identity}>
          <span className={styles.name}>{RESUME.profile.name}</span>
          <span className={styles.separator} aria-hidden="true">
            /
          </span>
          <span className={styles.meta}>{RESUME.profile.location}</span>
        </div>

        <div className={styles.links}>
          {RESUME.links.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.link}
            >
              <span>{link.shortLabel}</span>
              <ArrowUpRightIcon size={13} className={styles.icon} />
            </a>
          ))}
          <Link href="/contact" className={styles.link}>
            Contact
          </Link>
        </div>
      </div>

      <div className={styles.bottom}>
        <p className={styles.copyright}>
          © {year} {RESUME.profile.name}. All rights reserved.
        </p>
        <p className={styles.domain}>jasonmichelson.me</p>
      </div>
    </footer>
  );
}

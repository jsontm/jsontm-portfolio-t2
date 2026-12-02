import { type NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { useState } from "react";
import { HammerBrosCard } from "~/components/HammerBrosCard";
import { ArrowRightIcon, ArrowUpRightIcon } from "~/components/Icons";
import { PortfolioRiskCard } from "~/components/PortfolioRiskCard";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import {
  RESUME,
  type CompanyFilterId,
  type RepositoryItem,
} from "~/data/resume";
import { cx } from "~/lib/cx";
import styles from "./index.module.css";

interface FilterOption {
  readonly id: CompanyFilterId;
  readonly label: string;
  readonly roleCount: number;
}

const TOTAL_ROLE_COUNT = RESUME.experience.reduce(
  (sum, company) => sum + company.roles.length,
  0,
);

const COMPANY_FILTERS: ReadonlyArray<FilterOption> = [
  { id: "all", label: "All", roleCount: TOTAL_ROLE_COUNT },
  ...RESUME.experience.map((item) => ({
    id: item.id,
    label: item.company,
    roleCount: item.roles.length,
  })),
];

const PERSON_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name: RESUME.profile.name,
  jobTitle: RESUME.profile.headline,
  url: RESUME.siteUrl,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Phoenix",
    addressRegion: "AZ",
    addressCountry: "US",
  },
  worksFor: {
    "@type": "Organization",
    name: RESUME.profile.currentCompany,
  },
  alumniOf: RESUME.education.map((entry) => ({
    "@type": "EducationalOrganization",
    name: entry.institution,
  })),
  sameAs: RESUME.links.map((link) => link.url),
});

function getLanguageDotClass(language: RepositoryItem["language"]): string {
  switch (language) {
    case "Python":
      return cx(styles.langDot, styles.langPython);
    case "Rust":
      return cx(styles.langDot, styles.langRust);
    case "C++":
      return cx(styles.langDot, styles.langCpp);
  }
}

function renderBreakablePath(value: string) {
  const parts = value.split(/([_/])/);
  return parts.map((part, index) => (
    <span key={`${part}-${index}`}>
      {part}
      {(part === "_" || part === "/") && <wbr />}
    </span>
  ));
}

const Home: NextPage = () => {
  const [selectedCompany, setSelectedCompany] =
    useState<CompanyFilterId>("all");

  const activeFilterOption = COMPANY_FILTERS.find(
    (option) => option.id === selectedCompany,
  );

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <>
      <Head>
        <title>
          {RESUME.profile.name} — {RESUME.profile.headline}
        </title>
        <meta
          name="description"
          content={`${RESUME.profile.name}, ${RESUME.profile.headline} in ${RESUME.profile.location}. ${RESUME.profile.summary}`}
        />
        <link rel="canonical" href={RESUME.siteUrl} />
        <meta
          property="og:title"
          content={`${RESUME.profile.name} — ${RESUME.profile.headline}`}
        />
        <meta property="og:description" content={RESUME.profile.summary} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={RESUME.siteUrl} />
        <meta name="twitter:card" content="summary" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: PERSON_JSON_LD }}
        />
      </Head>

      <a href="#main-content" className={cx("skip-link", "no-print")}>
        Skip to content
      </a>

      <SiteHeader activePage="home" onPrint={handlePrint} />

      <main id="main-content" className={styles.main}>
        {/* Executive Hero */}
        <section className={styles.hero} aria-labelledby="hero-heading">
          <p className={styles.eyebrow}>
            <span>{RESUME.profile.location}</span>
            <span className={styles.eyebrowDivider} aria-hidden="true">
              /
            </span>
            <span>{RESUME.profile.currentOrg}</span>
          </p>

          <h1 id="hero-heading" className={styles.heroTitle}>
            {RESUME.profile.name}
          </h1>

          <p className={styles.heroHeadline}>{RESUME.profile.headline}</p>

          <p className={styles.heroSummary}>{RESUME.profile.summary}</p>

          <p className={cx(styles.printMeta, "print-only")}>
            jasonmichelson.me · linkedin.com/in/jasonmichelson ·
            github.com/jsontm · developer.chrome.com/authors/jason-michelson
          </p>

          <div className={cx(styles.heroActions, "no-print")}>
            <Link
              href="/contact"
              id="hero-contact-cta"
              className={styles.primaryAction}
            >
              <span>Get in Touch</span>
              <ArrowRightIcon size={15} />
            </Link>

            <div className={styles.externalLinks}>
              {RESUME.links.map((link) => (
                <a
                  key={link.id}
                  id={`hero-link-${link.id}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.secondaryAction}
                >
                  <span>{link.label}</span>
                  <ArrowUpRightIcon size={14} className={styles.actionIcon} />
                </a>
              ))}
            </div>
          </div>

          {/* 4-Column Career Highlights Strip */}
          <div
            className={cx(styles.highlightsStrip, "no-print")}
            aria-label="Career highlights"
          >
            {RESUME.highlights.map((item) => (
              <div key={item.id} className={styles.highlightCell}>
                <div className={styles.highlightMetric}>{item.metric}</div>
                <div className={styles.highlightLabel}>{item.label}</div>
                <p className={styles.highlightDetail}>{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 01 · Experience */}
        <section
          id="experience"
          className={styles.section}
          aria-labelledby="heading-experience"
        >
          <div className={styles.sectionRail}>
            <span className={styles.sectionNumber}>01</span>
            <h2 id="heading-experience" className={styles.sectionTitle}>
              Experience
            </h2>
            <p className={styles.sectionSubtitle}>
              Search infrastructure, petabyte-scale machine learning, and
              aerospace hardware engineering.
            </p>
          </div>

          <div className={styles.sectionBody}>
            <div className={cx(styles.filterRow, "no-print")}>
              <div
                className={styles.filterGroup}
                role="group"
                aria-label="Filter experience by company"
              >
                {COMPANY_FILTERS.map((filter) => {
                  const isActive = selectedCompany === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      id={`filter-company-${filter.id}`}
                      className={cx(
                        styles.filterButton,
                        isActive && styles.filterButtonActive,
                      )}
                      aria-pressed={isActive}
                      onClick={() => setSelectedCompany(filter.id)}
                    >
                      <span>{filter.label}</span>
                      <span className={styles.filterCount}>
                        {filter.roleCount}
                      </span>
                    </button>
                  );
                })}
              </div>

              <span className={styles.filterStatus} aria-live="polite">
                {selectedCompany === "all"
                  ? `${TOTAL_ROLE_COUNT} roles · 3 companies`
                  : `${activeFilterOption?.roleCount ?? 0} ${
                      (activeFilterOption?.roleCount ?? 0) === 1
                        ? "role"
                        : "roles"
                    } · ${activeFilterOption?.label ?? ""}`}
              </span>
            </div>

            <div className={styles.experienceList}>
              {RESUME.experience.map((company) => {
                const isVisible =
                  selectedCompany === "all" || selectedCompany === company.id;
                const hasMultipleRoles = company.roles.length > 1;

                return (
                  <article
                    key={company.id}
                    id={`company-${company.id}`}
                    className={cx(
                      styles.companyCard,
                      !isVisible && styles.companyHiddenOnScreen,
                    )}
                    aria-hidden={!isVisible}
                  >
                    <header className={styles.companyHeader}>
                      <div>
                        <h3 className={styles.companyName}>
                          {company.company}
                        </h3>
                        <p className={styles.companyLocation}>
                          {company.location}
                        </p>
                      </div>
                      <div className={styles.companyTenure}>
                        <span>{company.period}</span>
                        <span className={styles.tenureSep} aria-hidden="true">
                          ·
                        </span>
                        <span className={styles.tenureDuration}>
                          {company.totalDuration}
                        </span>
                      </div>
                    </header>

                    <ol
                      className={cx(
                        styles.roleList,
                        hasMultipleRoles && styles.roleListTimeline,
                      )}
                    >
                      {company.roles.map((role, index) => (
                        <li
                          key={role.id}
                          className={cx(
                            styles.roleItem,
                            hasMultipleRoles && styles.roleItemTimeline,
                          )}
                        >
                          {hasMultipleRoles && (
                            <span
                              className={cx(
                                styles.timelineNode,
                                company.id === "google" &&
                                  index === 0 &&
                                  styles.timelineNodeCurrent,
                              )}
                              aria-hidden="true"
                            />
                          )}

                          <div className={styles.roleTop}>
                            <div className={styles.roleHeading}>
                              <h4 className={styles.roleTitle}>{role.title}</h4>
                              <p className={styles.roleOrg}>
                                {role.organization}
                              </p>
                            </div>
                            <div className={styles.roleMeta}>
                              <span>{role.period}</span>
                              {role.duration && (
                                <>
                                  <span
                                    className={styles.tenureSep}
                                    aria-hidden="true"
                                  >
                                    ·
                                  </span>
                                  <span>{role.duration}</span>
                                </>
                              )}
                            </div>
                          </div>

                          <p className={styles.roleSummary}>{role.summary}</p>
                        </li>
                      ))}
                    </ol>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 02 · Writing & Code */}
        <section
          id="writing-code"
          className={styles.section}
          aria-labelledby="heading-writing-code"
        >
          <div className={styles.sectionRail}>
            <span className={styles.sectionNumber}>02</span>
            <h2 id="heading-writing-code" className={styles.sectionTitle}>
              Writing &amp; Code
            </h2>
            <p className={styles.sectionSubtitle}>
              Technical publication on Chrome for Developers, interactive
              engineering showcases, and selected open source repositories.
            </p>
          </div>

          <div className={styles.sectionBody}>
            {/* Featured Publication */}
            <article className={styles.publicationCard}>
              <div className={styles.publicationMeta}>
                <span className={styles.publicationBadge}>
                  Featured Publication
                </span>
                <span className={styles.publicationDate}>
                  {RESUME.featuredPublication.publisher} ·{" "}
                  {RESUME.featuredPublication.date}
                </span>
              </div>

              <h3 className={styles.publicationTitle}>
                <a
                  id="featured-publication-link"
                  href={RESUME.featuredPublication.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.publicationTitleLink}
                >
                  <span>{RESUME.featuredPublication.title}</span>
                  <ArrowUpRightIcon
                    size={18}
                    className={cx(styles.publicationTitleIcon, "no-print")}
                  />
                </a>
              </h3>

              <p className={styles.publicationSummary}>
                {RESUME.featuredPublication.summary}
              </p>

              <ul className={styles.topicList} aria-label="Technical topics">
                {RESUME.featuredPublication.topics.map((topic) => (
                  <li key={topic} className={styles.topicTag}>
                    {topic}
                  </li>
                ))}
              </ul>

              <p className={cx(styles.printUrl, "print-only")}>
                {RESUME.featuredPublication.url}
              </p>

              <div className={cx(styles.publicationFooter, "no-print")}>
                <a
                  href={RESUME.featuredPublication.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.inlineLinkPrimary}
                >
                  <span>Read Case Study</span>
                  <ArrowUpRightIcon size={14} />
                </a>
                <a
                  href={RESUME.featuredPublication.authorProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.inlineLinkMuted}
                >
                  <span>Author Profile on Chrome for Developers</span>
                  <ArrowUpRightIcon size={13} />
                </a>
              </div>
            </article>

            {/* Interactive ML Portfolio Risk Manager Backtest Explorer */}
            <PortfolioRiskCard showcase={RESUME.portfolioRiskShowcase} />

            {/* Interactive Rust + WebAssembly Showcase */}
            <HammerBrosCard showcase={RESUME.interactiveShowcase} />

            {/* Selected Public Repositories */}
            <div className={styles.reposBlock}>
              <div className={styles.subSectionHeader}>
                <h3 className={styles.subSectionTitle}>
                  Selected Public Repositories
                </h3>
                <a
                  id="github-profile-link"
                  href="https://github.com/jsontm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cx(styles.inlineLinkMuted, "no-print")}
                >
                  <span>github.com/jsontm</span>
                  <ArrowUpRightIcon size={13} />
                </a>
              </div>

              <div className={styles.repoGrid}>
                {RESUME.repositories.map((repo) => (
                  <a
                    key={repo.name}
                    id={`repo-${repo.name}`}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.repoCard}
                  >
                    <div className={styles.repoTop}>
                      <span className={styles.repoLanguage}>
                        <span
                          className={getLanguageDotClass(repo.language)}
                          aria-hidden="true"
                        />
                        <span>{repo.language}</span>
                      </span>
                      <ArrowUpRightIcon
                        size={15}
                        className={cx(styles.repoArrow, "no-print")}
                      />
                    </div>

                    <h4 className={styles.repoName}>
                      {renderBreakablePath(repo.name)}
                    </h4>
                    <p className={styles.repoDescription}>{repo.description}</p>
                    <span className={cx(styles.printUrl, "print-only")}>
                      {renderBreakablePath(`github.com/jsontm/${repo.name}`)}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 03 · Education */}
        <section
          id="education"
          className={styles.section}
          aria-labelledby="heading-education"
        >
          <div className={styles.sectionRail}>
            <span className={styles.sectionNumber}>03</span>
            <h2 id="heading-education" className={styles.sectionTitle}>
              Education
            </h2>
            <p className={styles.sectionSubtitle}>
              Executive leadership, graduate software engineering, and
              electrical engineering foundations.
            </p>
          </div>

          <div className={styles.sectionBody}>
            <ol className={styles.educationList}>
              {RESUME.education.map((entry) => (
                <li key={entry.id} className={styles.educationRow}>
                  <div className={styles.educationMain}>
                    <h3 className={styles.educationSchool}>
                      {entry.institution}
                    </h3>
                    <p className={styles.educationDegree}>{entry.credential}</p>
                  </div>
                  <div className={styles.educationPeriod}>{entry.period}</div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 04 · Credentials */}
        <section
          id="credentials"
          className={styles.section}
          aria-labelledby="heading-credentials"
        >
          <div className={styles.sectionRail}>
            <span className={styles.sectionNumber}>04</span>
            <h2 id="heading-credentials" className={styles.sectionTitle}>
              Credentials
            </h2>
            <p className={styles.sectionSubtitle}>
              Core engineering domains, leadership focus, certifications,
              languages, and honors.
            </p>
          </div>

          <div className={styles.sectionBody}>
            <div className={styles.credentialsGrid}>
              <div className={styles.credentialCard}>
                <h3 className={styles.credentialHeading}>
                  Engineering Domains
                </h3>
                <ul className={styles.tagList}>
                  {RESUME.engineeringDomains.map((domain) => (
                    <li key={domain} className={styles.domainTag}>
                      {domain}
                    </li>
                  ))}
                </ul>
              </div>

              <div className={styles.credentialCard}>
                <h3 className={styles.credentialHeading}>Top Skills</h3>
                <ul className={styles.tagList}>
                  {RESUME.topSkills.map((skill) => (
                    <li key={skill} className={styles.skillTag}>
                      {skill}
                    </li>
                  ))}
                </ul>

                <div className={styles.credentialDivider} />

                <h3 className={styles.credentialHeading}>Honors &amp; Awards</h3>
                <ul className={styles.plainList}>
                  {RESUME.honors.map((honor) => (
                    <li key={honor.title} className={styles.honorRow}>
                      <span className={styles.honorTitle}>{honor.title}</span>
                      <span className={styles.honorIssuer}>{honor.issuer}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={styles.credentialCard}>
                <h3 className={styles.credentialHeading}>Certifications</h3>
                <ul className={styles.ruledList}>
                  {RESUME.certifications.map((cert) => (
                    <li key={cert} className={styles.ruledListItem}>
                      {cert}
                    </li>
                  ))}
                </ul>
              </div>

              <div className={styles.credentialCard}>
                <h3 className={styles.credentialHeading}>Languages</h3>
                <ul className={styles.ruledList}>
                  {RESUME.languages.map((lang) => (
                    <li key={lang.name} className={styles.languageRow}>
                      <span className={styles.languageName}>{lang.name}</span>
                      <span className={styles.languageLevel}>
                        {lang.proficiency}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 05 · Contact */}
        <section
          id="contact"
          className={cx(styles.section, "no-print")}
          aria-labelledby="heading-contact"
        >
          <div className={styles.sectionRail}>
            <span className={styles.sectionNumber}>05</span>
            <h2 id="heading-contact" className={styles.sectionTitle}>
              Contact
            </h2>
            <p className={styles.sectionSubtitle}>
              Direct messages and public engineering profiles.
            </p>
          </div>

          <div className={styles.sectionBody}>
            <div className={styles.contactCard}>
              <div className={styles.contactIntro}>
                <h3 className={styles.contactHeading}>Start a conversation</h3>
                <p className={styles.contactText}>
                  Reach out directly through the contact form for engineering
                  discussions, speaking, or professional inquiries, or connect
                  via LinkedIn and GitHub.
                </p>
              </div>

              <div className={styles.contactActions}>
                <Link
                  href="/contact"
                  id="section-contact-cta"
                  className={styles.primaryAction}
                >
                  <span>Open Contact Form</span>
                  <ArrowRightIcon size={15} />
                </Link>

                <div className={styles.contactProfileList}>
                  {RESUME.links.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.contactProfileLink}
                    >
                      <span>{link.label}</span>
                      <span className={styles.contactHandle}>
                        {link.handle}
                      </span>
                      <ArrowUpRightIcon size={14} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
};

export default Home;

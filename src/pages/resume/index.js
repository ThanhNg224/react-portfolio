import React, { Component, Suspense, lazy, useEffect } from "react";
import { Helmet, HelmetProvider } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { FaAlignLeft, FaDownload, FaExternalLinkAlt, FaFilePdf, FaGithub, FaMapMarkerAlt, FaPhoneAlt, FaRegEnvelope } from "react-icons/fa";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CV_FILE_NAME, CV_UPDATE_DATE, getCvPublicUrl } from "../../config/cv";
import { contactConfig, socialprofils } from "../../content_option";
import { isCvFresh } from "../../utils/cvFreshness";
import englishContent from "./content.en.json";
import vietnameseContent from "./content.vi.json";
import "./style.css";

const PdfViewer = lazy(() => import("./PdfViewer"));
const PAGE_URL = "https://thanhng224.github.io/react-portfolio/resume";
const PREVIEW_IMAGE = "https://thanhng224.github.io/react-portfolio/images/my_image_low_res.jpg?v=1";
const TEXT_VIEW_HASH = "#resume-text";

class PdfViewerBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function ResumeEntry({ entry }) {
  const { title, subtitle, date, location, bullets, url } = entry;
  return (
    <li className="resume-entry">
      <div className="resume-entry-heading">
        <div>
          <h3>{url ? <a href={url}>{title} <FaExternalLinkAlt aria-hidden="true" /></a> : title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {(date || location) && (
          <div className="resume-entry-meta">
            {date && <span>{date}</span>}
            {location && <span>{location}</span>}
          </div>
        )}
      </div>
      {bullets?.length > 0 && (
        <ul className="resume-bullets">
          {bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
        </ul>
      )}
    </li>
  );
}

function ReadableResume({ content, sectionsLabel, search }) {
  const { name, headline, summary, location, sections } = content;
  return (
    <>
      <div className="resume-hero">
        <h2>{name}</h2>
        <p className="resume-headline">{headline}</p>
        <p className="resume-summary">{summary}</p>
        <ul className="resume-contact">
          <li><FaMapMarkerAlt aria-hidden="true" /> {location}</li>
          <li>
            <a href={`tel:+84${contactConfig.YOUR_FONE.replace(/^0|\s/g, "")}`}>
              <FaPhoneAlt aria-hidden="true" /> {contactConfig.YOUR_FONE}
            </a>
          </li>
          <li>
            <a href={`mailto:${contactConfig.YOUR_EMAIL}`}>
              <FaRegEnvelope aria-hidden="true" /> {contactConfig.YOUR_EMAIL}
            </a>
          </li>
          <li><a href={socialprofils.github}><FaGithub aria-hidden="true" /> GitHub</a></li>
        </ul>
      </div>
      <nav className="resume-contents" aria-label={sectionsLabel}>
        <ul>
          {sections.map(({ id, title }) => (
            <li key={id}><Link to={{ search, hash: `#resume-${id}` }}>{title}</Link></li>
          ))}
        </ul>
      </nav>
      {sections.map(({ id, title, entries }) => (
        <section key={id} id={`resume-${id}`} className="resume-section" aria-labelledby={`resume-${id}-title`} tabIndex={-1}>
          <h2 id={`resume-${id}-title`}>{title}</h2>
          <ul className="resume-entries">
            {entries.map((entry) => <ResumeEntry key={entry.title} entry={entry} />)}
          </ul>
        </section>
      ))}
    </>
  );
}

export const Resume = () => {
  const { t, i18n } = useTranslation();
  const { search, hash, key: locationKey } = useLocation();
  const navigate = useNavigate();
  const content = i18n.resolvedLanguage === "vi" ? vietnameseContent : englishContent;
  const isCvUpToDate = isCvFresh(CV_UPDATE_DATE);
  const cvUrl = getCvPublicUrl();
  const linkedSection = content.sections.find(({ id }) => hash === `#resume-${id}`)?.id;
  const showText = hash === TEXT_VIEW_HASH || Boolean(linkedSection);

  useEffect(() => {
    if (!isCvUpToDate || !linkedSection) return;
    const frame = window.requestAnimationFrame(() => {
      const section = document.getElementById(`resume-${linkedSection}`);
      section?.focus({ preventScroll: true });
      section?.scrollIntoView();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isCvUpToDate, linkedSection, locationKey]);

  const openPdfLink = (
    <a className="resume-pdf-external-link" href={cvUrl} target="_blank" rel="noopener noreferrer">
      {t("resume.openInNewTab")} <FaExternalLinkAlt aria-hidden="true" />
    </a>
  );

  const title = `${t("resume.title")} | ${t("meta.title")}`;
  const description = t("resume.description");

  return (
    <HelmetProvider>
      <div className="resume-page">
        <Helmet>
          <meta charSet="utf-8" />
          <title>{title}</title>
          <meta name="description" content={description} />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={description} />
          <meta property="og:type" content="website" />
          <meta property="og:url" content={PAGE_URL} />
          <meta property="og:image" content={PREVIEW_IMAGE} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={title} />
          <meta name="twitter:description" content={description} />
          <meta name="twitter:image" content={PREVIEW_IMAGE} />
        </Helmet>

        {isCvUpToDate ? (
          <>
            <header className="resume-header">
              <h1>{t("resume.title")}</h1>
              <div className="resume-actions">
                <button
                  type="button"
                  className="resume-action"
                  aria-controls="resume-content"
                  onClick={() => navigate({ search, hash: showText ? "" : TEXT_VIEW_HASH }, { replace: true })}
                >
                  {showText ? <FaFilePdf aria-hidden="true" /> : <FaAlignLeft aria-hidden="true" />}
                  {t(showText ? "resume.viewPdf" : "resume.readText")}
                </button>
                <a className="resume-action resume-action-primary" href={cvUrl} download={CV_FILE_NAME}>
                  <FaDownload aria-hidden="true" /> {t("resume.downloadCV")}
                </a>
              </div>
            </header>

            <div id="resume-content">
              {showText ? (
                <ReadableResume content={content} sectionsLabel={t("resume.contents")} search={search} />
              ) : (
                <section className="resume-pdf" aria-label={t("resume.pdfTitle")}>
                  <PdfViewerBoundary fallback={
                    <div className="resume-pdf-message" role="status">
                      <p>{t("resume.pdfError")}</p>
                      {openPdfLink}
                    </div>
                  }>
                    <Suspense fallback={<p className="resume-pdf-message" role="status">{t("resume.pdfLoading")}</p>}>
                      <PdfViewer url={cvUrl} openPdfLink={openPdfLink} />
                    </Suspense>
                  </PdfViewerBoundary>
                </section>
              )}
            </div>
          </>
        ) : (
          <header className="resume-hero resume-stale">
            <h1>{t("resume.outdatedPreviewTitle")}</h1>
            <p className="resume-summary">{t("resume.outdatedPreviewDescription")}</p>
            <Link className="resume-action resume-action-primary" to="/contact">{t("resume.contactForLatestCv")}</Link>
          </header>
        )}

        <p className="resume-updated">{t("resume.lastUpdated")} · {CV_UPDATE_DATE}</p>
      </div>
    </HelmetProvider>
  );
};

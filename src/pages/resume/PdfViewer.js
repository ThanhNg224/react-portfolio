import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Document, Page, pdfjs } from "react-pdf";
import { FaChevronLeft, FaChevronRight, FaMinus, FaPlus } from "react-icons/fa";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const MAX_PAGE_WIDTH = 760;
const ZOOM_STEP = 25;
const FIT_ZOOM = 100;
const MAX_ZOOM = 200;

export default function PdfViewer({ url }) {
  const { t, i18n } = useTranslation();
  const viewport = useRef(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [pageCount, setPageCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoom, setZoom] = useState(FIT_ZOOM);

  useEffect(() => {
    const element = viewport.current;
    const measure = () => setAvailableWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const goToPage = (step) => {
    setPageNumber((page) => page + step);
    viewport.current.scrollTop = 0;
    viewport.current.scrollLeft = 0;
  };

  const pageWidth = Math.floor(Math.min(availableWidth, MAX_PAGE_WIDTH) * zoom / 100);
  const loading = <p className="resume-pdf-message" role="status" lang={i18n.resolvedLanguage}>{t("resume.pdfLoading")}</p>;
  const error = <p className="resume-pdf-message" role="status" lang={i18n.resolvedLanguage}>{t("resume.pdfError")}</p>;

  return (
    <>
      {pageCount > 0 && (
        <div className="resume-pdf-controls">
          <div className="resume-pdf-control-group" role="group" aria-label={t("resume.pdfPages")}>
            <button
              type="button"
              aria-label={t("resume.previousPage")}
              disabled={pageNumber === 1}
              onClick={() => goToPage(-1)}
            >
              <FaChevronLeft aria-hidden="true" />
            </button>
            <span className="resume-pdf-page-count" role="status">
              {t("resume.pageCount", { current: pageNumber, total: pageCount })}
            </span>
            <button
              type="button"
              aria-label={t("resume.nextPage")}
              disabled={pageNumber === pageCount}
              onClick={() => goToPage(1)}
            >
              <FaChevronRight aria-hidden="true" />
            </button>
          </div>
          <div className="resume-pdf-control-group" role="group" aria-label={t("resume.pdfZoom")}>
            <button
              type="button"
              aria-label={t("resume.zoomOut")}
              disabled={zoom === FIT_ZOOM}
              onClick={() => setZoom((value) => value - ZOOM_STEP)}
            >
              <FaMinus aria-hidden="true" />
            </button>
            <button
              type="button"
              className="resume-pdf-fit"
              aria-label={t("resume.fitToWidth")}
              disabled={zoom === FIT_ZOOM}
              onClick={() => setZoom(FIT_ZOOM)}
            >
              {zoom === FIT_ZOOM ? t("resume.fitToWidth") : `${zoom}%`}
            </button>
            <button
              type="button"
              aria-label={t("resume.zoomIn")}
              disabled={zoom === MAX_ZOOM}
              onClick={() => setZoom((value) => value + ZOOM_STEP)}
            >
              <FaPlus aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
      <div
        ref={viewport}
        className="resume-pdf-viewport"
        role="region"
        aria-label={t("resume.pdfDocument")}
        tabIndex={0}
      >
        <Document
          file={url}
          loading={loading}
          error={error}
          externalLinkTarget="_blank"
          onLoadSuccess={({ numPages }) => setPageCount(numPages)}
        >
          {pageWidth > 0 && (
            <div lang="en">
              <Page
                className="resume-pdf-paper"
                pageNumber={pageNumber}
                width={pageWidth}
                devicePixelRatio={Math.min(window.devicePixelRatio || 1, 2)}
                loading={loading}
                error={error}
              />
            </div>
          )}
        </Document>
      </div>
    </>
  );
}

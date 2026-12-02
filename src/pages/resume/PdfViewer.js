import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Document, Page, pdfjs } from "react-pdf";
import { FaMinus, FaPlus } from "react-icons/fa";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const MAX_PAGE_WIDTH = 816;
const ZOOM_STEP = 25;
const FIT_ZOOM = 100;
const MAX_ZOOM = 200;

export default function PdfViewer({ url, openPdfLink }) {
  const { t, i18n } = useTranslation();
  const viewport = useRef(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [pageCount, setPageCount] = useState(0);
  const [firstPageSettled, setFirstPageSettled] = useState(false);
  const [zoom, setZoom] = useState(FIT_ZOOM);

  useEffect(() => {
    const element = viewport.current;
    const measure = () => setAvailableWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const pageWidth = Math.floor(Math.min(availableWidth, MAX_PAGE_WIDTH) * zoom / 100);
  const renderablePages = firstPageSettled ? pageCount : Math.min(pageCount, 1);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2 * FIT_ZOOM / zoom);
  const settleFirstPage = () => setFirstPageSettled(true);
  const loading = <p className="resume-pdf-message" role="status" lang={i18n.resolvedLanguage}>{t("resume.pdfLoading")}</p>;
  const error = <p className="resume-pdf-message" role="status" lang={i18n.resolvedLanguage}>{t("resume.pdfError")}</p>;

  return (
    <>
      <div className="resume-pdf-controls">
        {pageCount > 0 && (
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
        )}
        {openPdfLink}
      </div>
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
          {pageWidth > 0 && renderablePages > 0 && (
            <div className="resume-pdf-pages" lang="en">
              {Array.from({ length: renderablePages }, (_, index) => (
                <Page
                  key={index + 1}
                  className="resume-pdf-paper"
                  pageNumber={index + 1}
                  width={pageWidth}
                  devicePixelRatio={pixelRatio}
                  loading={loading}
                  error={error}
                  onRenderSuccess={index === 0 ? settleFirstPage : undefined}
                  onRenderError={index === 0 ? settleFirstPage : undefined}
                  onLoadError={index === 0 ? settleFirstPage : undefined}
                />
              ))}
            </div>
          )}
        </Document>
      </div>
    </>
  );
}

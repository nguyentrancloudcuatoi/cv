import { Sun, Moon, Printer, FileText, Images, Download } from "lucide-react";
import { profile, allCertificatesList } from "../data/cvData";

export default function AppHeader({
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  activeTab,
  onSelectTab
}) {
  const isVi = lang === "vi";
  const langSuffix = isVi ? "VI" : "EN";
  const docxHref = `/cv/Tran-Dai-Nguyen-CV-${langSuffix}.docx`;
  const pdfHref = `/cv/Tran-Dai-Nguyen-CV-${langSuffix}.pdf`;

  return (
    <header className="app-header no-print">
      <div className="app-header-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => onSelectTab("cv")}
        >
          <span className="brand-mark mono">{profile.monogram}</span>
          <span className="brand-text">
            <strong>{profile.name}</strong>
            <small className="mono">CV · IT / DevOps</small>
          </span>
        </button>

        <nav className="desktop-tabs" aria-label="CV Views">
          <button
            type="button"
            className={`tab-pill ${activeTab === "cv" ? "active" : ""}`}
            onClick={() => onSelectTab("cv")}
          >
            <FileText size={14} />
            <span>{isVi ? "Trang CV" : "Resume / CV"}</span>
          </button>
          <button
            type="button"
            className={`tab-pill ${activeTab === "gallery" ? "active" : ""}`}
            onClick={() => onSelectTab("gallery")}
          >
            <Images size={14} />
            <span>
              {isVi
                ? `Minh chứng (${allCertificatesList.length})`
                : `Certificates (${allCertificatesList.length})`}
            </span>
          </button>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-action"
            onClick={onToggleLang}
            title="Switch language (VI / EN)"
          >
            <span className="mono">{isVi ? "EN" : "VI"}</span>
          </button>
          <button
            type="button"
            className="icon-action"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <a
            href={docxHref}
            download
            className="docx-action"
            title={isVi ? "Tải bản Word (.docx)" : "Download Word (.docx)"}
          >
            <Download size={14} />
            <span>DOCX</span>
          </a>
          <a
            href={pdfHref}
            download
            className="pdf-action"
            title={isVi ? "Tải bản PDF (.pdf)" : "Download PDF (.pdf)"}
          >
            <Download size={14} />
            <span>PDF</span>
          </a>
          <button
            type="button"
            className="icon-action"
            onClick={() => window.print()}
            aria-label={isVi ? "In trang web" : "Print web page"}
            title={isVi ? "In trực tiếp từ trình duyệt" : "Print from browser"}
          >
            <Printer size={15} />
          </button>
        </div>
      </div>
    </header>
  );
}

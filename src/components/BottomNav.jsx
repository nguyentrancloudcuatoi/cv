import { FileText, Images, Download } from "lucide-react";

export default function BottomNav({ lang, activeTab, onSelectTab }) {
  const isVi = lang === "vi";
  const langSuffix = isVi ? "VI" : "EN";

  return (
    <nav className="bottom-nav no-print" aria-label="Mobile Navigation">
      <button
        type="button"
        className={`bottom-tab ${activeTab === "cv" ? "active" : ""}`}
        onClick={() => onSelectTab("cv")}
      >
        <FileText size={18} />
        <span>{isVi ? "Trang CV" : "CV"}</span>
      </button>
      <button
        type="button"
        className={`bottom-tab ${activeTab === "gallery" ? "active" : ""}`}
        onClick={() => onSelectTab("gallery")}
      >
        <Images size={18} />
        <span>{isVi ? "Minh chứng" : "Proofs"}</span>
      </button>
      <a
        href={`/cv/Tran-Dai-Nguyen-CV-${langSuffix}.docx`}
        download
        className="bottom-tab"
      >
        <Download size={18} />
        <span>DOCX</span>
      </a>
      <a
        href={`/cv/Tran-Dai-Nguyen-CV-${langSuffix}.pdf`}
        download
        className="bottom-tab"
      >
        <Download size={18} />
        <span>PDF</span>
      </a>
    </nav>
  );
}

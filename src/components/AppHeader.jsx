import { Sun, Moon, Printer } from "lucide-react";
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
  const tabs = [
    { id: "overview", vi: "Hồ sơ CV", en: "CV Overview" },
    { id: "experience", vi: "Kinh nghiệm", en: "Experience" },
    { id: "projects", vi: "Dự án", en: "Projects" },
    { id: "awards", vi: "Thành tích", en: "Awards" },
    {
      id: "gallery",
      vi: `Minh chứng (${allCertificatesList.length})`,
      en: `Proofs (${allCertificatesList.length})`
    }
  ];

  return (
    <header className="app-header no-print">
      <div className="app-header-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => onSelectTab("overview")}
        >
          <span className="brand-mark">{profile.monogram}</span>
          <span className="brand-text">
            <strong>{profile.name}</strong>
            <small className="mono">CV · Portfolio</small>
          </span>
        </button>

        <nav className="desktop-tabs" aria-label="App views">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tab-pill ${activeTab === t.id ? "active" : ""}`}
              onClick={() => onSelectTab(t.id)}
            >
              {isVi ? t.vi : t.en}
            </button>
          ))}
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
            aria-label="Toggle dark mode"
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            type="button"
            className="pdf-action"
            onClick={() => window.print()}
          >
            <Printer size={15} />
            <span>{isVi ? "Xuất PDF" : "Export PDF"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

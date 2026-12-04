import { useCallback, useEffect, useState } from "react";
import AppHeader from "./components/AppHeader";
import BottomNav from "./components/BottomNav";
import ProfileRail from "./components/ProfileRail";
import OverviewSummary from "./components/OverviewSummary";
import ExperienceSection from "./components/ExperienceSection";
import ProjectsSection from "./components/ProjectsSection";
import AwardsSection from "./components/AwardsSection";
import SkillsSection from "./components/SkillsSection";
import GallerySection from "./components/GallerySection";
import LightboxModal from "./components/LightboxModal";
import { profile } from "./data/cvData";

export default function App() {
  const [lang, setLang] = useState("vi");
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("cv-theme");
    return saved === "dark" || saved === "light" ? saved : "light";
  });
  const [activeTab, setActiveTab] = useState("overview");
  const [lightboxState, setLightboxState] = useState({ items: [], idx: null });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("cv-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
  }, [lang]);

  const openLightbox = useCallback((items, idx) => {
    setLightboxState({ items, idx });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxState({ items: [], idx: null });
  }, []);

  const stepLightbox = useCallback((delta) => {
    setLightboxState((prev) => {
      if (!prev.items.length || prev.idx === null) return prev;
      return {
        ...prev,
        idx: (prev.idx + delta + prev.items.length) % prev.items.length
      };
    });
  }, []);

  const selectTab = useCallback((tabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="app-root">
      <AppHeader
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === "vi" ? "en" : "vi"))}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        activeTab={activeTab}
        onSelectTab={selectTab}
      />

      <main className="workspace-shell">
        <ProfileRail lang={lang} />

        <div className="workspace-main">
          {activeTab === "overview" && (
            <>
              <OverviewSummary
                lang={lang}
                onJumpToGallery={() => selectTab("gallery")}
                onJumpToProjects={() => selectTab("projects")}
              />
              <ExperienceSection lang={lang} onOpenLightbox={openLightbox} />
              <ProjectsSection lang={lang} />
              <AwardsSection lang={lang} onOpenLightbox={openLightbox} />
              <SkillsSection lang={lang} onOpenLightbox={openLightbox} />
            </>
          )}

          {activeTab === "experience" && (
            <ExperienceSection lang={lang} onOpenLightbox={openLightbox} />
          )}

          {activeTab === "projects" && <ProjectsSection lang={lang} />}

          {activeTab === "awards" && (
            <AwardsSection lang={lang} onOpenLightbox={openLightbox} />
          )}

          {activeTab === "gallery" && (
            <GallerySection lang={lang} onOpenLightbox={openLightbox} />
          )}

          {/* Print-only full CV fallback when printing from a focused tab */}
          {activeTab !== "overview" && (
            <div className="print-only">
              <OverviewSummary lang={lang} onJumpToGallery={() => {}} />
              <ExperienceSection lang={lang} onOpenLightbox={() => {}} />
              <ProjectsSection lang={lang} />
              <AwardsSection lang={lang} onOpenLightbox={() => {}} />
              <SkillsSection lang={lang} onOpenLightbox={() => {}} />
            </div>
          )}
        </div>
      </main>

      <footer className="app-footer no-print">
        <p>
          © 2026 {profile.name} · MSSV {profile.studentId} · NV {profile.staffId} ·{" "}
          {lang === "vi" ? "Đại học Lạc Hồng" : "Lac Hong University"}
        </p>
      </footer>

      <BottomNav lang={lang} activeTab={activeTab} onSelectTab={selectTab} />

      <LightboxModal
        items={lightboxState.items}
        activeIdx={lightboxState.idx}
        lang={lang}
        onClose={closeLightbox}
        onStep={stepLightbox}
      />
    </div>
  );
}

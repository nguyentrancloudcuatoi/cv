import { LayoutGrid, Briefcase, FolderGit2, Trophy, Images } from "lucide-react";

export default function BottomNav({ lang, activeTab, onSelectTab }) {
  const isVi = lang === "vi";
  const items = [
    { id: "overview", icon: LayoutGrid, vi: "CV", en: "CV" },
    { id: "experience", icon: Briefcase, vi: "Kinh nghiệm", en: "Exp" },
    { id: "projects", icon: FolderGit2, vi: "Dự án", en: "Projects" },
    { id: "awards", icon: Trophy, vi: "Thành tích", en: "Awards" },
    { id: "gallery", icon: Images, vi: "Minh chứng", en: "Proofs" }
  ];

  return (
    <nav className="bottom-nav no-print" aria-label="Mobile App Navigation">
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`bottom-tab ${active ? "active" : ""}`}
            onClick={() => {
              onSelectTab(item.id);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <Icon size={19} strokeWidth={active ? 2.4 : 1.85} />
            <span>{isVi ? item.vi : item.en}</span>
          </button>
        );
      })}
    </nav>
  );
}

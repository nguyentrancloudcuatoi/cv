import { FolderGit2, ExternalLink, Lock } from "lucide-react";
import { profile, projects } from "../data/cvData";

export default function ProjectsSection({ lang }) {
  const isVi = lang === "vi";

  return (
    <section className="panel">
      <div className="panel-head">
        <div className="panel-title-wrap">
          <span className="panel-icon">
            <FolderGit2 size={17} />
          </span>
          <div>
            <h2>{isVi ? "Dự án tiêu biểu (GitHub)" : "Featured Projects (GitHub)"}</h2>
            <p className="panel-sub">
              {isVi
                ? "Các sản phẩm nổi bật (Public & Private)"
                : "Selected Public & Private builds"}
            </p>
          </div>
        </div>
        <a
          className="panel-link mono"
          href={profile.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          @nguyentrancloudcuatoi ↗
        </a>
      </div>

      <div className="proj-grid">
        {projects.map((p) => (
          <article key={p.title} className="proj-card">
            <div className="proj-top">
              <span className={`proj-cat mono ${p.isPrivate ? "is-private" : ""}`}>
                {isVi ? p.categoryVi : p.categoryEn}
              </span>
              {p.url ? (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="proj-ext"
                >
                  GitHub <ExternalLink size={12} />
                </a>
              ) : (
                <span className="proj-private-badge mono">
                  <Lock size={11} />
                  Private
                </span>
              )}
            </div>
            <h3>{p.title}</h3>
            <p>{isVi ? p.descVi : p.descEn}</p>
            <div className="tag-list">
              {p.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </article>
        ))}
      </div>

      <p className="proj-footnote">
        {isVi
          ? "+45 repository Private & Public khác trên GitHub (thanhdoan, PCCC, vatlytrilieu2, momo, TheCardApp, Eduresearch, LandingpageMOU, Quanlychitieu…)."
          : "+45 more Private & Public repositories on GitHub (thanhdoan, PCCC, vatlytrilieu2, momo, TheCardApp, Eduresearch, LandingpageMOU, Quanlychitieu…)."}
      </p>
    </section>
  );
}

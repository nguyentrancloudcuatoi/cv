import { FolderGit2, ExternalLink, Lock } from "lucide-react";
import { profile, projects } from "../data/cvData";

export default function ProjectsSection({ lang }) {
  const isVi = lang === "vi";

  return (
    <section className="cv-section">
      <div className="cv-sec-head with-link">
        <div className="cv-sec-title-group">
          <span className="cv-sec-icon">
            <FolderGit2 size={16} />
          </span>
          <h2>{isVi ? "DỰ ÁN TIÊU BIỂU" : "FEATURED PROJECTS"}</h2>
        </div>
        <a
          className="cv-sec-link mono no-print"
          href={profile.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          github.com/nguyentrancloudcuatoi ↗
        </a>
      </div>

      <div className="cv-proj-grid">
        {projects.map((p) => (
          <article key={p.id || p.title} className="cv-proj-card">
            <div className="cv-proj-top">
              <span className={`cv-proj-cat mono ${p.isPrivate ? "is-private" : ""}`}>
                {isVi ? p.categoryVi : p.categoryEn}
              </span>
              {p.url ? (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cv-proj-ext mono no-print"
                >
                  GitHub <ExternalLink size={11} />
                </a>
              ) : (
                <span className="cv-proj-lock mono">
                  <Lock size={10} />
                  Private
                </span>
              )}
            </div>

            <h3>{p.title}</h3>
            <p>{isVi ? p.descVi : p.descEn}</p>
            <div className="cv-proj-tags">
              {p.tags.map((t) => (
                <span key={t} className="mono">
                  {t}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>

      <p className="cv-proj-note">
        {isVi
          ? "+45 repository Private & Public khác trên GitHub (thanhdoan, PCCC, vatlytrilieu2, momo, TheCardApp, Eduresearch, LandingpageMOU, Quanlychitieu…)."
          : "+45 more Private & Public repositories on GitHub (thanhdoan, PCCC, vatlytrilieu2, momo, TheCardApp, Eduresearch, LandingpageMOU, Quanlychitieu…)."}
      </p>
    </section>
  );
}

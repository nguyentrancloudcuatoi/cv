import { Briefcase } from "lucide-react";
import { experiences } from "../data/cvData";
import ProofStrip from "./ProofStrip";

export default function ExperienceSection({ lang, onOpenLightbox }) {
  const isVi = lang === "vi";

  return (
    <section className="panel">
      <div className="panel-head">
        <div className="panel-title-wrap">
          <span className="panel-icon">
            <Briefcase size={17} />
          </span>
          <div>
            <h2>{isVi ? "Kinh nghiệm & Hoạt động" : "Experience & Activities"}</h2>
            <p className="panel-sub">
              {isVi
                ? "Công tác chính thức, thực tập, giảng dạy và điều phối sự kiện kèm ảnh minh chứng"
                : "Official appointment, R&D internship, teaching & events with attached proof"}
            </p>
          </div>
        </div>
        <span className="panel-tag mono">EXPERIENCE</span>
      </div>

      <div className="timeline">
        {experiences.map((exp) => (
          <article key={exp.id} className="tl-item">
            <div className={`tl-dot ${exp.active ? "is-active" : ""}`} />
            <div className="tl-card">
              <div className="tl-top">
                <div>
                  <div className="tl-role-row">
                    <h3>{isVi ? exp.roleVi : exp.roleEn}</h3>
                    <span className={`role-badge ${exp.active ? "is-active" : ""}`}>
                      {isVi ? exp.badgeVi : exp.badgeEn}
                    </span>
                  </div>
                  <p className="tl-org">{isVi ? exp.orgVi : exp.orgEn}</p>
                </div>
                <span className="tl-period mono">
                  {isVi ? exp.periodVi : exp.periodEn}
                </span>
              </div>

              <ul className="tl-bullets">
                {(isVi ? exp.bulletsVi : exp.bulletsEn).map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>

              <ProofStrip
                proofIds={exp.proofIds}
                lang={lang}
                onOpenLightbox={onOpenLightbox}
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

import { Briefcase } from "lucide-react";
import { experiences } from "../data/cvData";
import ProofStrip from "./ProofStrip";

export default function ExperienceSection({ lang, onOpenLightbox }) {
  const isVi = lang === "vi";

  return (
    <section className="cv-section">
      <div className="cv-sec-head">
        <span className="cv-sec-icon">
          <Briefcase size={16} />
        </span>
        <h2>{isVi ? "KINH NGHIỆM & HOẠT ĐỘNG" : "EXPERIENCE & ACTIVITIES"}</h2>
      </div>

      <div className="cv-timeline">
        {experiences.map((exp) => (
          <article key={exp.id} className="cv-exp-item">
            <div className="cv-exp-dot" aria-hidden="true" />
            <div className="cv-exp-head">
              <div>
                <div className="cv-exp-title-row">
                  <h3>{isVi ? exp.roleVi : exp.roleEn}</h3>
                  <span className={`cv-badge ${exp.active ? "is-active" : ""}`}>
                    {isVi ? exp.badgeVi : exp.badgeEn}
                  </span>
                </div>
                <p className="cv-exp-org">{isVi ? exp.orgVi : exp.orgEn}</p>
              </div>
              <span className="cv-period mono">
                {isVi ? exp.periodVi : exp.periodEn}
              </span>
            </div>

            <ul className="cv-bullets">
              {(isVi ? exp.bulletsVi : exp.bulletsEn).map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>

            <ProofStrip
              proofIds={exp.proofIds}
              lang={lang}
              onOpenLightbox={onOpenLightbox}
            />
          </article>
        ))}
      </div>
    </section>
  );
}

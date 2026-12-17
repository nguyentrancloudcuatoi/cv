import { Trophy } from "lucide-react";
import { awards } from "../data/cvData";
import ProofStrip from "./ProofStrip";

export default function AwardsSection({ lang, onOpenLightbox }) {
  const isVi = lang === "vi";

  return (
    <section className="cv-section">
      <div className="cv-sec-head">
        <span className="cv-sec-icon">
          <Trophy size={16} />
        </span>
        <h2>{isVi ? "GIẢI THƯỞNG & THÀNH TÍCH" : "HONORS & AWARDS"}</h2>
      </div>

      <div className="cv-awards-list">
        {awards.map((a) => (
          <article key={a.id} className="cv-award-item">
            <div className="cv-award-top">
              <span className="cv-award-medal" aria-hidden="true">
                {a.medal}
              </span>
              <div className="cv-award-info">
                <h3>{isVi ? a.titleVi : a.titleEn}</h3>
                <p>{isVi ? a.subVi : a.subEn}</p>
              </div>
              <span className="cv-award-year mono">{a.year}</span>
            </div>

            <ProofStrip
              proofIds={a.proofIds}
              lang={lang}
              onOpenLightbox={onOpenLightbox}
            />
          </article>
        ))}
      </div>
    </section>
  );
}

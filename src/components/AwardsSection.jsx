import { Trophy } from "lucide-react";
import { awards } from "../data/cvData";
import ProofStrip from "./ProofStrip";

export default function AwardsSection({ lang, onOpenLightbox }) {
  const isVi = lang === "vi";

  return (
    <section className="panel">
      <div className="panel-head">
        <div className="panel-title-wrap">
          <span className="panel-icon">
            <Trophy size={17} />
          </span>
          <div>
            <h2>{isVi ? "Giải thưởng & Thành tích" : "Honors & Awards"}</h2>
            <p className="panel-sub">
              {isVi
                ? "Thành tích thi đấu công nghệ, học tập và chương trình quốc tế kèm bằng khen"
                : "Tech competitions, academic honors & international programs with proofs"}
            </p>
          </div>
        </div>
        <span className="panel-tag mono">HONORS</span>
      </div>

      <div className="awards-stack">
        {awards.map((a) => (
          <article key={a.id} className={`award-card tier-${a.tier}`}>
            <div className="award-top">
              <span className="award-medal">{a.medal}</span>
              <div className="award-text">
                <h3>{isVi ? a.titleVi : a.titleEn}</h3>
                <p>{isVi ? a.subVi : a.subEn}</p>
              </div>
              <span className="award-year mono">{a.year}</span>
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

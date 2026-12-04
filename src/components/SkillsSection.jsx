import { Code2 } from "lucide-react";
import { skillGroups } from "../data/cvData";
import ProofStrip from "./ProofStrip";

export default function SkillsSection({ lang, onOpenLightbox }) {
  const isVi = lang === "vi";

  return (
    <section className="panel">
      <div className="panel-head">
        <div className="panel-title-wrap">
          <span className="panel-icon">
            <Code2 size={17} />
          </span>
          <div>
            <h2>
              {isVi
                ? "Kỹ năng, Ngoại ngữ & Chứng chỉ"
                : "Skills, Languages & Certifications"}
            </h2>
            <p className="panel-sub">
              {isVi
                ? "Công nghệ, tin học văn phòng MOS, tiếng Nhật và đào tạo chuyên môn"
                : "Tech stack, MOS, Japanese & professional training with proofs"}
            </p>
          </div>
        </div>
        <span className="panel-tag mono">SKILLS</span>
      </div>

      <div className="skills-stack">
        {skillGroups.map((g) => (
          <div key={g.id} className="skill-block">
            <h3>{isVi ? g.titleVi : g.titleEn}</h3>
            <div className="tag-list">
              {g.items.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <ProofStrip
              proofIds={g.proofIds}
              lang={lang}
              onOpenLightbox={onOpenLightbox}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

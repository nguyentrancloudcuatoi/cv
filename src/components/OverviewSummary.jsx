import { Target } from "lucide-react";
import { profile } from "../data/cvData";

export default function OverviewSummary({ lang }) {
  const isVi = lang === "vi";

  return (
    <section className="cv-section">
      <div className="cv-sec-head">
        <span className="cv-sec-icon">
          <Target size={16} />
        </span>
        <h2>{isVi ? "MỤC TIÊU NGHỀ NGHIỆP" : "CAREER OBJECTIVE"}</h2>
      </div>
      <p className="cv-objective">
        {isVi ? profile.objectiveVi : profile.objectiveEn}
      </p>
    </section>
  );
}

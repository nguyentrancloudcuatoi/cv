import { GraduationCap, CheckCircle2, FolderGit2, Award } from "lucide-react";
import { profile, allCertificatesList } from "../data/cvData";

export default function OverviewSummary({ lang, onJumpToGallery, onJumpToProjects }) {
  const isVi = lang === "vi";

  return (
    <section className="panel summary-panel">
      <p className="summary-text">
        {isVi ? profile.summaryVi : profile.summaryEn}
      </p>

      <div className="kpi-grid">
        <div className="kpi-card featured">
          <div className="kpi-top">
            <GraduationCap size={17} />
            <span className="mono">GPA</span>
          </div>
          <strong className="kpi-val">{profile.gpa}</strong>
          <span className="kpi-lbl">
            {isVi ? "Điểm trung bình / 10" : "Current GPA / 10"}
          </span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <CheckCircle2 size={17} />
            <span className="mono">{profile.staffId}</span>
          </div>
          <strong className="kpi-val">
            CTV <small>{isVi ? "Khoa CNTT" : "IT"}</small>
          </strong>
          <span className="kpi-lbl">
            {isVi ? "Từ 01/01/2026 · Lab T&A" : "Since Jan 2026 · Lab T&A"}
          </span>
        </div>

        <button
          type="button"
          className="kpi-card kpi-clickable"
          onClick={onJumpToProjects}
        >
          <div className="kpi-top">
            <FolderGit2 size={17} />
            <span className="mono">GITHUB</span>
          </div>
          <strong className="kpi-val">50+</strong>
          <span className="kpi-lbl">
            {isVi ? "Repos (Public & Private) ↗" : "Public & Private Repos ↗"}
          </span>
        </button>

        <button
          type="button"
          className="kpi-card kpi-clickable"
          onClick={onJumpToGallery}
        >
          <div className="kpi-top">
            <Award size={17} />
            <span className="mono">PROOFS</span>
          </div>
          <strong className="kpi-val">{allCertificatesList.length}</strong>
          <span className="kpi-lbl">
            {isVi ? "Ảnh chứng nhận ↗" : "Certificates ↗"}
          </span>
        </button>
      </div>
    </section>
  );
}

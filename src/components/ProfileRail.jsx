import { useState } from "react";
import {
  Mail,
  Phone,
  Github,
  Linkedin,
  Facebook,
  MapPin,
  Copy,
  Check,
  Cake,
  IdCard,
  Award
} from "lucide-react";
import { profile, skillGroups, certificates } from "../data/cvData";

export default function ProfileRail({ lang, onOpenLightbox }) {
  const isVi = lang === "vi";
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopy = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const openGroupProofs = (proofIds) => {
    const items = (proofIds || []).map((id) => certificates[id]).filter(Boolean);
    if (items.length > 0 && onOpenLightbox) {
      onOpenLightbox(items, 0);
    }
  };

  return (
    <aside className="cv-sidebar">
      {/* Avatar & Name */}
      <div className="sidebar-profile">
        <div className="sidebar-avatar-wrap">
          <img
            src={profile.avatar}
            alt={profile.name}
            className="sidebar-avatar"
            decoding="async"
            fetchPriority="high"
          />
        </div>
        <h1 className="sidebar-name">{profile.name}</h1>
        <p className="sidebar-role">
          {isVi ? profile.roleTitleVi : profile.roleTitleEn}
        </p>
        <p className="sidebar-subrole">
          {isVi ? profile.subRoleVi : profile.subRoleEn}
        </p>
      </div>

      {/* Thông tin cá nhân */}
      <section className="sidebar-section">
        <h2 className="sidebar-heading">
          {isVi ? "THÔNG TIN CÁ NHÂN" : "PERSONAL INFO"}
        </h2>
        <div className="sidebar-list">
          <div className="sidebar-item">
            <Mail size={14} />
            <a href={`mailto:${profile.email}`} className="sidebar-link">
              {profile.email}
            </a>
            <button
              type="button"
              className="sidebar-copy no-print"
              onClick={() => handleCopy("email", profile.email)}
              aria-label="Copy email"
              title={isVi ? "Sao chép email" : "Copy email"}
            >
              {copiedKey === "email" ? <Check size={12} /> : <Copy size={12} />}
            </button>
          </div>

          <div className="sidebar-item">
            <Phone size={14} />
            <a href={`tel:${profile.phone}`} className="sidebar-link">
              {profile.phoneDisplay} (Zalo)
            </a>
            <button
              type="button"
              className="sidebar-copy no-print"
              onClick={() => handleCopy("phone", profile.phone)}
              aria-label="Copy phone"
              title={isVi ? "Sao chép SĐT" : "Copy phone"}
            >
              {copiedKey === "phone" ? <Check size={12} /> : <Copy size={12} />}
            </button>
          </div>

          <div className="sidebar-item">
            <Github size={14} />
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sidebar-link"
            >
              {profile.githubHandle}
            </a>
          </div>

          <div className="sidebar-item">
            <Linkedin size={14} />
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sidebar-link"
            >
              {profile.linkedinHandle}
            </a>
          </div>

          <div className="sidebar-item">
            <Facebook size={14} />
            <a
              href={profile.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sidebar-link"
            >
              {profile.facebookHandle}
            </a>
          </div>

          <div className="sidebar-item">
            <Cake size={14} />
            <span>{isVi ? `Ngày sinh: ${profile.dob}` : `DOB: ${profile.dob}`}</span>
          </div>

          <div className="sidebar-item">
            <IdCard size={14} />
            <span className="mono">
              MSSV: {profile.studentId} · {profile.className}
            </span>
          </div>

          <div className="sidebar-item">
            <MapPin size={14} />
            <span>{isVi ? profile.addressVi : profile.addressEn}</span>
          </div>
        </div>
      </section>

      {/* Học vấn */}
      <section className="sidebar-section">
        <h2 className="sidebar-heading">
          {isVi ? "HỌC VẤN" : "EDUCATION"}
        </h2>
        <div className="sidebar-edu">
          <strong>{isVi ? profile.universityVi : profile.universityEn}</strong>
          <p className="sidebar-edu-partner">
            {isVi ? profile.partnerVi : profile.partnerEn}
          </p>
          <p className="sidebar-edu-meta">
            {isVi ? profile.majorVi : profile.majorEn}
          </p>
          <div className="sidebar-gpa">
            <span>{isVi ? "GPA hiện tại" : "Current GPA"}</span>
            <strong className="mono">{profile.gpa} / 10</strong>
          </div>
        </div>
      </section>

      {/* Kỹ năng & Chứng chỉ */}
      <section className="sidebar-section">
        <h2 className="sidebar-heading">
          {isVi ? "KỸ NĂNG & CHỨNG CHỈ" : "SKILLS & CERTS"}
        </h2>
        <div className="sidebar-skills">
          {skillGroups.map((g) => (
            <div key={g.id} className="sidebar-skill-group">
              <div className="sidebar-skill-head">
                <h3>{isVi ? g.titleVi : g.titleEn}</h3>
                {g.proofIds && g.proofIds.length > 0 && (
                  <button
                    type="button"
                    className="sidebar-proof-btn no-print"
                    onClick={() => openGroupProofs(g.proofIds)}
                    title={isVi ? "Xem ảnh chứng chỉ" : "View certificates"}
                  >
                    <Award size={12} />
                    <span>{g.proofIds.length}</span>
                  </button>
                )}
              </div>
              <div className="sidebar-tags">
                {(isVi ? g.itemsVi : g.itemsEn).map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sở thích */}
      <section className="sidebar-section">
        <h2 className="sidebar-heading">
          {isVi ? "SỞ THÍCH" : "INTERESTS"}
        </h2>
        <div className="sidebar-interests">
          <span>Web &amp; App Dev</span>
          <span>⚽ {isVi ? "Đá bóng" : "Football"}</span>
          <span>🐱 {isVi ? "Yêu mèo" : "Cats"}</span>
        </div>
      </section>
    </aside>
  );
}

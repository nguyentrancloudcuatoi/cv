import { useState } from "react";
import {
  Mail,
  Phone,
  Github,
  Facebook,
  Globe,
  MapPin,
  Copy,
  Check,
  GraduationCap,
  Cake
} from "lucide-react";
import { profile } from "../data/cvData";

export default function ProfileRail({ lang }) {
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

  return (
    <aside className="profile-rail">
      <div className="rail-banner" aria-hidden="true">
        <div className="rail-banner-dots" />
        <span className="rail-chip mono">NV: {profile.staffId}</span>
      </div>

      <div className="rail-body">
        <div className="rail-header">
          <div className="rail-avatar-wrap">
            <img
              src={profile.avatar}
              alt={profile.name}
              className="rail-avatar"
              decoding="async"
              fetchPriority="high"
            />
            <span className="rail-status-dot" title={isVi ? "Đang công tác & học tập" : "Active"} />
          </div>
          <div className="rail-titles">
            <h1 className="rail-name">{profile.name}</h1>
            <p className="rail-role">
              {isVi
                ? "CTV Khoa CNTT · Thực tập sinh Lab T&A"
                : "IT Faculty Collaborator · Lab T&A Intern"}
            </p>
            <div className="rail-id-row">
              <span className="mono id-pill">MSSV: {profile.studentId}</span>
              <span className="mono id-pill">{profile.className}</span>
            </div>
          </div>
        </div>

        {/* Education Mini Card */}
        <div className="rail-edu-box">
          <div className="rail-edu-top">
            <GraduationCap size={16} />
            <strong>{isVi ? profile.universityVi : profile.universityEn}</strong>
          </div>
          <p className="rail-edu-sub">{isVi ? profile.partnerVi : profile.partnerEn}</p>
          <p className="rail-edu-major">{isVi ? profile.majorVi : profile.majorEn}</p>
          <div className="rail-gpa-bar">
            <span>{isVi ? "GPA hiện tại" : "Current GPA"}</span>
            <strong className="mono">{profile.gpa} / 10</strong>
          </div>
        </div>

        {/* Contact List */}
        <div className="rail-contacts">
          <div className="contact-row">
            <a href={`mailto:${profile.email}`} className="contact-link">
              <Mail size={15} />
              <span>{profile.email}</span>
            </a>
            <button
              type="button"
              className="copy-btn no-print"
              onClick={() => handleCopy("email", profile.email)}
              aria-label="Copy email"
              title={isVi ? "Sao chép email" : "Copy email"}
            >
              {copiedKey === "email" ? <Check size={13} /> : <Copy size={13} />}
            </button>
          </div>

          <div className="contact-row">
            <a href={`tel:${profile.phone}`} className="contact-link">
              <Phone size={15} />
              <span>{profile.phoneDisplay} (Zalo)</span>
            </a>
            <button
              type="button"
              className="copy-btn no-print"
              onClick={() => handleCopy("phone", profile.phone)}
              aria-label="Copy phone"
              title={isVi ? "Sao chép SĐT" : "Copy phone"}
            >
              {copiedKey === "phone" ? <Check size={13} /> : <Copy size={13} />}
            </button>
          </div>

          <a
            href={profile.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-row contact-link"
          >
            <Facebook size={15} />
            <span>{profile.facebookHandle}</span>
          </a>

          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-row contact-link"
          >
            <Github size={15} />
            <span>{profile.githubHandle}</span>
          </a>

          <a
            href={profile.googleSiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-row contact-link"
          >
            <Globe size={15} />
            <span>Google Sites Portfolio</span>
          </a>

          <div className="contact-row static">
            <Cake size={15} />
            <span>{isVi ? `Ngày sinh: ${profile.dob}` : `DOB: ${profile.dob}`}</span>
          </div>

          <div className="contact-row static">
            <MapPin size={15} />
            <span>{isVi ? profile.addressVi : profile.addressEn}</span>
          </div>
        </div>

        {/* Interests / Goal */}
        <div className="rail-footer-tags">
          <span>Web &amp; App Dev</span>
          <span>⚽ {isVi ? "Đá bóng" : "Football"}</span>
          <span>🐱 {isVi ? "Yêu mèo" : "Cats"}</span>
        </div>
      </div>
    </aside>
  );
}

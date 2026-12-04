import { useMemo, useState } from "react";
import { Images, ZoomIn } from "lucide-react";
import { allCertificatesList } from "../data/cvData";

export default function GallerySection({ lang, onOpenLightbox }) {
  const isVi = lang === "vi";
  const [filter, setFilter] = useState("all");

  const counts = useMemo(() => {
    const map = { all: allCertificatesList.length, award: 0, intl: 0, skill: 0, event: 0 };
    allCertificatesList.forEach((c) => {
      if (map[c.cat] !== undefined) map[c.cat] += 1;
    });
    return map;
  }, []);

  const filters = [
    { id: "all", vi: "Tất cả", en: "All" },
    { id: "award", vi: "Giải thưởng & Học tập", en: "Awards & Academic" },
    { id: "intl", vi: "Quốc tế (ASU / MOS)", en: "International (ASU / MOS)" },
    { id: "skill", vi: "Kỹ năng & Ngoại ngữ", en: "Skills & Languages" },
    { id: "event", vi: "Sự kiện & Cuộc thi", en: "Events & Competitions" }
  ];

  const visible = useMemo(() => {
    if (filter === "all") return allCertificatesList;
    return allCertificatesList.filter((c) => c.cat === filter);
  }, [filter]);

  return (
    <section className="panel">
      <div className="panel-head wrap-head">
        <div className="panel-title-wrap">
          <span className="panel-icon">
            <Images size={17} />
          </span>
          <div>
            <h2>
              {isVi
                ? "Thư viện Minh chứng & Bằng khen"
                : "Complete Certificates & Proofs"}
            </h2>
            <p className="panel-sub">
              {isVi
                ? "Toàn bộ 22 giấy chứng nhận, bằng khen và thẻ sự kiện đã cắt gọn sắc nét"
                : "All 22 cropped certificates, awards, and event badges"}
            </p>
          </div>
        </div>

        <div className="filter-pills no-print" role="tablist">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`filter-pill ${filter === f.id ? "active" : ""}`}
              onClick={() => setFilter(f.id)}
            >
              <span>{isVi ? f.vi : f.en}</span>
              <span className="mono">{counts[f.id]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="gallery-grid">
        {visible.map((c, idx) => {
          const title = isVi ? c.titleVi : c.titleEn;
          const meta = isVi ? c.metaVi : c.metaEn;
          const cat = isVi ? c.catVi : c.catEn;

          return (
            <button
              key={c.id}
              type="button"
              className="gallery-card"
              onClick={() => onOpenLightbox(visible, idx)}
            >
              <div className={`gallery-thumb ${c.isBadge ? "is-badge" : ""}`}>
                <img
                  src={c.thumb || c.file}
                  alt={title}
                  loading="lazy"
                  decoding="async"
                />
                <span className="gallery-zoom" aria-hidden="true">
                  <ZoomIn size={14} />
                </span>
              </div>
              <div className="gallery-body">
                <span className="gallery-cat mono">{cat}</span>
                <h3>{title}</h3>
                <p>{meta}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

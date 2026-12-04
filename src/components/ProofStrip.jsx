import { ZoomIn } from "lucide-react";
import { certificates } from "../data/cvData";

export default function ProofStrip({ proofIds, lang, onOpenLightbox }) {
  if (!proofIds || proofIds.length === 0) return null;
  const isVi = lang === "vi";
  const items = proofIds.map((id) => certificates[id]).filter(Boolean);
  if (items.length === 0) return null;

  return (
    <div className="proof-strip no-print" aria-label={isVi ? "Hình ảnh minh chứng" : "Proof images"}>
      {items.map((item, idx) => {
        const label = isVi ? item.shortVi : item.shortEn;
        return (
          <button
            key={item.id}
            type="button"
            className="proof-chip"
            onClick={() => onOpenLightbox(items, idx)}
            title={isVi ? item.titleVi : item.titleEn}
          >
            <span className={`proof-thumb ${item.isBadge ? "is-badge" : ""}`}>
              <img
                src={item.thumb || item.file}
                alt={label}
                loading="lazy"
                decoding="async"
              />
              <span className="proof-zoom" aria-hidden="true">
                <ZoomIn size={11} />
              </span>
            </span>
            <span className="proof-label">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

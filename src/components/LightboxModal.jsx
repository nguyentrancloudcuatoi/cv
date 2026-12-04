import { useEffect } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export default function LightboxModal({ items, activeIdx, lang, onClose, onStep }) {
  const item = items?.[activeIdx];
  const isVi = lang === "vi";

  useEffect(() => {
    if (!item) return undefined;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onStep(-1);
      if (e.key === "ArrowRight") onStep(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [item, onClose, onStep]);

  if (!item) return null;

  const title = isVi ? item.titleVi : item.titleEn;
  const meta = isVi ? item.metaVi : item.metaEn;
  const cat = isVi ? item.catVi : item.catEn;

  return (
    <div className="lightbox no-print" role="dialog" aria-modal="true" aria-label={title}>
      <div className="lightbox-backdrop" onClick={onClose} />
      <div className="lightbox-dialog">
        <button className="lb-close" type="button" onClick={onClose} aria-label="Đóng">
          <X size={20} />
        </button>

        {items.length > 1 && (
          <>
            <button className="lb-nav lb-prev" type="button" onClick={() => onStep(-1)} aria-label="Ảnh trước">
              <ChevronLeft size={22} />
            </button>
            <button className="lb-nav lb-next" type="button" onClick={() => onStep(1)} aria-label="Ảnh sau">
              <ChevronRight size={22} />
            </button>
          </>
        )}

        <div className="lb-media">
          <img src={item.file} alt={title} decoding="async" />
        </div>

        <div className="lb-caption">
          <div className="lb-caption-top">
            <span className="mono lb-tag">{cat}</span>
            <span className="mono lb-count">
              {activeIdx + 1} / {items.length}
            </span>
          </div>
          <h3>{title}</h3>
          <p>{meta}</p>
        </div>
      </div>
    </div>
  );
}

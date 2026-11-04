import React, { useMemo, useState, useEffect } from "react";
import type { Product } from "@/lib/types";

const DEFAULT_VISITING_CARD_IMAGES = ["/assets/Visiting-cards/SIZE-CHART-ALL-CARD.png"];

function VisitingCardPreviewGallery({
  product,
  filePreview,
  badgeText,
}: {
  product: Product;
  filePreview: string | null;
  badgeText?: string;
}) {
  const images = useMemo(() => {
    if (product.images && product.images.length > 0) return product.images;
    return DEFAULT_VISITING_CARD_IMAGES;
  }, [product.images]);

  const [activeImg, setActiveImg] = useState<string>(images[0]);

  useEffect(() => {
    if (images.length > 0) {
      setActiveImg(images[0]);
    }
  }, [product.id, filePreview]);

  return (
    <div className="flex flex-col items-center w-full max-w-[420px] mx-auto mb-6">
      {/* Main Card Preview */}
      <div className="w-full  bg-white border-2 border-gray-200 rounded-lg flex flex-col items-center justify-center  shadow-sm overflow-hidden relative group">
        {filePreview ? (
          <img src={filePreview} alt="Design preview" className="w-full h-full object-contain" />
        ) : (
          <img
            src={activeImg}
            alt={product.name.replace(/\n/g, " ")}
            className="w-full h-full transition-transform duration-300 group-hover:scale-105"
          />
        )}
        {badgeText && !filePreview && (
          <span className="absolute bottom-2 right-2 bg-black/75 backdrop-blur-sm text-white text-[10px] font-semibold px-2.5 py-1 rounded shadow">
            {badgeText}
          </span>
        )}
      </div>

      {/* Thumbnails row if multiple images exist */}
      {!filePreview && images.length > 1 && (
        <div className="flex items-center justify-center gap-2 mt-3 w-full overflow-x-auto py-1">
          {images.map((img, idx) => {
            const isSelected = activeImg === img;
            let label = `View ${idx + 1}`;
            if (img.includes("SIZE CHART")) label = "Size Chart";
            else if (img.includes("01") || img.includes("02") || img.includes("03")) label = `Angle ${idx}`;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImg(img)}
                title={label}
                className={`relative w-14 h-12 rounded border-2 overflow-hidden flex-shrink-0 transition-all p-0.5 bg-white ${isSelected
                  ? "border-blue-600 ring-2 ring-blue-200 scale-105 shadow-sm"
                  : "border-gray-200 opacity-60 hover:opacity-100"
                  }`}
              >
                <img src={img} alt="" className="w-full h-full object-contain rounded-[2px]" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export { VisitingCardPreviewGallery };

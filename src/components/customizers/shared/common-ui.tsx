import React from "react";
import type { Product } from "@/lib/types";


function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground border-b pb-2">{title}</h3>
      {children}
    </div>
  );
}

function OptionPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all text-left ${active
        ? "bg-primary text-primary-foreground border-primary shadow-sm"
        : "bg-card border-border hover:border-primary/50 hover:bg-muted/40"
        }`}
    >
      {children}
    </button>
  );
}

function Row({ label, value, bold, accent }: { label: string; value: string; bold?: boolean; accent?: boolean }) {
  return (
    <div className={`flex justify-between items-center text-sm ${bold ? "font-bold" : ""} ${accent ? "text-green-600" : ""}`}>
      <span className={bold ? "" : "text-muted-foreground"}>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function FullProductDetails({ product }: { product: Product }) {
  const d = product.product_details;
  const features = product.features || [];

  if (!d && features.length === 0) {
    return (
      <div className="p-6 bg-slate-50 rounded-2xl border-2 border-slate-100 text-center text-slate-500">
        Premium quality product with professional finish.
      </div>
    );
  }

  const isVisitingCard = product.category_slug === 'visiting-cards';
  const isLargeFormatCard = product.slug === 'nt-pvc-800-micron';
  const isStandardCard = isVisitingCard && !isLargeFormatCard;
  const pointsSizes = isLargeFormatCard
    ? { design: '96.00 mm X 58.00 mm', text: '84.00 mm X 46.00 mm', cut: '90.00 mm x 53.00 mm' }
    : isStandardCard
      ? { design: '90.00 mm X 54.00 mm', text: '80.00 mm X 44.00 mm', cut: '87.00 mm x 51.00 mm' }
      : null;

  // Build Description Items
  const descriptionItems: string[] = [];

  if (d) {
    if (d.code) descriptionItems.push(`Product Code : ${d.code}`);
    if (d.lamination && d.lamination !== "Not Available") descriptionItems.push(`Lamination : ${d.lamination}`);
    if (d.uv && d.uv !== "Not Available") descriptionItems.push(`UV : ${d.uv}`);
    if (d.foil && d.foil !== "Not Available") descriptionItems.push(`Foil : ${d.foil}`);
    if (d.texture && d.texture !== "Not Available") descriptionItems.push(`Texture : ${d.texture}`);
    if (d.die_cut && d.die_cut !== "Not Available") descriptionItems.push(`Die Cut : ${d.die_cut}`);
    if (d.production_time) descriptionItems.push(`Production Time : ${d.production_time}`);
  }

  // Add features that are not notes
  const noteFeatures: string[] = [];
  features.forEach(f => {
    if (f.toLowerCase().startsWith('note:')) {
      noteFeatures.push(f);
    } else {
      descriptionItems.push(f);
    }
  });

  if (pointsSizes) {
    descriptionItems.push(`Card Sizes : ${pointsSizes.design} (Custom Size & Shape Available)`);
  }

  const specializationItems = [
    "We are India's No. 1 Visiting card manufacturer.",
    "Serving Pan India & International Markets.",
    "Fast & Reliable Service with On-Time Delivery Assurance..",
    "Real-Time Order Tracking: Full transparency with online tracking.",
    "B2B Exclusive: work with printing presses, designers & branding agencies only."
  ];

  const importantNotes = [
    "Use high-resolution vector files. (PDF / CDR)",
    "Font size above 10 pt recommended for best clarity.",
    "Please do not use full-backgrounds, gradients, or CMYK images in the design.",
    "Only standard pre-mixed spot colors are available — CMYK printing (CMYK mixing) is not applicable.",
    "Spot colors are fully applied by hand — no machines used.",
    "Follow sample file instructions for correct design."
  ];

  const SectionHeader = ({ title }: { title: string }) => (
    <div className="mb-4">
      <h3 className="text-[#003366] font-bold text-2xl border-b-[3px] border-[#003366] inline-block pb-0.5">
        {title}
      </h3>
    </div>
  );

  const ListItem = ({ text }: { text: string }) => {
    const isNote = text.toLowerCase().startsWith('note:');

    // Check for "Key : Value" or "Key: Value"
    let key = "";
    let value = "";

    const colonIndex = text.indexOf(' : ');
    if (colonIndex !== -1) {
      key = text.substring(0, colonIndex).trim();
      value = text.substring(colonIndex + 3).trim();
    } else {
      const colonIndexAlt = text.indexOf(': ');
      if (colonIndexAlt !== -1) {
        key = text.substring(0, colonIndexAlt).trim();
        value = text.substring(colonIndexAlt + 2).trim();
      }
    }

    return (
      <li className="flex items-start gap-2.5 text-[#444] text-[15.5px] leading-relaxed">
        <div className="w-2 h-2 rounded-full bg-[#cbd5e0] mt-[9px] flex-shrink-0" />
        <span>
          {key && value ? (
            <>
              <span className="font-bold text-[#333]">{key} :</span> {value}
            </>
          ) : (
            <span className={isNote ? "font-bold text-[#333]" : ""}>{text}</span>
          )}
        </span>
      </li>
    );
  };

  return (
    <div className="space-y-10 py-6">

      {/* Product Description */}
      <section>
        <SectionHeader title="Product Description" />
        <ul className="space-y-2.5">
          {descriptionItems.map((item, i) => <ListItem key={i} text={item} />)}
          {noteFeatures.map((note, i) => <ListItem key={i} text={note} />)}
        </ul>
      </section>

      {/* Important Notes */}
      <section>
        <SectionHeader title="Important Notes." />
        <ul className="space-y-2.5">
          {importantNotes.map((item, i) => <ListItem key={i} text={item} />)}
        </ul>
      </section>
    </div>
  );
}


// ──────────────────────────────────────────────────────────────────────────────

export { Section, OptionPill, Row, FullProductDetails };

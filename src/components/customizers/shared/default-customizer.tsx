import React, { useState, useMemo, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Upload, ShoppingCart, Zap, Truck, Check, FileText, Loader2, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { calculatePrice, formatINR } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { Section, OptionPill, Row, FullProductDetails } from "./common-ui";
import { safeLocalStorageGet, createDirectOrder } from "./order-utils";

export function DefaultProductCustomizer({ product }: { product: Product }) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isOrdering, setIsOrdering] = useState(false);

  const [sizeId, setSizeId] = useState<string | null>(() => (product.sizes || [])[0]?.id ?? null);
  const [paperId, setPaperId] = useState<string | null>(() => (product.paper_types || [])[0]?.id ?? null);
  const [colorId, setColorId] = useState<string | null>(() => (product.color_options || [])[0]?.id ?? null);
  const [finishingIds, setFinishingIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState<number>(() => (product.quantity_tiers || [])[0]?.qty ?? 100);
  const [express, setExpress] = useState(false);
  const [notes, setNotes] = useState("");
  const [fileName, setFileName] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-filename") || null;
  });
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });

  useEffect(() => {
    setSizeId((product.sizes || [])[0]?.id ?? null);
    setPaperId((product.paper_types || [])[0]?.id ?? null);
    setColorId((product.color_options || [])[0]?.id ?? null);
    setQuantity((product.quantity_tiers || [])[0]?.qty ?? 100);
    setFinishingIds([]);
    setExpress(false);
    setNotes("");
  }, [product.id]);

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: sizeId || (product.sizes || [])[0]?.id || null,
      paperId: paperId || (product.paper_types || [])[0]?.id || null,
      colorId: colorId || (product.color_options || [])[0]?.id || null,
      finishingIds,
      quantity,
      express,
    });
  }, [product, sizeId, paperId, colorId, finishingIds, quantity, express]);

  const toggleFinishing = (id: string) =>
    setFinishingIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      toast.error("File too large (maximum 25 MB)");
      return;
    }

    const allowedTypes = ["application/pdf", "image/png", "image/jpeg", "image/webp"];
    const extension = file.name.split(".").pop()?.toLowerCase();
    const allowedExtensions = ["pdf", "png", "jpg", "jpeg", "webp", "ai", "cdr"];

    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(extension || "")) {
      toast.error("Invalid file type. Please upload PDF, PNG, JPG, WEBP, AI or CDR.");
      return;
    }

    setSelectedFile(file);
    setFileName(file.name);

    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setFilePreview(url);
    } else {
      setFilePreview(null);
    }
    toast.success("Design selected");
  };

  const handleBuyNow = async () => {
    if (!breakdown) return;
    if (!sizeId) {
      toast.error("Please select a size");
      return;
    }
    if (!paperId) {
      toast.error("Please select paper");
      return;
    }
    if (!colorId) {
      toast.error("Please select printing/color option");
      return;
    }
    if (!safeLocalStorageGet("lk-auth-token")) {
      toast.error("Please login before placing an order");
      return;
    }

    try {
      setIsOrdering(true);
      const selectedSize = product.sizes?.find((item) => item.id === sizeId);
      const selectedPaper = product.paper_types?.find((item) => item.id === paperId);
      const selectedColor = product.color_options?.find((item) => item.id === colorId);

      await createDirectOrder(
        product,
        breakdown.amountPayable,
        breakdown.quantity,
        {
          sizeId,
          size: selectedSize?.label || "",
          paperId,
          paper: selectedPaper?.label || "",
          colorId,
          color: selectedColor?.label || "",
          finishingIds,
          express: express ? "Yes" : "No",
          notes,
          artworkFileName: selectedFile?.name || "",
        },
        selectedFile || undefined
      );
    } catch (error: any) {
      console.error("Direct order failed:", error);
      toast.error(error?.message || "Unable to place order");
    } finally {
      setIsOrdering(false);
    }
  };

  const handleAddToCart = async () => {
    if (!breakdown) return;
    if (!sizeId) {
      toast.error("Please select a size");
      return;
    }
    if (!paperId) {
      toast.error("Please select paper");
      return;
    }
    if (!colorId) {
      toast.error("Please select printing/color option");
      return;
    }

    try {
      const selectedSize = product.sizes?.find((item) => item.id === sizeId);
      const selectedPaper = product.paper_types?.find((item) => item.id === paperId);
      const selectedColor = product.color_options?.find((item) => item.id === colorId);

      await createDirectOrder(
        product,
        breakdown.total,
        breakdown.quantity,
        {
          sizeId,
          size: selectedSize?.label || "",
          paperId,
          paper: selectedPaper?.label || "",
          colorId,
          color: selectedColor?.label || "",
          finishingIds,
          express: express ? "Yes" : "No",
          notes,
          artworkFileName: selectedFile?.name || "",
        },
        selectedFile || undefined,
        true
      );
    } catch (error: any) {
      console.error("Add to cart failed:", error);
      toast.error(error?.message || "Unable to add to cart");
    }
  };

  return (
    <div className="lk-product-page min-h-dvh bg-background flex flex-col">
      <SiteHeader />

      <main className="flex-1 container mx-auto px-6 py-8">
        <Link
          to="/category/$slug"
          params={{ slug: product.category_slug }}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>

        <div className="grid lg:grid-cols-[1fr_1.2fr_360px] xl:grid-cols-[1fr_1.5fr_380px] gap-8">
          {/* Product Images - Sticky */}
          <div className="lg:sticky lg:top-24 self-start opacity-0 animate-fade-in-up" style={{ animationDelay: "100ms" }}>
            <div className="aspect-square rounded-[2.5rem] overflow-hidden bg-muted border border-border shadow-2xl group flex items-center justify-center relative">
              {filePreview ? (
                <img src={filePreview} alt="Your design preview" className="w-full h-full object-contain p-8" />
              ) : (
                <img
                  src={product.images?.[0] || ""}
                  alt={product.name}
                  className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-1000"
                />
              )}
            </div>
            <div className="mt-6 flex gap-4 overflow-x-auto pb-2 no-scrollbar">
              {(product.images || []).map((img, i) => (
                <div key={i} className="w-20 h-20 rounded-2xl bg-muted border overflow-hidden flex-shrink-0 cursor-pointer hover:border-primary transition-all">
                  <img src={img} className="w-full h-full object-contain" alt="" />
                </div>
              ))}
            </div>

            <div className="w-full mt-8">
              <FullProductDetails product={product} />
            </div>
          </div>

          {/* Customizer Panel */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-xl font-bold p-3 text-center border uppercase bg-gray-50 text-blue-800">
              ADD ORDER
            </h1>

            <div className="space-y-10 opacity-0 animate-fade-in-up" style={{ animationDelay: "200ms" }}>
              <div>
                <Badge variant="secondary" className="mb-3 rounded-sm">{product.category_slug.replace("-", " ").toUpperCase()}</Badge>
                <h2 className="text-3xl lg:text-4xl font-bold mb-4 tracking-tight leading-tight text-balance text-blue-800">{product.name}</h2>
                <p className="text-lg text-muted-foreground leading-relaxed">{product.description}</p>
              </div>

              {/* Size */}
              <Section title={product.size_label || "Size"}>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(product.sizes || []).map((s) => (
                    <OptionPill key={s.id} active={sizeId === s.id} onClick={() => setSizeId(s.id)}>
                      {s.label}
                    </OptionPill>
                  ))}
                </div>
                {sizeId === "custom" && (
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <div><Label className="text-xs">Width (in)</Label><Input type="number" placeholder="3.5" /></div>
                    <div><Label className="text-xs">Height (in)</Label><Input type="number" placeholder="2" /></div>
                  </div>
                )}
              </Section>

              {/* Paper */}
              <Section title={product.paper_label || "Paper / Material"}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(product.paper_types || []).map((p) => (
                    <OptionPill key={p.id} active={paperId === p.id} onClick={() => setPaperId(p.id)}>
                      <span>{p.label}</span>
                    </OptionPill>
                  ))}
                </div>
              </Section>

              {/* Color */}
              <Section title={product.color_label || "Color & Sides"}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(product.color_options || []).map((c) => (
                    <OptionPill key={c.id} active={colorId === c.id} onClick={() => setColorId(c.id)}>
                      <span>{c.label}</span>
                    </OptionPill>
                  ))}
                </div>
              </Section>

              {/* Finishing */}
              <Section title={product.finishing_label || "Finishing (optional)"}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(product.finishing_options || []).map((f) => {
                    const active = finishingIds.includes(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => toggleFinishing(f.id)}
                        className={`flex items-center justify-between gap-2 px-4 py-3 rounded-lg border text-sm font-medium text-left transition-all ${
                          active
                            ? "bg-primary text-primary-foreground border-primary shadow-primary"
                            : "bg-card border-border hover:border-primary/50"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className={`w-4 h-4 rounded border-2 flex items-center justify-center ${active ? "bg-primary-foreground border-primary-foreground" : "border-current opacity-40"}`}>
                            {active && <Check className="w-3 h-3 text-primary" />}
                          </span>
                          {f.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Section>

              {/* Quantity */}
              <Section title="Quantity">
                <div className="flex flex-wrap gap-2 mb-3">
                  {(product.quantity_tiers || []).map((t) => (
                    <OptionPill key={t.qty} active={quantity === t.qty} onClick={() => setQuantity(t.qty)}>
                      {t.qty.toLocaleString()}
                      {t.discount > 0 && <span className="ml-1.5 text-xs opacity-75">−{Math.round(t.discount * 100)}%</span>}
                    </OptionPill>
                  ))}
                </div>
                <div>
                  <Label className="text-xs">Custom quantity</Label>
                  <Input
                    type="number"
                    min={(product?.quantity_tiers || [])[0]?.qty || 100}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="max-w-[180px] bg-white border border-gray-300 p-2 w-full outline-none"
                  />
                </div>
              </Section>

              {/* Design upload */}
              <Section title="Your Design">
                <label className="flex flex-col items-center justify-center w-full p-10 border-4 border-dashed border-muted rounded-[2rem] bg-muted/20 hover:bg-muted/40 hover:border-primary/30 cursor-pointer transition-all duration-300 group">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="w-8 h-8 text-primary" />
                  </div>
                  <span className="text-lg font-bold">{fileName ?? "Click to upload design"}</span>
                  <span className="text-sm text-muted-foreground mt-1">PDF, PNG, JPG (max 20 MB)</span>
                  <input type="file" className="hidden" accept=".pdf,image/*" onChange={handleFile} />
                </label>
              </Section>

              {/* Notes */}
              <Section title="Special Instructions">
                <Textarea
                  placeholder="Any special notes for our printing team..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </Section>

              {/* Delivery */}
              <Section title="Delivery">
                <div className="bg-muted/40 border rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2"><Truck className="w-4 h-4 text-primary" /> Standard delivery</span>
                    <span className="text-muted-foreground">{product.delivery_days} days · {formatINR(product.shipping_cost)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm pt-3 border-t">
                    <span className="flex items-center gap-2"><Zap className="w-4 h-4 text-accent" /> Express delivery (2 days)</span>
                    <div className="flex items-center gap-2">
                      <Switch checked={express} onCheckedChange={setExpress} />
                    </div>
                  </div>
                </div>
              </Section>
            </div>

            {/* Live price summary */}
            {breakdown && (
              <div className="border border-gray-300 p-4 space-y-2 bg-gray-50 mt-8 opacity-0 animate-fade-in-up" style={{ animationDelay: "300ms" }}>
                <div className="text-xs uppercase tracking-[0.2em] font-bold text-muted-foreground mb-2">Instant Quote</div>
                <div className="text-5xl font-serif font-bold text-primary mb-2 tabular-nums">
                  {formatINR(breakdown.total)}
                </div>
                <div className="text-sm text-muted-foreground mb-6 font-medium">
                  {formatINR(breakdown.unitPrice)} per unit · {breakdown.quantity.toLocaleString()} pcs
                </div>

                <div className="space-y-2.5 text-sm border-t border-muted pt-6 mb-8">
                  <Row label="Base × size" value={formatINR(breakdown.basePrice + breakdown.sizeAdjustment)} />
                  {breakdown.paperPrice > 0 && <Row label="Paper" value={`+${formatINR(breakdown.paperPrice)}`} />}
                  {breakdown.colorPrice > 0 && <Row label="Color" value={`+${formatINR(breakdown.colorPrice)}`} />}
                  {breakdown.finishingPrice > 0 && <Row label="Finishing" value={`+${formatINR(breakdown.finishingPrice)}`} />}
                  <Row label={`Subtotal (× ${breakdown.quantity})`} value={formatINR(breakdown.subtotal)} bold />
                  {breakdown.discount > 0 && (
                    <Row label={`Bulk discount (${Math.round(breakdown.discountPct * 100)}%)`} value={`−${formatINR(breakdown.discount)}`} accent />
                  )}
                  <Row label="Shipping" value={formatINR(breakdown.shipping)} />
                  {breakdown.expressExtra > 0 && <Row label="Express" value={`+${formatINR(breakdown.expressExtra)}`} />}
                </div>

                <div className="mt-6 w-full space-y-4">
                  <Button
                    variant="outline"
                    onClick={handleBuyNow}
                    disabled={isOrdering}
                    className="w-full rounded-md py-6 font-bold text-[16px] tracking-wide border-2 border-[#007bff] text-[#007bff] hover:bg-blue-50"
                  >
                    {isOrdering ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        PROCESSING...
                      </>
                    ) : (
                      "BUY NOW"
                    )}
                  </Button>

                  <p className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
                    Your artwork is securely uploaded and attached to the order.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

import React from "react";
import { Textarea } from "@/components/ui/textarea";

interface RateSectionProps {
  applicableCost?: number;
  gstAmount?: number;
  gst?: number;
  amountPayable?: number;
  breakdown?: {
    subtotal: number;
    discount?: number;
    tax?: number;
    amountPayable?: number;
  } | null;
  isAllOptionsSelected: boolean;
  missingMessage?: string;
}

export function RateSection({
  applicableCost,
  gstAmount,
  gst,
  amountPayable,
  breakdown,
  isAllOptionsSelected,
}: RateSectionProps) {
  if (!isAllOptionsSelected) {
    return null;
  }

  const cost = breakdown ? (breakdown.subtotal - (breakdown.discount || 0)) : (applicableCost ?? 0);
  const calculatedGst = breakdown ? (breakdown.tax ?? cost * 0.18) : (gst ?? gstAmount ?? cost * 0.18);
  const total = breakdown ? (breakdown.amountPayable ?? cost + calculatedGst) : (amountPayable ?? cost + calculatedGst);

  return (
    <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4 mt-8">
      <div />
      <div className="border border-gray-300 p-4 space-y-2 bg-[#fcfcfc] font-bold text-sm">
        <div className="flex justify-between items-center text-gray-900">
          <span>Applicable Cost</span>
          <span className="text-black font-bold">
            Rs. {cost.toFixed(2)}/-
          </span>
        </div>
        <div className="flex justify-between items-center text-gray-900">
          <span>GST (18.00%)</span>
          <span className="text-black font-bold">
            Rs. {calculatedGst.toFixed(2)}/-
          </span>
        </div>
        <div className="flex justify-between items-center border-t border-gray-300 pt-2 mt-2 text-gray-900">
          <span className="font-bold">Amount Payable</span>
          <span className="font-bold text-red-600 text-base">
            Rs. {total.toFixed(2)}/-
          </span>
        </div>
      </div>
    </div>
  );
}

interface PresslineSectionProps {
  pressline?: string;
  value?: string;
  setPressline?: (val: string) => void;
  onChange?: (val: string) => void;
  giftText?: string;
  giftItemText?: string;
}

export function PresslineSection({
  pressline,
  value,
  setPressline,
  onChange,
  giftText,
  giftItemText,
}: PresslineSectionProps) {
  const currentVal = value !== undefined ? value : (pressline ?? "");
  const handleChange = (newVal: string) => {
    if (onChange) onChange(newVal);
    if (setPressline) setPressline(newVal);
  };

  const displayGiftText =
    giftText ||
    (giftItemText
      ? `To be Printed on Free Gift ${giftItemText}`
      : "To be Printed on Free Gift (Card Holder)");

  return (
    <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
      <label className="font-bold text-right text-gray-700 leading-tight pt-2">
        Enter Pressline :<br />
        <span className="text-[10px] text-gray-500 font-normal">
          {displayGiftText}
        </span>
      </label>
      <Textarea
        placeholder="LK Printers of India Limited"
        value={currentVal}
        onChange={(e) => handleChange(e.target.value)}
        rows={2}
        className="rounded-none border-gray-300 text-sm"
      />
    </div>
  );
}

import React from "react";
function UnifiedProductDesignStyles() {
  return (
    <style>{`
      .lk-product-page {
        background: #ffffff;
        color: #1f2937;
        font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        font-size: 1rem;
      }

      .lk-product-page > main {
        width: 100%;
        max-width: 1100px !important;
        margin-left: auto;
        margin-right: auto;
        padding: 2rem 1rem !important;
      }

      .lk-product-page > main > a {
        display: inline-flex;
        width: 100%;
        align-items: center;
        gap: 0.375rem;
        margin-bottom: 2rem !important;
        padding-bottom: 1rem;
        border-bottom: 1px solid #e5e7eb;
        color: #6b7280;
        font-size: 0.875rem;
        font-weight: 600;
        text-decoration: none;
      }

      .lk-product-page > main > a:hover {
        color: #111827;
      }

      .lk-product-page > main > a + .grid {
        grid-template-columns: minmax(0, 1fr) !important;
        column-gap: 3rem !important;
        row-gap: 3rem !important;
        align-items: start !important;
      }

      .lk-product-page > main > a + .grid > * {
        min-width: 0;
      }

      .lk-product-page > main > a + .grid > :first-child {
        position: static !important;
        opacity: 1 !important;
      }

      .lk-product-page > main > a + .grid > :first-child > :first-child {
        width: 100% !important;
        max-width: 400px !important;
        aspect-ratio: 1.4 !important;
        margin: 0 auto 2rem !important;
        overflow: hidden;
        border: 2px solid #ffffff !important;
        border-radius: 0 !important;
        background: #f9fafb !important;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12) !important;
      }

      .lk-product-page > main > a + .grid > :first-child > :first-child img {
        width: 100%;
        height: 100%;
      }

      .lk-product-page > main > a + .grid > :nth-child(2) {
        padding: 1.5rem !important;
        border: 1px solid #e5e7eb !important;
        border-radius: 0.375rem !important;
        background: #ffffff !important;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.1) !important;
        font-size: 0.875rem;
      }

      .lk-product-page .animate-fade-in-up {
        opacity: 1 !important;
      }

      .lk-product-page > main > a + .grid > :nth-child(2) > h1:first-child {
        margin: 0 0 1.5rem !important;
        padding: 0.75rem !important;
        border: 1px solid #e5e7eb !important;
        background: #f9fafb !important;
        color: #1e40af !important;
        font-family: inherit !important;
        font-size: 1.25rem !important;
        font-weight: 700 !important;
        line-height: 1.75rem !important;
        text-align: center !important;
        text-transform: uppercase;
        letter-spacing: 0 !important;
      }

      .lk-product-page [class*="grid-cols-[140px_1fr]"],
      .lk-product-page [class*="sm:grid-cols-[160px_1fr]"] {
        width: 100%;
        min-width: 0;
      }

      .lk-product-page > main > a + .grid > :nth-child(2)
        [class*="grid-cols-[140px_1fr]"] > label:first-child,
      .lk-product-page > main > a + .grid > :nth-child(2)
        [class*="sm:grid-cols-[160px_1fr]"] > label:first-child {
        display: block !important;
        width: 100%;
        padding-left: 0 !important;
        padding-right: 0 !important;
        color: #374151 !important;
        font-size: 0.875rem !important;
        font-weight: 700 !important;
        line-height: 1.25rem !important;
        text-align: right !important;
        text-transform: none !important;
        letter-spacing: normal !important;
      }

      .lk-product-page > main > a + .grid > :nth-child(2)
        :where(input:not([type="radio"]):not([type="checkbox"]):not([type="file"]), select, textarea) {
        width: 100% !important;
        max-width: none !important;
        border: 1px solid #d1d5db !important;
        border-radius: 0 !important;
        background: #ffffff !important;
        color: #1f2937 !important;
        font-size: 0.875rem !important;
        box-shadow: none !important;
      }

      .lk-product-page > main > a + .grid > :nth-child(2)
        :where(input:not([type="radio"]):not([type="checkbox"]):not([type="file"]), select) {
        min-height: 2.5rem !important;
        padding: 0.5rem 0.75rem !important;
      }

      .lk-product-page > main > a + .grid > :nth-child(2) textarea {
        min-height: 5rem;
        padding: 0.625rem 0.75rem !important;
      }

      .lk-product-page > main > a + .grid > :nth-child(2)
        :where(input:not([type="radio"]):not([type="checkbox"]):not([type="file"]), select, textarea):focus {
        outline: 2px solid #2563eb !important;
        outline-offset: 1px;
        border-color: #2563eb !important;
      }

      .lk-product-page [class*="border border-gray-300 p-4 space-y-2 bg-gray-50"] {
        padding: 1rem !important;
        border: 1px solid #d1d5db !important;
        border-radius: 0 !important;
        background: #f9fafb !important;
        color: #1f2937;
      }

      .lk-product-page button[class*="border-[#007bff]"],
      .lk-product-page button[class*="bg-[#007bff]"] {
        width: 100% !important;
        min-height: 3.25rem !important;
        border: 2px solid #007bff !important;
        border-radius: 0.375rem !important;
        background: #ffffff !important;
        color: #007bff !important;
        font-size: 1rem !important;
        font-weight: 700 !important;
        letter-spacing: 0.025em;
        box-shadow: none !important;
      }

      .lk-product-page button[class*="border-[#007bff]"]:hover,
      .lk-product-page button[class*="bg-[#007bff]"]:hover {
        background: #eff6ff !important;
      }

      @media (min-width: 640px) {
        .lk-product-page [class*="grid-cols-[140px_1fr]"],
        .lk-product-page [class*="sm:grid-cols-[160px_1fr]"] {
          grid-template-columns: 160px minmax(0, 1fr) !important;
          column-gap: 1rem !important;
        }
      }

      @media (min-width: 1024px) {
        .lk-product-page > main > a + .grid {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
        }

        .lk-product-page > main > a + .grid > :nth-child(2) {
          padding: 2rem !important;
        }
      }

      @media (max-width: 639px) {
        .lk-product-page > main {
          padding: 1.25rem 0.875rem 2rem !important;
        }

        .lk-product-page [class*="grid-cols-[140px_1fr]"],
        .lk-product-page [class*="sm:grid-cols-[160px_1fr]"] {
          grid-template-columns: minmax(0, 1fr) !important;
          row-gap: 0.5rem !important;
        }

        .lk-product-page > main > a + .grid > :nth-child(2)
          [class*="grid-cols-[140px_1fr]"] > label:first-child,
        .lk-product-page > main > a + .grid > :nth-child(2)
          [class*="sm:grid-cols-[160px_1fr]"] > label:first-child {
          padding-top: 0 !important;
          text-align: left !important;
        }

        .lk-product-page [class*="grid-cols-[140px_1fr]"] > div:empty:first-child,
        .lk-product-page [class*="sm:grid-cols-[160px_1fr]"] > div:empty:first-child {
          display: none;
        }

        .lk-product-page > main > a + .grid > :nth-child(2) {
          padding: 1rem !important;
        }
      }
    `}</style>
  );
}

export { UnifiedProductDesignStyles };


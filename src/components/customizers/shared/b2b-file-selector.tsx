import React, { useState } from "react";

function getSpecsBySlug(slug: string) {
  let w = 90;
  let h = 54;
  let bleed = 3;
  let safe = 3;
  let dpi = 300;
  let pages = 2;
  let color = "CMYK";

  const s = slug.toLowerCase();
  if (s.includes("pvc") || s.includes("micron")) {
    w = 90; h = 54; bleed = 2; safe = 3; pages = 2;
  } else if (s.includes("letterhead") || s.includes("letter-head")) {
    w = 210; h = 297; bleed = 3; safe = 5; pages = 1;
  } else if (s.includes("envelope")) {
    w = 220; h = 110; bleed = 3; safe = 4; pages = 1;
  } else if (s.includes("folder") || s.includes("file")) {
    w = 220; h = 310; bleed = 5; safe = 5; pages = 1;
  } else if (s.includes("poster") || s.includes("pamphlet")) {
    w = 297; h = 420; bleed = 5; safe = 5; pages = 1;
  } else if (s.includes("sticker") || s.includes("label")) {
    w = 50; h = 50; bleed = 2; safe = 3; pages = 1;
  } else if (s.includes("pen")) {
    w = 60; h = 8; bleed = 1; safe = 1; pages = 1;
  } else if (s.includes("tag")) {
    w = 50; h = 90; bleed = 3; safe = 3; pages = 2;
  } else if (s.includes("bill") || s.includes("invoice")) {
    w = 148; h = 210; bleed = 4; safe = 5; pages = 2;
  }

  return { id: slug, name: "Selected Product", w, h, bleed, safe, dpi, pages, color };
}

function B2BFileSelector({
  fileOption,
  setFileOption,
  onFileChange,
  fileName,
  radioName = "file_option"
}: {
  fileOption: string;
  setFileOption: (opt: string) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileName?: string | null;
  radioName?: string;
}) {
  const [localFile, setLocalFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      const selected = e.target.files[0];
      setLocalFile(selected);
      onFileChange(e);

      const ext = selected.name.split('.').pop()?.toLowerCase();
      if (ext && ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
        setPreviewUrl(URL.createObjectURL(selected));
      } else {
        setPreviewUrl(null);
      }
    }
  };

  const handleRemoveFile = () => {
    setLocalFile(null);
    setPreviewUrl(null);
  };

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-[140px_minmax(0,1fr)] md:grid-cols-[160px_minmax(0,1fr)] items-center gap-2 sm:gap-4 mt-4 w-full max-w-full">
        <label className="font-bold text-left sm:text-right text-[#003366] text-sm sm:text-base">File Option</label>
        <div className="flex gap-6 sm:gap-10">
          <label className="flex items-center gap-2 cursor-pointer text-[#333]">
            <input type="radio" name={radioName} className="w-4 h-4 text-blue-600 focus:ring-blue-500" checked={fileOption === 'Attach File Online'} onChange={() => setFileOption('Attach File Online')} />
            <span className="leading-tight text-sm font-medium">Attach File<br />Online</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-[#333]">
            <input type="radio" name={radioName} className="w-4 h-4 text-green-600 focus:ring-green-500" checked={fileOption === 'WhatsApp'} onChange={() => { setFileOption('WhatsApp'); window.open('https://wa.me/919351037177', '_blank'); }} />
            <span className="leading-tight text-sm font-medium">Send via<br />WhatsApp</span>
          </label>
        </div>
      </div>

      {fileOption === 'Attach File Online' && (
        <div className="space-y-4 w-full max-w-full">
          <div className="grid grid-cols-1 sm:grid-cols-[140px_minmax(0,1fr)] md:grid-cols-[160px_minmax(0,1fr)] items-start gap-2 sm:gap-4 mt-4 w-full max-w-full">
            <label className="font-bold text-left sm:text-right text-[#003366] pt-1 sm:pt-2 text-sm sm:text-base">Attach File</label>
            <div className="min-w-0 w-full">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative flex-shrink-0">
                  <input type="file" onChange={handleLocalFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".pdf,.psd,.cdr,.ai,.eps,.zip,.rar,image/*" />
                  <div className="bg-[#f2f6fc] text-blue-700 px-4 py-2 rounded-lg text-sm font-semibold border border-transparent hover:bg-blue-50 transition-colors whitespace-nowrap">
                    Choose File
                  </div>
                </div>
                <span className="text-gray-500 text-sm truncate min-w-0 flex-1">{localFile ? localFile.name : (fileName || "No file chosen")}</span>
              </div>
              <p className="text-[12px] text-gray-500 mt-1">(Max: 20MB)</p>
            </div>
          </div>

          {/* UPLOADED FILE PREVIEW & DETAILS CARD - FULL WIDTH (COVERING LEFT SIDE GAP) */}
          {(localFile || fileName) && (
            <div className="w-full max-w-full mt-3">
              <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-3.5 sm:p-4.5 w-full max-w-full shadow-sm animate-in fade-in duration-200 overflow-hidden box-border min-w-0">
                <div className="flex items-center justify-between gap-3 min-w-0 w-full">
                  <div className="flex items-center gap-3 min-w-0 flex-1 overflow-hidden">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-blue-100 text-blue-700 border border-blue-200 flex items-center justify-center flex-shrink-0 font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-xs">
                      {localFile ? (localFile.name.split('.').pop() || 'FILE') : (fileName?.split('.').pop() || 'FILE')}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm sm:text-base font-bold text-slate-900 truncate" title={localFile ? localFile.name : (fileName || "")}>
                        {localFile ? localFile.name : fileName}
                      </p>
                      {localFile && (
                        <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-2 flex-wrap">
                          <span className="whitespace-nowrap">{(localFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                          <span className="text-slate-300">•</span>
                          <span className="text-emerald-600 font-semibold whitespace-nowrap">Ready to order</span>
                        </p>
                      )}
                    </div>
                  </div>
                  {localFile && (
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="text-slate-400 hover:text-red-600 px-2.5 py-1.5 rounded-xl hover:bg-slate-200/70 transition-colors font-bold text-xs sm:text-sm flex-shrink-0 cursor-pointer whitespace-nowrap"
                      title="Remove attached file"
                    >
                      ✕ Remove
                    </button>
                  )}
                </div>

                {/* LARGE IMAGE PREVIEW (FULL TOUCH / COVER) */}
                {previewUrl && (
                  <div className="mt-3.5 rounded-xl border border-slate-200/90 bg-slate-900/5 overflow-hidden w-full max-w-full flex items-center justify-center">
                    <img
                      src={previewUrl}
                      alt="Uploaded Artwork Large Preview"
                      className="w-full h-auto max-h-[450px] object-cover block rounded-xl"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}


export { getSpecsBySlug, B2BFileSelector };

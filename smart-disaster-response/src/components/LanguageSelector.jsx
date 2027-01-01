import { useEffect, useRef, useState } from "react";
import { Globe2, ChevronDown, Check } from "lucide-react";
import { languages } from "../translations/translations";

function LanguageSelector({ language, setLanguage }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const selectedLanguage =
    languages.find((item) => item.code === language) || languages[0];

  const handleLanguageChange = (code) => {
    setLanguage(code);
    localStorage.setItem("smartResponseLanguage", code);
    setOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white/80 transition hover:border-[#8B5CF6]/40 hover:bg-white/[0.06]"
      >
        <Globe2 size={16} className="text-[#B8F56A]" />

        <span className="hidden sm:inline">
          {selectedLanguage.nativeName}
        </span>

        <ChevronDown
          size={14}
          className={`transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-[100] mt-2 w-64 overflow-hidden rounded-2xl border border-white/10 bg-[#111219] shadow-2xl">
          <div className="border-b border-white/10 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/30">
              Select Language
            </p>
          </div>

          <div className="max-h-[420px] overflow-y-auto p-2">
            {languages.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => handleLanguageChange(item.code)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                  language === item.code
                    ? "bg-[#8B5CF6]/15 text-white"
                    : "text-white/60 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <div>
                  <p className="text-sm font-medium">
                    {item.nativeName}
                  </p>

                  <p className="text-[10px] text-white/30">
                    {item.name}
                  </p>
                </div>

                {language === item.code && (
                  <Check
                    size={16}
                    className="text-[#B8F56A]"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default LanguageSelector;
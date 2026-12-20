import { BatteryCharging, Github, Linkedin, Zap } from "../constants/icons";
import { useTranslation } from "react-i18next";

/**
 * Slim footer: theme, language and data controls moved to the Settings
 * view, so the footer only carries credits and external links now.
 */
export function Footer() {
  const { t } = useTranslation();

  return (
    <footer
      className="border-t mt-auto"
      style={{
        borderColor: "var(--surface-line)",
        backgroundColor:
          "color-mix(in srgb, var(--color-card-background) 55%, var(--color-background))",
      }}
    >
      <div className="container mx-auto px-3 sm:px-6 py-4 sm:py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col items-center sm:items-start gap-1.5 sm:gap-2">
            <p
              className="text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap"
              style={{ color: "var(--text-dim)" }}
            >
              {t("footer.madeWith")}{" "}
              <BatteryCharging className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-yellow-300 fill-text-emerald-500/20" />{" "}
              {t("footer.by")}{" "}
              <span className="font-medium" style={{ color: "var(--color-background-contrast)" }}>
                Incari
              </span>
            </p>
            <div className="flex items-center gap-3 sm:gap-4">
              <a
                href="https://github.com/incari"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:brightness-125 transition flex items-center gap-1 sm:gap-1.5 text-xs"
                style={{ color: "var(--text-dim)" }}
              >
                <Github className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>GitHub</span>
              </a>
              <a
                href="https://www.linkedin.com/in/racana/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:brightness-125 transition flex items-center gap-1 sm:gap-1.5 text-xs"
                style={{ color: "var(--text-dim)" }}
              >
                <Linkedin className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>LinkedIn</span>
              </a>
            </div>
          </div>

          <a
            href="https://www.powerslug.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 sm:gap-3 border px-2.5 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl transition-all duration-300"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--color-card-background) 60%, transparent)",
              borderColor: "var(--surface-line)",
            }}
          >
            <div className="bg-yellow-500/10 p-1.5 sm:p-2 rounded-lg group-hover:scale-110 transition-transform duration-300">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500" />
            </div>
            <div className="text-left">
              <p
                className="text-xs sm:text-sm font-medium group-hover:text-yellow-400 transition-colors whitespace-nowrap"
                style={{ color: "var(--color-background-contrast)" }}
              >
                {t("footer.tryPowerSlug")}
              </p>
              <p
                className="text-[10px] sm:text-xs whitespace-nowrap"
                style={{ color: "var(--text-dim)" }}
              >
                {t("footer.bestUrlShortener")}
              </p>
            </div>
          </a>
        </div>
      </div>
    </footer>
  );
}

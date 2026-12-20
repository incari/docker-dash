import { Layers, RefreshCw } from "../constants/icons";
import { useTranslation } from "react-i18next";
import type { ThemeColors } from "../types/themeTypes";
import { DataTransfer } from "./DataTransfer";
import { LanguageSelector } from "./LanguageSelector";
import { ThemeSelector } from "./ThemeSelector";
import { Button } from "./ui/Button";

interface SettingsViewProps {
  currentTheme: ThemeColors;
  onThemeChange: (theme: ThemeColors) => void;
  onMigrate: () => void;
  onImport: (payload: unknown, fileName: string) => void;
  onImportError: (title: string, message: string) => void;
  onGoShortcuts: () => void;
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className="rounded-[20px] border p-5"
      style={{
        backgroundColor: "var(--color-card-background)",
        borderColor: "var(--surface-line)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      <h2
        className="text-sm font-semibold"
        style={{ color: "var(--color-background-contrast)" }}
      >
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/**
 * Single settings surface (MailCheap-style account area): appearance,
 * language and data live here instead of scattered in the footer.
 * Hosts stay managed from Accesos, where their containers are.
 */
export function SettingsView({
  currentTheme,
  onThemeChange,
  onMigrate,
  onImport,
  onImportError,
  onGoShortcuts,
}: SettingsViewProps) {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1
        className="text-xl font-semibold tracking-tight"
        style={{ color: "var(--color-background-contrast)" }}
      >
        {t("settings.title")}
      </h1>

      <Section title={t("settings.appearance")}>
        <ThemeSelector
          currentTheme={currentTheme}
          onThemeChange={onThemeChange}
          dropdownDirection="down"
        />
      </Section>

      <Section title={t("settings.language")}>
        <LanguageSelector />
      </Section>

      <Section title={t("settings.data")}>
        <div className="flex flex-wrap items-center gap-2">
          <DataTransfer onImport={onImport} onError={onImportError} />
          <Button variant="outline" size="sm" className="min-h-10" onClick={onMigrate} title={t("footer.updateIconsHint")}>
            <RefreshCw className="w-3.5 h-3.5" style={{ color: "var(--color-primary)" }} />
            {t("footer.updateIcons")}
          </Button>
        </div>
      </Section>

      <Section title={t("header.shortcuts")}>
        <div className="flex flex-wrap items-center gap-3">
          <p className="flex-1 text-sm" style={{ color: "var(--text-dim)" }}>
            {t("settings.serversHint")}
          </p>
          <Button variant="outline" size="sm" className="min-h-10" onClick={onGoShortcuts}>
            <Layers className="w-3.5 h-3.5" />
            {t("header.shortcuts")}
          </Button>
        </div>
      </Section>
    </div>
  );
}

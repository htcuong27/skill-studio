import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOCALE,
  isLocale,
  localePath,
  resolvePreferredLocale,
  SUPPORTED_LOCALES,
  switchLocalePath,
} from "../i18n";
import { getMessages, MESSAGES } from "../messages";

describe("i18n helpers", () => {
  it("validates supported locales with English as default", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(SUPPORTED_LOCALES).toEqual(["en", "vi"]);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("vi")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale("")).toBe(false);
  });

  it("resolves preferred locale from stored value with fallback to en", () => {
    expect(resolvePreferredLocale("vi")).toBe("vi");
    expect(resolvePreferredLocale("en")).toBe("en");
    expect(resolvePreferredLocale("jp")).toBe("en");
    expect(resolvePreferredLocale(null)).toBe("en");
    expect(resolvePreferredLocale(undefined)).toBe("en");
  });

  it("builds locale-prefixed paths cleanly", () => {
    expect(localePath("en")).toBe("/en");
    expect(localePath("en", "/")).toBe("/en");
    expect(localePath("en", "#packs")).toBe("/en#packs");
    expect(localePath("en", "/#catalog")).toBe("/en#catalog");
    expect(localePath("vi", "/skills/gcloud")).toBe("/vi/skills/gcloud");
    expect(localePath("vi", "skills/gcloud")).toBe("/vi/skills/gcloud");
  });

  it("switches locale prefix while preserving nested paths", () => {
    expect(switchLocalePath("/en", "vi")).toBe("/vi");
    expect(switchLocalePath("/vi/", "en")).toBe("/en");
    expect(switchLocalePath("/en/skills/gcloud", "vi")).toBe(
      "/vi/skills/gcloud"
    );
    expect(switchLocalePath("/vi/skills/find-skills", "en")).toBe(
      "/en/skills/find-skills"
    );
    expect(switchLocalePath("/", "vi")).toBe("/vi");
    expect(switchLocalePath("/skills/gcloud", "vi")).toBe("/vi/skills/gcloud");
    expect(switchLocalePath("/fr/about", "en")).toBe("/en/fr/about");
  });
});

describe("messages dictionaries", () => {
  it("provides populated translations for both en and vi", () => {
    for (const locale of SUPPORTED_LOCALES) {
      const msg = getMessages(locale);
      expect(msg).toBe(MESSAGES[locale]);
      expect(msg.meta.defaultTitle.length).toBeGreaterThan(0);
      expect(msg.home.heroBadge.length).toBeGreaterThan(0);
      expect(msg.header.explore.length).toBeGreaterThan(0);
      expect(msg.stack.drawerTitle.length).toBeGreaterThan(0);
      expect(msg.notFound.title.length).toBeGreaterThan(0);
      expect(msg.catalog.showingCount(3, 12)).toContain("3");
      expect(msg.catalog.showingCount(3, 12)).toContain("12");
    }

    expect(getMessages("en").header.explore).not.toBe(
      getMessages("vi").header.explore
    );
  });
});

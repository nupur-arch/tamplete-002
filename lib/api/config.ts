import "server-only";
import { ARTICLE_PATH as PATH, SECTION_ENDPOINT as SECTIONS } from "@/lib/api/constants";

/**
 * Central CMS / news API config.
 * When the Postman collection arrives, swap only:
 * - API_BASE_URL
 * - TARGET_WEBSITE
 * Defaults keep the current working upstream until then.
 */
export const TARGET_WEBSITE =
  process.env.TARGET_WEBSITE ?? "esportenoritmo.com";

export function apiBaseUrl(): string {
  return (
    process.env.API_BASE_URL?.replace(/\/$/, "") ??
    "https://api.esportenoritmo.com"
  );
}

export function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK === "true";
}

/** Postman endpointAssignments.name → section slug */
export const SECTION_ENDPOINT = SECTIONS;
export const ARTICLE_PATH = PATH;

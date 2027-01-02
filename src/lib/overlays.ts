// The official overlays, read at build time from the catalog that
// tokio-app/overlays publishes with every release (format in its README).

export const OVERLAYS_REPO_URL = "https://github.com/tokio-app/overlays";
export const OVERLAYS_RELEASE_URL = `${OVERLAYS_REPO_URL}/releases/latest`;

const CATALOG_URL = `${OVERLAYS_REPO_URL}/releases/latest/download/overlays.json`;
// Zips and previews only come from that repo's releases.
const RELEASES_PREFIX = `${OVERLAYS_REPO_URL}/releases/download/`;

// The platforms Tokio connects to, in its order, with their own names
export const PLATFORMS = {
  tiktok: "TikTok",
  twitch: "Twitch",
  youtube: "YouTube",
  kick: "Kick",
} as const;
export type Platform = keyof typeof PLATFORMS;

export interface Overlay {
  /** Its folder name, and its path in Tokio's overlay URL. Never changes. */
  id: string;
  name: string;
  version: string;
  /** In English. */
  description: string;
  /** The description in the other languages, by language code. */
  translations: Record<string, string>;
  /** The zip and its size in bytes. */
  url: string;
  size: number;
  preview: string | null;
  /** Where it works, in PLATFORMS' order. */
  platforms: Platform[];
}

let cached: Promise<Overlay[] | null> | undefined;

/**
 * The official overlays, or null when the catalog can't be read. Fetched once
 * per build.
 */
export function getOverlays(): Promise<Overlay[] | null> {
  cached ??= fetchOverlays();
  return cached;
}

async function fetchOverlays(): Promise<Overlay[] | null> {
  try {
    const res = await fetch(CATALOG_URL, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
    const data: unknown = await res.json();
    // Schema 1 is the format this site reads. A new one renames or removes
    // fields, see the overlays repo's README.
    if (!isRecord(data) || data.schema !== 1 || !Array.isArray(data.overlays)) {
      throw new Error("it isn't a schema 1 catalog");
    }
    return data.overlays.filter(isOverlay).map((overlay) => ({
      id: overlay.id,
      name: overlay.name,
      version: overlay.version,
      description: overlay.description,
      // Catalogs published before them have none
      translations: overlay.translations ?? {},
      url: overlay.url,
      size: overlay.size,
      preview: isRelease(overlay.preview) ? overlay.preview : null,
      platforms: platformsOf(overlay.platforms),
    }));
  } catch (error) {
    console.warn(`[overlays] No overlay list: ${(error as Error).message}`);
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// Entries that can't be shown are left out.
function isOverlay(value: unknown): value is Overlay {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.id) &&
    typeof value.name === "string" &&
    typeof value.version === "string" &&
    typeof value.description === "string" &&
    (value.translations === undefined ||
      (isRecord(value.translations) &&
        Object.values(value.translations).every(
          (text) => typeof text === "string",
        ))) &&
    typeof value.size === "number" &&
    isRelease(value.url) &&
    (value.preview === null || typeof value.preview === "string") &&
    (value.platforms === undefined ||
      (Array.isArray(value.platforms) &&
        value.platforms.every((p) => typeof p === "string")))
  );
}

// A catalog without the field means every platform, as Tokio reads it, and
// a name this site doesn't know is left out.
function platformsOf(list: unknown): Platform[] {
  const all = Object.keys(PLATFORMS) as Platform[];
  return Array.isArray(list) ? all.filter((p) => list.includes(p)) : all;
}

function isRelease(url: unknown): url is string {
  return (
    typeof url === "string" &&
    URL.canParse(url) &&
    new URL(url).href.startsWith(RELEASES_PREFIX)
  );
}

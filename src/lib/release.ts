// Release info for the download links, read from GitHub at build time.

export const REPO = "tokio-app/tokio";
export const REPO_URL = `https://github.com/${REPO}`;
export const RELEASES_URL = `${REPO_URL}/releases`;
export const LATEST_RELEASE_URL = `${RELEASES_URL}/latest`;

// Tokio's game mods: Minecraft's jar and each mod game's zip, each game
// released on its own as <game>-v<version>. GTA's are in a repo of their own
const modsRepo = (game: ModGame) =>
  game === "sanandreas" ? "tokio-app/gta-mods" : "tokio-app/game-mods";

export type ModGame =
  | "minecraft"
  | "playrooms"
  | "ballpicker"
  | "peak"
  | "onemillioncoins"
  | "shredabillion"
  | "quadrillioncarrots"
  | "drinktheocean"
  | "howtofish"
  | "sanandreas";

export type OS = "windows" | "mac" | "linux";

export interface Download {
  os: OS;
  label: string;
  arch: string;
  /** Unknown when GitHub can't be reached. */
  file?: string;
  url: string;
  size?: number;
}

export interface Release {
  version: string;
  url: string;
  publishedAt: string;
  downloads: Download[];
}

type Source = Omit<Download, "url" | "file" | "size">;

// What each system downloads: the app's own packages. Their names carry the
// version, so they're matched by suffix; patterns follow `artifactName` in the
// app's electron-builder.yml. Keep in sync with the app's release workflow.
const DOWNLOADS: (Source & { pattern: RegExp })[] = [
  { os: "windows", label: "Windows", arch: "x64", pattern: /-setup\.exe$/ },
  {
    os: "mac",
    label: "macOS",
    arch: "Apple Silicon",
    pattern: /-mac-arm64\.zip$/,
  },
  { os: "mac", label: "macOS", arch: "Intel", pattern: /-mac-x64\.zip$/ },
  { os: "linux", label: "Linux", arch: "x64", pattern: /-x86_64\.AppImage$/ },
];

/**
 * Download links that work without the GitHub API: the latest release's page,
 * since the packages' names carry the version.
 */
export const FALLBACK_DOWNLOADS: Download[] = DOWNLOADS.map(
  ({ os, label, arch }) => ({ os, label, arch, url: LATEST_RELEASE_URL }),
);

interface GitHubAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

interface GitHubRelease {
  tag_name: string;
  html_url: string;
  published_at: string;
  draft?: boolean;
  prerelease?: boolean;
  assets: GitHubAsset[];
}

let cached: Promise<Release | null> | undefined;

/**
 * The latest published release, or null when GitHub can't be reached.
 * Fetched once per build. Uses GITHUB_TOKEN when set, to avoid rate limits in CI.
 */
export function getLatestRelease(): Promise<Release | null> {
  cached ??= fetchLatestRelease();
  return cached;
}

/** Tokio's newest versions, newest first; none when GitHub can't be reached. */
export async function getVersions(count: number): Promise<string[]> {
  try {
    const releases = await fetchGitHub<GitHubRelease[]>(
      `${REPO}/releases?per_page=${count}`,
    );
    return releases
      .filter((r) => !r.draft)
      .map((r) => r.tag_name.replace(/^v/, ""));
  } catch (error) {
    console.warn(`[release] No versions to list: ${(error as Error).message}`);
    return [];
  }
}

async function fetchGitHub<T>(path: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "tokio-website",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`https://api.github.com/repos/${path}`, {
    headers,
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
  return (await res.json()) as T;
}

export interface ModDownload {
  /** Unknown when GitHub can't be reached. */
  file?: string;
  url: string;
}

const modReleases = new Map<string, Promise<GitHubRelease[]>>();
const cachedMods = new Map<ModGame, Promise<ModDownload>>();

// The game's file in a release: Minecraft's jar (not the -sources one), or
// a mod game's zip
const modFile = (game: ModGame, release: GitHubRelease | undefined) =>
  release?.assets.find((a) =>
    game === "minecraft"
      ? a.name.endsWith(".jar") && !a.name.endsWith("-sources.jar")
      : a.name.endsWith(".zip"),
  );

// Compares dotted version numbers, so 0.10.0 comes after 0.9.1
const newer = (a: string, b: string) => {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  }
  return false;
};

/** A mods repo's releases, none when GitHub can't be reached. */
function releasesOf(repo: string): Promise<GitHubRelease[]> {
  let releases = modReleases.get(repo);
  if (!releases) {
    releases = fetchGitHub<GitHubRelease[]>(
      `${repo}/releases?per_page=100`,
    ).catch((error: Error) => {
      console.warn(`[release] No releases from ${repo}: ${error.message}`);
      return [];
    });
    modReleases.set(repo, releases);
  }
  return releases;
}

// The game's newest published release: GitHub's "latest" is the whole
// repo's, whichever game released last
const newestOf = (releases: GitHubRelease[], game: ModGame) =>
  releases
    .filter(
      (r) => !r.draft && !r.prerelease && r.tag_name.startsWith(`${game}-v`),
    )
    .reduce<GitHubRelease | undefined>(
      (best, r) =>
        !best ||
        newer(
          r.tag_name.slice(game.length + 2),
          best.tag_name.slice(game.length + 2),
        )
          ? r
          : best,
      undefined,
    );

/**
 * The file of a Tokio game mod's newest release, downloaded straight from the
 * docs: Minecraft's jar, or a mod game's zip. Its name carries the version, so
 * without the GitHub API it links to the game's releases instead. Fetched
 * once per build.
 */
export function getModDownload(
  game: ModGame = "minecraft",
): Promise<ModDownload> {
  let mod = cachedMods.get(game);
  if (!mod) {
    const repo = modsRepo(game);
    mod = releasesOf(repo)
      .then((releases) => {
        const file = modFile(game, newestOf(releases, game));
        if (!file) throw new Error(`no ${game} file in ${repo}`);
        return { file: file.name, url: file.browser_download_url };
      })
      .catch((error: Error) => {
        console.warn(`[release] Linking ${game}'s releases: ${error.message}`);
        return {
          url: `https://github.com/${repo}/releases?q=${game}&expanded=true`,
        };
      });
    cachedMods.set(game, mod);
  }
  return mod;
}

async function fetchLatestRelease(): Promise<Release | null> {
  try {
    const data = await fetchGitHub<GitHubRelease>(`${REPO}/releases/latest`);

    // A file missing from the release keeps its fallback link.
    const downloads = DOWNLOADS.map(({ pattern, ...source }, i) => {
      const asset = data.assets.find((a) => pattern.test(a.name));
      return asset
        ? {
            ...source,
            file: asset.name,
            url: asset.browser_download_url,
            size: asset.size,
          }
        : FALLBACK_DOWNLOADS[i];
    });

    return {
      version: data.tag_name.replace(/^v/, ""),
      url: data.html_url,
      publishedAt: data.published_at,
      downloads,
    };
  } catch (error) {
    console.warn(
      `[release] Using fallback download links: ${(error as Error).message}`,
    );
    return null;
  }
}

export function formatSize(bytes: number | undefined, locale: string): string {
  if (!bytes) return "";
  // Overlays weigh a few KB, the app's packages many MB.
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  const size = (bytes / 1024 / 1024).toLocaleString(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return `${size} MB`;
}

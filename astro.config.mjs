// @ts-check
import { defineConfig, sharpImageService } from "astro/config";
import starlight from "@astrojs/starlight";
import { DETECT_LANGUAGE } from "./src/i18n/detect.mjs";
import { LANGUAGES } from "./src/i18n/languages.mjs";

// The first language at the root, the others under /<code>/. Starlight writes
// Astro's i18n config from these, which sets Astro.currentLocale on every page.
const [root, ...others] = LANGUAGES;
const locales = {
  root: { label: root.name, lang: root.code },
  ...Object.fromEntries(
    others.map(({ code, name }) => [code, { label: name, lang: code }]),
  ),
};

// https://astro.build/config
export default defineConfig({
  // Custom domain on GitHub Pages, so no `base`. Must match public/CNAME.
  site: "https://tokio.ialfaro.com",
  trailingSlash: "always",
  // Pages that joined another one
  redirects: {
    "/docs/features/minecraft-steps": "/docs/features/games/minecraft/",
    "/es/docs/features/minecraft-steps": "/es/docs/features/games/minecraft/",
  },
  image: {
    // Lossless WebP keeps the app's screenshots pixel for pixel: lossy WebP
    // blurred their small text and dulled the rose. The overlay previews
    // are lossy AVIF instead (overlays.astro).
    service: sharpImageService({ webp: { lossless: true } }),
    // The overlay previews, from the overlays' releases (src/lib/overlays.ts).
    // GitHub redirects downloads to release-assets.githubusercontent.com, and
    // Astro checks every redirect against these.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "github.com",
        pathname: "/tokio-app/overlays/releases/download/**",
      },
      { protocol: "https", hostname: "*.githubusercontent.com" },
    ],
  },
  integrations: [
    // Starlight also generates the sitemap because `site` is set.
    starlight({
      title: "Tokio",
      description:
        "Make your live stream react to your viewers: text-to-speech, music requests, alerts, overlays, actions in Minecraft and other games, polls, giveaways and a countdown.",
      // 56 px for the 28 px header on 2x screens, and no alt: the title beside
      // it already says Tokio
      logo: { src: "./src/assets/logo.png", alt: "" },
      favicon: "/favicon.ico",
      locales,
      // After Starlight's canonical and hreflang links: see detect.mjs
      head: [{ tag: "script", content: DETECT_LANGUAGE }],
      customCss: [
        "@fontsource-variable/archivo/wdth.css",
        "./src/styles/tokens.css",
        "./src/styles/starlight.css",
      ],
      components: {
        // Dark only, like the rest of the site: no theme switch
        ThemeProvider: "./src/components/DarkOnly.astro",
        ThemeSelect: "./src/components/DarkOnly.astro",
        // The site header's globe menu, not a select
        LanguageSelect: "./src/components/LanguageMenu.astro",
        // Archivo preloaded, as on the site
        Head: "./src/components/DocsHead.astro",
        // The site header's Overlays, Download and About links
        SocialIcons: "./src/components/DocsLinks.astro",
      },
      expressiveCode: {
        // The plain frame for shell code too: the terminal frame draws
        // window dots.
        defaultProps: { frame: "code" },
        // Code blocks are panels
        styleOverrides: { borderRadius: "8px" },
      },
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/tokio-app/tokio",
        },
      ],
      editLink: {
        baseUrl: "https://github.com/tokio-app/website/edit/dev/",
      },
      lastUpdated: true,
      // Pages show their title in their language. Groups and links take a
      // `translations` per language. Starlight adds /<code> to the links.
      // Features and Tools follow the app's sidebar and its Tools page. A
      // `child` sits under the page above it (starlight.css): a group would
      // turn the parent into a heading that isn't a link.
      sidebar: [
        {
          label: "Getting started",
          translations: { es: "Primeros pasos", pt: "Primeiros passos" },
          items: [
            "docs",
            "docs/install",
            "docs/connect",
            "docs/guides/adding-an-overlay",
            "docs/features/profiles-and-settings",
          ],
        },
        {
          label: "Features",
          translations: { es: "Funciones", pt: "Recursos" },
          items: [
            "docs/features/overlays",
            "docs/features/overlay-studio",
            // Under Overlay Studio, its own name is enough, in every language
            {
              slug: "docs/features/overlay-studio-editor",
              label: "Editor",
              attrs: { class: "child" },
            },
            "docs/features/text-to-speech",
            "docs/features/alerts",
            "docs/features/music-requests",
            "docs/features/games",
            ...[
              "minecraft",
              "playrooms",
              "ball-picker",
              "peak",
              "one-million-coins",
              "shred-a-billion",
              "quadrillion-carrots",
              "drink-the-ocean",
              "how-to-fish",
              "gta-san-andreas",
            ].map((game) => ({
              slug: `docs/features/games/${game}`,
              attrs: { class: "child" },
            })),
            "docs/features/chat-commands",
            "docs/features/chat-translation",
            "docs/features/live-controls",
          ],
        },
        {
          label: "Tools",
          translations: { es: "Herramientas", pt: "Ferramentas" },
          items: [
            "docs/features/countdown-timer",
            "docs/features/polls",
            "docs/features/giveaways",
            "docs/features/wheel",
            "docs/features/coin-stats",
            "docs/features/fans",
          ],
        },
        {
          label: "Developers",
          translations: { es: "Desarrollo", pt: "Desenvolvimento" },
          items: [
            "docs/developers/building-an-overlay",
            "docs/developers/events",
            "docs/developers/control-api",
            "docs/developers/mcp",
            "docs/developers/building-from-source",
          ],
        },
        {
          label: "More",
          translations: { es: "Más", pt: "Mais" },
          items: [
            {
              label: "Overlays",
              translations: { es: "Overlays", pt: "Overlays" },
              link: "/overlays/",
            },
            {
              label: "Download",
              translations: { es: "Descargar", pt: "Baixar" },
              link: "/download/",
            },
            {
              label: "About and license",
              translations: {
                es: "Acerca de y licencia",
                pt: "Sobre e licença",
              },
              link: "/about/",
            },
          ],
        },
      ],
    }),
  ],
});

// Where the report page sends reports, and its Turnstile widget. While
// developing, a local API and Cloudflare's test key, which always passes.
export const REPORT_API = import.meta.env.DEV
  ? "http://localhost:8787/v1/reports"
  : "https://api.tokio.ialfaro.com/v1/reports";
export const TURNSTILE_KEY = import.meta.env.DEV
  ? "1x00000000000000000000AA"
  : "0x4AAAAAAHLSLY3HmmcC2uxS";

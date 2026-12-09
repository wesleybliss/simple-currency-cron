# AGENTS.md

## Project Overview
A simple currency converter. A Vercel cron syncs exchange rates from OpenExchangeRates.org to Cloudflare R2; the Next.js web app reads that public JSON and converts client-side.

## Tech Stack

### Core Framework
- **Next.js 15.2.8** - Minimal frontend plus one sync serverless function
- **Vercel** - Deployment platform and daily cron for rate publishing
- **Cloudflare R2** - Public rates JSON hosted at `grana.gammagamma.co`
- **Node.js (ES Modules)** - Project uses `"type": "module"` in package.json

### Dependencies
- **aws4fetch** - Signed uploads to Cloudflare R2
- **next** (15.2.8) - Framework for the web app and `/api/sync`

### External APIs
- **OpenExchangeRates.org** - Source for currency exchange rate data
  - Requires `OPEN_EXCHANGE_RATES_APP_ID` environment variable
- **Cloudflare R2** - Destination for published rates
  - Requires `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`
  - Optional: `R2_BUCKET_NAME` (default `grana`), `R2_RATES_PREFIX` (default `rates`)

## Project Structure

```
/api                 # Serverless endpoints
  /sync.ts           # Cron: fetch OER rates and publish to R2

/app                 # Next.js app directory
  /layout.tsx        # Root layout component
  /page.tsx          # Currency converter UI (fetches R2 JSON)

/bin
  /syncR2.ts         # Local CLI to publish rates to R2

/lib                 # Shared utilities and modules
  /api.ts            # Generic HTTP client class
  /currencies.ts     # Fetch + validate OER currency payloads
  /env.ts            # Environment variable validation
  /openExchangeRatesApi.ts  # Configured API client for OpenExchangeRates
  /r2.ts             # Cloudflare R2 upload helpers
  /rates.ts          # Public rates URL, fetch, and client-side convert
  /utils.ts          # Data validation utilities
```

## Architecture Patterns

### Rate Publishing
- Daily cron hits `GET/POST /api/sync` (09:00 UTC)
- Sync fetches OER currencies + latest rates, validates them, uploads `rates/currencies.json` to R2
- Optional `CRON_SECRET` bearer auth on `/api/sync`
- Local equivalent: `pnpm sync`

### Web App Conversion
- Frontend loads `https://grana.gammagamma.co/rates/currencies.json` (override with `NEXT_PUBLIC_RATES_URL`)
- Conversion is client-side using USD-based cross rates: `amount * (toRate / fromRate)`
- No Vercel KV or conversion API routes

### API Client Pattern
- Generic `Api` class in `lib/api.ts` provides HTTP methods (GET, POST, PUT, DELETE)
- OpenExchangeRates client is a singleton with auth token in headers

### Environment Variables
- Custom validation helpers: `str()`, `int()`, `bol()`, `optStr()`
- Throws errors for missing required vars, supports default values
- Centralized in `lib/env.ts` with structured exports

## Coding Style Guidelines

### Indentation & Formatting
- **4 spaces** for indentation (not tabs)
- No curly braces for single-statement blocks:
  ```javascript
  if (!fromCurrency)
      throw new Error(`Unknown currency: ${from}`)
  ```
- Opening braces on same line for multi-statement blocks:
  ```javascript
  if (!response.ok) {
      const text = await response.text().catch(() => '')
      throw new Error(`R2 PUT failed (${response.status}): ${text}`)
  }
  ```
- Empty lines before and after block boundaries for readability

### Import Style
- Use ES module imports: `import X from 'Y'`
- Import wildcard for modules with multiple exports when useful
- Always include `.ts` extension in relative imports for server/shared TypeScript modules

### Variable Declarations
- Prefer `const` by default, `let` when reassignment needed
- No `var` usage
- Descriptive variable names: `baseName`, `targetNames`, `exchangeRate`

### Function Definitions
- Arrow functions for exports: `export default async (req, res) => { ... }`
- Arrow functions for inline callbacks: `.map(it => it.toUpperCase())`
- Use `it` as conventional short variable name in map/filter callbacks
- Named exports for utilities: `export const readFactory = ...`

### Error Handling
- Try-catch blocks in API endpoints
- Return 500 status with `{ error: e.message }` for errors
- Console logging: `console.info()` for success, `console.error()` for errors, `console.warn()` for warnings
- Throw descriptive errors: `throw new Error('The baseUrl must be a string')`

### Async/Await
- Use `async/await` consistently (no raw promises)
- Await API calls directly without chaining

### Comments
- Use `// @todo` for future improvements
- Keep comments minimal, code should be self-documenting
- Multi-line comments use `/* ... */` for extended explanations

### Naming Conventions
- camelCase for variables and functions
- PascalCase for classes (e.g., `Api`)
- UPPER_SNAKE_CASE for environment variables
- Lowercase for API endpoint filenames

## Key Features

### Endpoints
- `GET|POST /api/sync` - Publish latest rates to Cloudflare R2 (cron + manual)

### Public Rates
- `GET https://grana.gammagamma.co/rates/currencies.json` - Currency list with USD rates

## Development Commands
```bash
pnpm start             # Start dev server on port 3002
pnpm sync              # Publish rates to R2 locally
pnpm run deploy        # Deploy to Vercel production
pnpm run adb:proxy     # Proxy localhost:3002 via adb for Android testing
```

## Environment Setup
Required environment variables:
- `OPEN_EXCHANGE_RATES_APP_ID` - API key for OpenExchangeRates.org
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` - Cloudflare R2 credentials

Optional:
- `R2_BUCKET_NAME` (default `grana`)
- `R2_RATES_PREFIX` (default `rates`)
- `CRON_SECRET` - Bearer token required by `/api/sync` when set
- `NEXT_PUBLIC_RATES_URL` - Override public rates JSON URL for the web app

Local development uses `.env.development.local` file.

## Testing Notes
- No test framework currently configured
- Rates payload includes `source` and `timestamp` fields
- Web app converts entirely in the browser after fetching the public JSON

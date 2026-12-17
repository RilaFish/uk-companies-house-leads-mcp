# UK Companies House KYB, Directors & Beneficial Owners MCP

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-rilafish-uk-companies-house-leads-mcp-715ac569/badge.svg)](https://www.tensorblock.co/mcp/servers/github-rilafish-uk-companies-house-leads-mcp-715ac569)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Apify Actor](https://img.shields.io/badge/Apify-rilafish%2Fuk--companies--house--leads--mcp-purple)](https://apify.com/rilafish/uk-companies-house-leads-mcp)
[![Glama MCP Server](https://glama.ai/mcp/servers/RilaFish/uk-companies-house-leads-mcp/badge)](https://glama.ai/mcp/servers/RilaFish/uk-companies-house-leads-mcp)

Zero-dependency Node.js CLI and stdio **Model Context Protocol (MCP)** server wrapping the hosted Apify Actor [`rilafish/uk-companies-house-leads-mcp`](https://apify.com/rilafish/uk-companies-house-leads-mcp).

Search and enrich official GOV.UK Companies House records by **exact company numbers**, **keywords**, **5-digit UK SIC codes**, **registered office location**, **company status**, **entity type**, or **incorporation date range** — returning active directors, beneficial owners (PSCs), overdue filing alerts, KYB compliance flags, and AI-ready Markdown dossiers without needing a Companies House API key.

![UK Companies House KYB, Directors and Beneficial Owners MCP Preview](https://rilafish.github.io/assets/previews/uk-companies-house-leads-mcp-preview.png)

## Quick Start

### 1. Hosted Apify MCP (Recommended — Zero Local Install)

Add to Claude Desktop, Cursor, Claude Code, or Windsurf (see [`mcp-config.example.json`](./mcp-config.example.json)):

```json
{
  "mcpServers": {
    "uk-companies-house": {
      "url": "https://mcp.apify.com/?actors=rilafish/uk-companies-house-leads-mcp",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

### 2. Local Stdio MCP Server (Zero Clone via `npx`)

```json
{
  "mcpServers": {
    "uk-companies-house-stdio": {
      "command": "npx",
      "args": ["-y", "github:RilaFish/uk-companies-house-leads-mcp", "--mcp"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

Or run directly via Docker:

```bash
docker build -t uk-companies-house-leads-mcp .
docker run -i --rm -e APIFY_TOKEN="YOUR_APIFY_TOKEN" uk-companies-house-leads-mcp
```

### 3. CLI Usage (Zero Clone via `npx`)

```bash
# Search active London fintech companies with directors & PSCs
APIFY_TOKEN="YOUR_APIFY_TOKEN" npx -y github:RilaFish/uk-companies-house-leads-mcp --name-includes fintech --location London --max-items 5 --markdown

# Instant KYB dossier lookup by UK company number
APIFY_TOKEN="YOUR_APIFY_TOKEN" npx -y github:RilaFish/uk-companies-house-leads-mcp --company-numbers 08480771,08804411

# Filter by multiple 5-digit UK SIC codes and export 1 flat row per director
APIFY_TOKEN="YOUR_APIFY_TOKEN" npx -y github:RilaFish/uk-companies-house-leads-mcp --sic 62012,62020 --types ltd,llp --one-row-per-director --max-items 25
```

See [`examples/fetch_uk_kyb_leads.mjs`](./examples/fetch_uk_kyb_leads.mjs) for a programmatic Node.js example.

## Available MCP Tools

| Tool | Description |
| --- | --- |
| `search_uk_companies_kyb` | Discover and enrich UK companies via direct `companyNumbers`, `searchQuery`, or advanced filters (`companyNameIncludes`, `companyStatus`, `sicCodes`, `registeredOfficeLocation`, `companyTypes`, `incorporationDateFrom`/`To`, `oneRowPerDirector`, `onlyNew`). |
| `lookup_uk_company_kyb` | Instant KYB compliance dossier lookup for one or more UK company numbers (Overview + active/all officers + individual & corporate PSCs + overdue filing flags + `markdownBrief`). |

## Transparent Pay-Per-Event Pricing

- **$0.003 / enriched UK company** (**$3.00 / 1,000 companies**) — includes Overview, Officers/Directors, Beneficial Owners (PSCs), KYB signals, and `markdownBrief`.
- **$0.00** on zero results, duplicates skipped via `onlyNew: true`, or failed lookups.
- **No per-director surcharge:** `oneRowPerDirector: true` outputs flat CRM rows at strictly 1 event per company.

## Testing

```bash
npm test
```

## Try Online on Glama

View this server on the [Glama MCP Directory](https://glama.ai/mcp/servers/RilaFish/uk-companies-house-leads-mcp) where you can:

- browse the server's tools and check its quality score
- test the server online using [MCP Inspector](https://glama.ai/mcp/inspector)

## Related B2B MCP Servers & Data Tools

| Product | Pricing | Apify Store | GitHub MCP Repo | Hosted MCP |
| --- | --- | --- | --- | --- |
| **US Federal Contracts & Grants MCP (SAM.gov + Grants.gov)** | `$2.50 / 1K opportunities` | [Apify Store](https://apify.com/rilafish/us-federal-contracts-grants-mcp) | [GitHub](https://github.com/RilaFish/us-federal-contracts-grants-mcp) | `https://mcp.apify.com/?actors=rilafish/us-federal-contracts-grants-mcp` |
| **Apple Podcasts Leads & Host Emails MCP** | `$4.00 / 1K verified leads` | [Apify Store](https://apify.com/rilafish/apple-podcasts-leads-mcp) | [GitHub](https://github.com/RilaFish/apple-podcasts-leads-mcp) | `https://mcp.apify.com/?actors=rilafish/apple-podcasts-leads-mcp` |
| **UK Companies House KYB, Directors & Beneficial Owners MCP** | `$3.00 / 1K enriched companies` | [Apify Store](https://apify.com/rilafish/uk-companies-house-leads-mcp) | [GitHub](https://github.com/RilaFish/uk-companies-house-leads-mcp) | `https://mcp.apify.com/?actors=rilafish/uk-companies-house-leads-mcp` |
| **Shopify App Store Scraper — Pricing, Emails & Reviews MCP** | `$3.50 / 1K records` | [Apify Store](https://apify.com/rilafish/shopify-app-store-leads-mcp) | [GitHub](https://github.com/RilaFish/shopify-app-store-leads-mcp) | `https://mcp.apify.com/?actors=rilafish/shopify-app-store-leads-mcp` |
| **Academic Research, PubMed, arXiv & OpenAlex Papers MCP** | `$2.00 / 1K papers` | [Apify Store](https://apify.com/rilafish/academic-research-papers-mcp) | [GitHub](https://github.com/RilaFish/academic-research-papers-mcp) | `https://mcp.apify.com/?actors=rilafish/academic-research-papers-mcp` |
| **Google Patents & Prior-Art Claims MCP** | `$5.00 / 1K patents` | [Apify Store](https://apify.com/rilafish/google-patents-prior-art-mcp) | [GitHub](https://github.com/RilaFish/google-patents-prior-art-mcp) | `https://mcp.apify.com/?actors=rilafish/google-patents-prior-art-mcp` |
| **SEC Form D Startup Funding & VC Deal Leads MCP** | `$4.00 / 1K filings` | [Apify Store](https://apify.com/rilafish/sec-form-d-funding-leads-mcp) | [GitHub](https://github.com/RilaFish/sec-form-d-funding-leads-mcp) | `https://mcp.apify.com/?tools=rilafish/sec-form-d-funding-leads-mcp` |

Explore all 7 RilaFish MCP servers and the interactive 1-click MCP config generator at **[rilafish.github.io](https://rilafish.github.io/)**.

## Links & License

- **GitHub Repository:** <https://github.com/RilaFish/uk-companies-house-leads-mcp>
- **Apify Store Actor:** <https://apify.com/rilafish/uk-companies-house-leads-mcp>
- **Hosted MCP Endpoint:** `https://mcp.apify.com/?actors=rilafish/uk-companies-house-leads-mcp`
- **License:** MIT — see [`LICENSE`](./LICENSE).

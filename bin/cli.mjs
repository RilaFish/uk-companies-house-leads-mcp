#!/usr/bin/env node
/**
 * UK Companies House KYB, Directors & Beneficial Owners CLI + Stdio MCP Server.
 *
 * Zero-dependency Node.js ESM wrapper around the hosted Apify Actor:
 * https://apify.com/rilafish/uk-companies-house-leads-mcp
 *
 * Usage:
 *   node bin/cli.mjs --help
 *   node bin/cli.mjs --mcp
 *   APIFY_TOKEN="YOUR_APIFY_TOKEN" node bin/cli.mjs --name-includes fintech --location London --max-items 5
 *   APIFY_TOKEN="YOUR_APIFY_TOKEN" node bin/cli.mjs --company-numbers 08480771,08804411
 */

import readline from 'node:readline';
import { pathToFileURL } from 'node:url';

export const SERVER_NAME = 'uk-companies-house-leads-mcp';
export const SERVER_VERSION = '1.0.0';
export const DEFAULT_PROTOCOL_VERSION = '2024-11-05';
export const DEFAULT_ACTOR_ID = 'rilafish~uk-companies-house-leads-mcp';
export const APIFY_BASE_URL = 'https://api.apify.com/v2';

export const TOOL_DEFINITIONS = [
    {
        name: 'search_uk_companies_kyb',
        description:
            'Discover and enrich UK companies from official GOV.UK Companies House data by exact company numbers, keyword search, or advanced filters (SIC codes, registered office location, company status, entity type, incorporation date range). Returns active directors, beneficial owners (PSCs), overdue filing signals, and token-efficient Markdown KYB briefs.',
        inputSchema: {
            type: 'object',
            properties: {
                companyNumbers: {
                    type: 'array',
                    items: { type: 'string' },
                    description:
                        'Specific UK company numbers or Companies House URLs (e.g. ["08480771", "08804411", "SC123456"]).',
                },
                searchQuery: {
                    type: 'string',
                    description: 'Keyword search query across UK company names (e.g. "stripe").',
                },
                companyNameIncludes: {
                    type: 'string',
                    description: 'Advanced filter: company name includes phrase (e.g. "fintech").',
                },
                companyNameExcludes: {
                    type: 'string',
                    description: 'Advanced filter: company name excludes phrase (e.g. "holdings").',
                },
                companyStatus: {
                    type: 'array',
                    items: { type: 'string' },
                    default: ['active'],
                    description:
                        'Company status values (e.g. ["active"], ["dissolved"], ["liquidation"]).',
                },
                sicCodes: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'One or more 5-digit UK SIC codes (e.g. ["62012", "62020"]).',
                },
                registeredOfficeLocation: {
                    type: 'string',
                    description: 'Registered office city, street, or postcode (e.g. "London", "EC2V").',
                },
                companyTypes: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Legal entity types (e.g. ["ltd", "llp", "plc"]).',
                },
                incorporationDateFrom: {
                    type: 'string',
                    description: 'Minimum incorporation date in YYYY-MM-DD format.',
                },
                incorporationDateTo: {
                    type: 'string',
                    description: 'Maximum incorporation date in YYYY-MM-DD format.',
                },
                maxItems: {
                    type: 'integer',
                    default: 10,
                    minimum: 1,
                    maximum: 1000,
                    description: 'Maximum number of UK companies to enrich.',
                },
                includeOfficers: {
                    type: 'boolean',
                    default: true,
                    description: 'Include directors and officers from /officers.',
                },
                activeOfficersOnly: {
                    type: 'boolean',
                    default: true,
                    description: 'Keep only currently active officers.',
                },
                includePSCs: {
                    type: 'boolean',
                    default: true,
                    description: 'Include beneficial owners (PSCs) and PSC statements.',
                },
                oneRowPerDirector: {
                    type: 'boolean',
                    default: false,
                    description: 'Emit one flat row per director while billing strictly per company.',
                },
                onlyNew: {
                    type: 'boolean',
                    default: false,
                    description: 'Skip companies delivered in earlier runs using persistent stateStoreName.',
                },
                stateStoreName: {
                    type: 'string',
                    default: 'companies-house-seen-v1',
                    description: 'Deduplication Key-Value Store state identifier when onlyNew=true.',
                },
            },
        },
    },
    {
        name: 'lookup_uk_company_kyb',
        description:
            'Perform an instant KYB dossier lookup for one or more specific UK company numbers (returns company status, filing compliance, active directors, beneficial owners / PSCs, and Markdown brief).',
        inputSchema: {
            type: 'object',
            required: ['companyNumbers'],
            properties: {
                companyNumbers: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'UK company numbers to inspect (e.g. ["08480771", "09784587"]).',
                },
                activeOfficersOnly: {
                    type: 'boolean',
                    default: true,
                },
                includePSCs: {
                    type: 'boolean',
                    default: true,
                },
            },
        },
    },
];

export function printHelp() {
    console.log(`UK Companies House KYB, Directors & Beneficial Owners MCP / CLI (${SERVER_VERSION})
Hosted Apify Actor: https://apify.com/rilafish/uk-companies-house-leads-mcp

USAGE:
  uk-companies-house-mcp --mcp                         Start stdio MCP server (JSON-RPC 2.0)
  uk-companies-house-mcp [options]                     Run live UK Companies House query via Apify API

OPTIONS:
  --company-numbers <csv>     Comma-separated UK company numbers (e.g. 08480771,08804411)
  --search <query>            Keyword search across company names
  --name-includes <text>      Advanced filter: company name includes
  --name-excludes <text>      Advanced filter: company name excludes
  --status <csv>              Company status list (default: active)
  --sic <csv>                 5-digit UK SIC codes (e.g. 62012,62020)
  --location <text>           Registered office location (e.g. London)
  --types <csv>               Company types (e.g. ltd,llp,plc)
  --from <YYYY-MM-DD>         Incorporation date from
  --to <YYYY-MM-DD>           Incorporation date to
  --max-items <n>             Max companies to enrich (default: 10)
  --all-officers              Include resigned officers too (default: active only)
  --no-officers               Skip /officers enrichment
  --no-pscs                   Skip beneficial owners (PSCs) enrichment
  --one-row-per-director      Emit one flat row per director
  --only-new                  Skip companies seen in earlier runs
  --state-store-name <name>   Deduplication state identifier (default: companies-house-seen-v1)
  --markdown                  Print markdownBrief summaries instead of raw JSON
  --help, -h                  Show this help

ENVIRONMENT:
  APIFY_TOKEN                 Required Apify API token (https://console.apify.com/settings/integrations)
  APIFY_ACTOR_ID              Optional override (default: ${DEFAULT_ACTOR_ID})
`);
}

function splitCsv(val) {
    return String(val || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
}

export function parseCliArgs(argv) {
    const opts = {
        mcp: false,
        help: false,
        markdown: false,
        input: {
            includeOfficers: true,
            activeOfficersOnly: true,
            includePSCs: true,
            oneRowPerDirector: false,
            onlyNew: false,
            maxItems: 10,
        },
    };

    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        const next = () => {
            i += 1;
            return argv[i];
        };

        switch (arg) {
            case '--mcp':
                opts.mcp = true;
                break;
            case '--help':
            case '-h':
                opts.help = true;
                break;
            case '--markdown':
                opts.markdown = true;
                break;
            case '--company-numbers':
                opts.input.companyNumbers = splitCsv(next());
                break;
            case '--search':
                opts.input.searchQuery = next();
                break;
            case '--name-includes':
                opts.input.companyNameIncludes = next();
                break;
            case '--name-excludes':
                opts.input.companyNameExcludes = next();
                break;
            case '--status':
                opts.input.companyStatus = splitCsv(next()).map((s) => s.toLowerCase());
                break;
            case '--sic':
                opts.input.sicCodes = splitCsv(next());
                break;
            case '--location':
                opts.input.registeredOfficeLocation = next();
                break;
            case '--types':
                opts.input.companyTypes = splitCsv(next()).map((s) => s.toLowerCase());
                break;
            case '--from':
                opts.input.incorporationDateFrom = next();
                break;
            case '--to':
                opts.input.incorporationDateTo = next();
                break;
            case '--max-items':
                opts.input.maxItems = Math.max(1, Number(next()) || 10);
                break;
            case '--all-officers':
                opts.input.activeOfficersOnly = false;
                break;
            case '--no-officers':
                opts.input.includeOfficers = false;
                break;
            case '--no-pscs':
                opts.input.includePSCs = false;
                break;
            case '--one-row-per-director':
                opts.input.oneRowPerDirector = true;
                break;
            case '--only-new':
                opts.input.onlyNew = true;
                break;
            case '--state-store-name':
            case '--state-key':
                opts.input.stateStoreName = next();
                break;
            default:
                break;
        }
    }

    return opts;
}

export async function runApifyActor(actorInput, options = {}) {
    const token = options.token ?? process.env.APIFY_TOKEN;
    const actorId = options.actorId ?? process.env.APIFY_ACTOR_ID ?? DEFAULT_ACTOR_ID;
    const fetchImpl = options.fetchImpl ?? globalThis.fetch;

    if (!token) {
        throw new Error(
            'Missing APIFY_TOKEN environment variable. Get your token at https://console.apify.com/settings/integrations',
        );
    }

    const endpoint = `${APIFY_BASE_URL}/acts/${encodeURIComponent(actorId)}/run-sync-get-dataset-items?token=${encodeURIComponent(token)}&format=json&clean=true`;
    const response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(actorInput),
    });

    if (!response.ok) {
        const body = await response.text().catch(() => '');
        throw new Error(`Apify API error (HTTP ${response.status}): ${body.slice(0, 300)}`);
    }

    return await response.json();
}

export async function handleJsonRpcMessage(message, options = {}) {
    const { id, method, params = {} } = message || {};

    if (method === 'initialize') {
        return {
            jsonrpc: '2.0',
            id,
            result: {
                protocolVersion: params.protocolVersion || DEFAULT_PROTOCOL_VERSION,
                capabilities: { tools: {} },
                serverInfo: {
                    name: SERVER_NAME,
                    version: SERVER_VERSION,
                },
            },
        };
    }

    if (method === 'notifications/initialized') {
        return null;
    }

    if (method === 'ping') {
        return { jsonrpc: '2.0', id, result: {} };
    }

    if (method === 'tools/list') {
        return {
            jsonrpc: '2.0',
            id,
            result: { tools: TOOL_DEFINITIONS },
        };
    }

    if (method === 'tools/call') {
        const toolName = params.name;
        const args = params.arguments || {};
        const invokeActor = options.runApifyActorImpl ?? runApifyActor;

        if (toolName !== 'search_uk_companies_kyb' && toolName !== 'lookup_uk_company_kyb') {
            return {
                jsonrpc: '2.0',
                id,
                error: { code: -32601, message: `Unknown tool: ${toolName}` },
            };
        }

        try {
            const actorInput =
                toolName === 'lookup_uk_company_kyb'
                    ? {
                          companyNumbers: Array.isArray(args.companyNumbers)
                              ? args.companyNumbers
                              : [],
                          maxItems: Math.max(1, (args.companyNumbers || []).length || 10),
                          includeOfficers: true,
                          activeOfficersOnly: args.activeOfficersOnly !== false,
                          includePSCs: args.includePSCs !== false,
                      }
                    : args;

            const items = await invokeActor(actorInput, options);
            const list = Array.isArray(items) ? items : [];
            const markdownSummary = list
                .map((item) => item?.markdownBrief)
                .filter(Boolean)
                .join('\n\n---\n\n');

            return {
                jsonrpc: '2.0',
                id,
                result: {
                    content: [
                        {
                            type: 'text',
                            text:
                                markdownSummary ||
                                JSON.stringify(list, null, 2),
                        },
                    ],
                    structuredContent: {
                        count: list.length,
                        companies: list,
                    },
                },
            };
        } catch (err) {
            return {
                jsonrpc: '2.0',
                id,
                result: {
                    isError: true,
                    content: [{ type: 'text', text: `Error: ${err.message}` }],
                },
            };
        }
    }

    return {
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
    };
}

function startStdioMcpServer() {
    const rl = readline.createInterface({
        input: process.stdin,
        terminal: false,
    });

    rl.on('line', async (line) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        let msg;
        try {
            msg = JSON.parse(trimmed);
        } catch {
            process.stdout.write(
                `${JSON.stringify({
                    jsonrpc: '2.0',
                    id: null,
                    error: { code: -32700, message: 'Parse error' },
                })}\n`,
            );
            return;
        }

        const response = await handleJsonRpcMessage(msg);
        if (response) {
            process.stdout.write(`${JSON.stringify(response)}\n`);
        }
    });
}

async function main() {
    const opts = parseCliArgs(process.argv.slice(2));
    if (opts.help) {
        printHelp();
        return;
    }
    if (opts.mcp) {
        startStdioMcpServer();
        return;
    }

    const items = await runApifyActor(opts.input);
    if (opts.markdown && Array.isArray(items)) {
        for (const item of items) {
            if (item?.markdownBrief) {
                console.log(item.markdownBrief);
                console.log('\n---\n');
            }
        }
    } else {
        console.log(JSON.stringify(items, null, 2));
    }
}

const isDirectRun =
    Boolean(process.argv[1]) &&
    import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
    main().catch((err) => {
        console.error(err.message);
        process.exit(1);
    });
}

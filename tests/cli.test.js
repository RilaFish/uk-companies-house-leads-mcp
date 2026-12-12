import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
    handleJsonRpcMessage,
    parseCliArgs,
    SERVER_NAME,
    TOOL_DEFINITIONS,
} from '../bin/cli.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.resolve(__dirname, '../bin/cli.mjs');

describe('companion-mcp-github UK Companies House CLI & MCP Server', () => {
    it('prints help text with --help', async () => {
        const output = await new Promise((resolve, reject) => {
            const child = spawn(process.execPath, [CLI_PATH, '--help'], {
                stdio: ['ignore', 'pipe', 'pipe'],
            });
            let stdout = '';
            child.stdout.on('data', (chunk) => {
                stdout += chunk.toString('utf8');
            });
            child.on('error', reject);
            child.on('close', (code) => {
                assert.equal(code, 0);
                resolve(stdout);
            });
        });

        assert.match(output, /UK Companies House KYB/);
        assert.match(output, /--mcp/);
        assert.match(output, /--sic/);
        assert.match(output, /rilafish\/uk-companies-house-leads-mcp/);
    });

    it('parses CLI flags cleanly', () => {
        const parsed = parseCliArgs([
            '--name-includes',
            'fintech',
            '--location',
            'London',
            '--sic',
            '62012,62020',
            '--types',
            'ltd,llp',
            '--status',
            'active',
            '--from',
            '2024-01-01',
            '--max-items',
            '15',
            '--one-row-per-director',
            '--only-new',
        ]);

        assert.equal(parsed.input.companyNameIncludes, 'fintech');
        assert.equal(parsed.input.registeredOfficeLocation, 'London');
        assert.deepEqual(parsed.input.sicCodes, ['62012', '62020']);
        assert.deepEqual(parsed.input.companyTypes, ['ltd', 'llp']);
        assert.deepEqual(parsed.input.companyStatus, ['active']);
        assert.equal(parsed.input.incorporationDateFrom, '2024-01-01');
        assert.equal(parsed.input.maxItems, 15);
        assert.equal(parsed.input.oneRowPerDirector, true);
        assert.equal(parsed.input.onlyNew, true);
        assert.equal(parsed.input.activeOfficersOnly, true);
    });

    it('handles MCP initialize, tools/list, and tools/call JSON-RPC messages', async () => {
        const initRes = await handleJsonRpcMessage({
            jsonrpc: '2.0',
            id: 1,
            method: 'initialize',
            params: { protocolVersion: '2024-11-05' },
        });
        assert.equal(initRes.result.serverInfo.name, SERVER_NAME);
        assert.equal(initRes.result.protocolVersion, '2024-11-05');

        const listRes = await handleJsonRpcMessage({
            jsonrpc: '2.0',
            id: 2,
            method: 'tools/list',
        });
        assert.equal(listRes.result.tools.length, TOOL_DEFINITIONS.length);
        assert.equal(listRes.result.tools[0].name, 'search_uk_companies_kyb');
        assert.equal(listRes.result.tools[1].name, 'lookup_uk_company_kyb');

        const mockCompanies = [
            {
                companyNumber: '08804411',
                companyName: 'REVOLUT LTD',
                markdownBrief: '### REVOLUT LTD (08804411)\n**Status:** Active',
            },
        ];

        const callRes = await handleJsonRpcMessage(
            {
                jsonrpc: '2.0',
                id: 3,
                method: 'tools/call',
                params: {
                    name: 'lookup_uk_company_kyb',
                    arguments: { companyNumbers: ['08804411'] },
                },
            },
            {
                runApifyActorImpl: async (input) => {
                    assert.deepEqual(input.companyNumbers, ['08804411']);
                    return mockCompanies;
                },
            },
        );

        assert.equal(callRes.result.isError, undefined);
        assert.match(callRes.result.content[0].text, /REVOLUT LTD/);
        assert.equal(callRes.result.structuredContent.count, 1);
    });
});

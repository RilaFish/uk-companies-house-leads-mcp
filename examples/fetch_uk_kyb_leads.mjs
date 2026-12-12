/**
 * Example: Fetch active London fintech UK companies with directors & beneficial owners (PSCs)
 * via the hosted Apify Actor `rilafish/uk-companies-house-leads-mcp`.
 *
 * Usage:
 *   APIFY_TOKEN="YOUR_APIFY_TOKEN" node examples/fetch_uk_kyb_leads.mjs
 */

import { runApifyActor } from '../bin/cli.mjs';

const companies = await runApifyActor({
    companyNameIncludes: 'fintech',
    companyStatus: ['active'],
    registeredOfficeLocation: 'London',
    maxItems: 5,
    includeOfficers: true,
    activeOfficersOnly: true,
    includePSCs: true,
});

for (const c of companies) {
    console.log(`${c.companyNumber} | ${c.companyName} | Director: ${c.primaryDirectorName || 'N/A'} | PSC: ${c.primaryBeneficialOwner || 'N/A'}`);
}

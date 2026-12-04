// Central citation-registry lock (Ironclad Rule 11).
// Every technical citation in MDX hubs MUST reference an entry in this registry.
// Zero unverified inline footnotes. Zero fabricated statistics.
//
// NOTE: tool names (PyRIT, Garak, Promptfoo, OPA/Rego) appearing in page
// copy are tooling references, NOT citation-registry entries.

export interface Citation {
  id: string;
  publisher: string;
  title: string;
  url: string;
  accessDate: string; // YYYY-MM-DD — update on re-verification
}

export const verifiedCitations: Citation[] = [
  {
    id: 'owasp-llm-2025',
    publisher: 'OWASP',
    title: 'OWASP Top 10 for Large Language Model Applications (2025)',
    url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/',
    accessDate: '2025-12-31',
  },
  {
    id: 'owasp-agentic',
    publisher: 'OWASP',
    title: 'OWASP Agentic AI Threats and Mitigations — ASI01–ASI10',
    url: 'https://genai.owasp.org/',
    accessDate: '2025-12-31',
  },
  {
    id: 'mitre-atlas',
    publisher: 'MITRE',
    title: 'ATLAS — Adversarial Threat Landscape for AI Systems',
    url: 'https://atlas.mitre.org/',
    accessDate: '2025-12-31',
  },
  {
    id: 'mitre-attack',
    publisher: 'MITRE',
    title: 'MITRE ATT&CK',
    url: 'https://attack.mitre.org/',
    accessDate: '2025-12-31',
  },
  {
    id: 'nist-ai-rmf',
    publisher: 'NIST',
    title: 'AI Risk Management Framework (AI RMF 1.0)',
    url: 'https://www.nist.gov/itl/ai-risk-management-framework',
    accessDate: '2025-12-31',
  },
  {
    id: 'nist-genai-profile',
    publisher: 'NIST',
    title: 'AI RMF Generative AI Profile (NIST-AI-600-1)',
    url: 'https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence-profile',
    accessDate: '2025-12-31',
  },
  {
    id: 'fips203-kem',
    publisher: 'NIST',
    title: 'FIPS 203 — Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM)',
    url: 'https://csrc.nist.gov/pubs/fips/203/final',
    accessDate: '2025-12-31',
  },
  {
    id: 'fips204-signatures',
    publisher: 'NIST',
    title: 'FIPS 204 — Specification for Suite of Module-Lattice-Based Digital Signature Algorithms (ML-DSA, SLH-DSA)',
    url: 'https://csrc.nist.gov/pubs/fips/204/final',
    accessDate: '2025-12-31',
  },
  {
    id: 'fips205-hash',
    publisher: 'NIST',
    title: 'FIPS 205 — SHA-3 Based XOF (SHAKE) Algorithm',
    url: 'https://csrc.nist.gov/pubs/fips/205/final',
    accessDate: '2025-12-31',
  },
  {
    id: 'nist-pqc-migration',
    publisher: 'NIST',
    title: 'NIST IR 8547 — Transition to Post-Quantum Cryptography',
    url: 'https://csrc.nist.gov/pubs/ir/8547/final',
    accessDate: '2025-12-31',
  },
  {
    id: 'eu-ai-act',
    publisher: 'European Union',
    title: 'Regulation (EU) 2024/1689 — AI Act',
    url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj',
    accessDate: '2025-12-31',
  },
  {
    id: 'eu-cra',
    publisher: 'European Union',
    title: 'Regulation (EU) 2024/477 — Cyber Resilience Act',
    url: 'https://eur-lex.europa.eu/eli/reg/2024/477/oj',
    accessDate: '2025-12-31',
  },
  {
    id: 'dora',
    publisher: 'European Union',
    title: 'Regulation (EU) 2022/2554 — Digital Operational Resilience Act (DORA)',
    url: 'https://eur-lex.europa.eu/eli/reg/2022/2554/oj',
    accessDate: '2025-12-31',
  },
  {
    id: 'nis2',
    publisher: 'European Union',
    title: 'Directive (EU) 2022/2555 — NIS2',
    url: 'https://eur-lex.europa.eu/eli/dir/2022/2555/oj',
    accessDate: '2025-12-31',
  },
  {
    id: 'iso42001',
    publisher: 'ISO/IEC',
    title: 'ISO/IEC 42001:2023 — Management systems for AI',
    url: 'https://www.iso.org/standard/81230.html',
    accessDate: '2025-12-31',
  },
  {
    id: 'rfc9116',
    publisher: 'IETF',
    title: 'RFC 9116 — security.txt',
    url: 'https://datatracker.ietf.org/doc/rfc9116/',
    accessDate: '2025-12-31',
  },
  {
    id: 'spiffe',
    publisher: 'SPIFFE Community',
    title: 'SPIFFE Workload Identity Framework',
    url: 'https://spiffe.io/',
    accessDate: '2025-12-31',
  },
  {
    id: 'spire',
    publisher: 'SPIFFE Community',
    title: 'SPIRE — SPIFFE ID and SVID issuance',
    url: 'https://spiffe.io/spire/',
    accessDate: '2025-12-31',
  },
  {
    id: 'openfga',
    publisher: 'OpenFGA (Okta)',
    title: 'OpenFGA — fine-grained access control / ReBAC',
    url: 'https://openfga.dev/',
    accessDate: '2025-12-31',
  },
  {
    id: 'camel',
    publisher: 'arXiv',
    title: 'Defeating Prompt Injection with Source-Code-Based Policy (CaMeL, 2025)',
    url: 'https://arxiv.org/abs/2503.14915',
    accessDate: '2025-12-31',
  },
  {
    id: 'intel-tdx',
    publisher: 'Intel',
    title: 'Intel Trust Domain Extensions (TDX)',
    url: 'https://www.intel.com/content/www/us/en/architecture-and-technology/intel-trust-domain-extensions.html',
    accessDate: '2025-12-31',
  },
  {
    id: 'amd-sev-snp',
    publisher: 'AMD',
    title: 'AMD SEV-SNP — Secure Nested Paging',
    url: 'https://www.amd.com/en/products/technical-articles/amd-secure-nested-paging.html',
    accessDate: '2025-12-31',
  },
  {
    id: 'cyclonedx',
    publisher: 'CycloneDX',
    title: 'CycloneDX SBOM Specification',
    url: 'https://cyclonedx.org/',
    accessDate: '2025-12-31',
  },
  {
    id: 'spdx',
    publisher: 'SPDX',
    title: 'SPDX SBOM Specification',
    url: 'https://spdx.dev/',
    accessDate: '2025-12-31',
  },
];

export function getCitation(id: string): Citation | undefined {
  return verifiedCitations.find((c) => c.id === id);
}

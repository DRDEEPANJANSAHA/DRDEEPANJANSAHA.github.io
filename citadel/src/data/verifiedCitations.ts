// verifiedCitations.ts — single source of truth for all framework references
// Every citation in the citadel site resolves to an entry here.
// Zero unverified claims. Zero vendor brochures as primary citations.

export interface Citation {
  id: string;
  title: string;
  publisher: string;
  year: number;
  url: string;
  type: 'standard' | 'framework' | 'advisory' | 'academic' | 'registry';
  notes?: string;
}

export const citations: Citation[] = [
  // === NIST ===
  {
    id: 'NIST-AI-RMF-1.0',
    title: 'AI Risk Management Framework',
    publisher: 'NIST',
    year: 2023,
    url: 'https://www.nist.gov/itl/ai-risk-management-framework',
    type: 'framework',
    notes: 'Primary AI risk management framework. Govern, Map, Measure, Manage.',
  },
  {
    id: 'NIST-FIPS-203',
    title: 'FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism Standard',
    publisher: 'NIST',
    year: 2024,
    url: 'https://csrc.nist.gov/publications/detail/fips/203/final',
    type: 'standard',
    notes: 'ML-KEM. Post-quantum key encapsulation.',
  },
  {
    id: 'NIST-FIPS-204',
    title: 'FIPS 204: Module-Lattice-Based Digital Signature Standard',
    publisher: 'NIST',
    year: 2024,
    url: 'https://csrc.nist.gov/publications/detail/fips/204/final',
    type: 'standard',
    notes: 'ML-DSA. Post-quantum digital signatures.',
  },
  {
    id: 'NIST-FIPS-205',
    title: 'FIPS 205: Stateless Hash-Based Digital Signature Standard',
    publisher: 'NIST',
    year: 2024,
    url: 'https://csrc.nist.gov/publications/detail/fips/205/final',
    type: 'standard',
    notes: 'SLH-DSA. Post-quantum hash-based signatures.',
  },
  {
    id: 'NIST-IR-8547',
    title: 'NIST IR 8547: Transition to Post-Quantum Cryptography',
    publisher: 'NIST',
    year: 2024,
    url: 'https://csrc.nist.gov/publications/detail/nistir/8547/final',
    type: 'standard',
    notes: 'Detailed transition guidance for PQC migration.',
  },
  {
    id: 'NIST-SP-800-207',
    title: 'NIST SP 800-207: Zero Trust Architecture',
    publisher: 'NIST',
    year: 2020,
    url: 'https://csrc.nist.gov/publications/detail/sp/800-207/final',
    type: 'standard',
    notes: 'Zero trust implementation guide.',
  },
  {
    id: 'NIST-CSF-2.0',
    title: 'NIST Cybersecurity Framework 2.0',
    publisher: 'NIST',
    year: 2024,
    url: 'https://www.nist.gov/cyberframework',
    type: 'framework',
    notes: 'Core cybersecurity framework. Identify, Protect, Detect, Respond, Recover, Govern.',
  },
  // === OWASP ===
  {
    id: 'OWASP-LLM-TOP10-2025',
    title: 'OWASP Top 10 for Large Language Model Applications',
    publisher: 'OWASP Foundation',
    year: 2025,
    url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/',
    type: 'framework',
    notes: 'Primary LLM application security framework.',
  },
  {
    id: 'OWASP-AGENTIC-ASI',
    title: 'OWASP Agentic AI Security Incident Taxonomy (ASI01–ASI10)',
    publisher: 'OWASP Foundation',
    year: 2025,
    url: 'https://owasp.org/www-project-agentic-ai/',
    type: 'framework',
    notes: 'Ten agentic AI attack vectors: goal hijacking, tool poisoning, memory corruption, multi-agent collusion, resource exhaustion, output manipulation, privilege escalation, data exfiltration, sandbox escape, supply-chain compromise.',
  },
  {
    id: 'OWASP-ASVS-4.0',
    title: 'OWASP Application Security Verification Standard 4.0',
    publisher: 'OWASP Foundation',
    year: 2023,
    url: 'https://owasp.org/www-project-application-security-verification-standard/',
    type: 'standard',
    notes: 'Application security verification standard.',
  },
  // === MITRE ===
  {
    id: 'MITRE-ATTACK',
    title: 'MITRE ATT&CK — Adversarial Tactics, Techniques, and Common Knowledge',
    publisher: 'MITRE Corporation',
    year: 2025,
    url: 'https://attack.mitre.org/',
    type: 'framework',
    notes: 'Enterprise ATT&CK matrix. Traditional attack surface.',
  },
  {
    id: 'MITRE-ATLAS',
    title: 'MITRE ATLAS — Adversarial Threat Landscape for AI Systems',
    publisher: 'MITRE Corporation',
    year: 2024,
    url: 'https://atlas.mitre.org/',
    type: 'framework',
    notes: 'AI/ML-specific attack techniques. Complements ATT&CK.',
  },
  // === SPIFFE ===
  {
    id: 'SPIFFE-SPEC',
    title: 'SPIFFE Specification',
    publisher: 'SPIFFE.io',
    year: 2024,
    url: 'https://github.com/spiffe/spiffe/tree/main/standards',
    type: 'standard',
    notes: 'Secure Production Identity Framework for Everyone.',
  },
  {
    id: 'SPIRE',
    title: 'SPIRE — SPIFFE Runtime Environment',
    publisher: 'SPIFFE.io',
    year: 2024,
    url: 'https://spiffe.io/docs/spire/',
    type: 'framework',
    notes: 'Production SPIFFE implementation.',
  },
  // === OpenFGA ===
  {
    id: 'OpenFGA',
    title: 'OpenFGA — Fine-Grained Authorization',
    publisher: 'OpenFGA',
    year: 2024,
    url: 'https://openfga.dev/',
    type: 'framework',
    notes: 'Relationship-based access control (ReBAC).',
  },
  // === EU ===
  {
    id: 'EU-AI-ACT',
    title: 'EU AI Act — Regulation (EU) 2024/1689',
    publisher: 'European Parliament and Council',
    year: 2024,
    url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj',
    type: 'standard',
    notes: 'Risk-tiered AI regulation. High-risk systems require conformity assessment.',
  },
  {
    id: 'EU-CRA',
    title: 'EU Cyber Resilience Act — Regulation (EU) 2024/2847',
    publisher: 'European Parliament and Council',
    year: 2024,
    url: 'https://eur-lex.europa.eu/eli/reg/2024/2847/oj',
    type: 'standard',
    notes: 'Essential requirements for digital products with security implications.',
  },
  {
    id: 'DORA',
    title: 'DORA — Regulation (EU) 2022/2554',
    publisher: 'European Parliament and Council',
    year: 2022,
    url: 'https://eur-lex.europa.eu/eli/reg/2022/2554/oj',
    type: 'standard',
    notes: 'Digital Operational Resilience Act. Financial entities ICT risk management.',
  },
  {
    id: 'NIS2',
    title: 'NIS2 Directive — Directive (EU) 2022/2555',
    publisher: 'European Parliament and Council',
    year: 2022,
    url: 'https://eur-lex.europa.eu/eli/dir/2022/2555/oj',
    type: 'standard',
    notes: 'Security requirements for essential and important entities.',
  },
  // === ISO ===
  {
    id: 'ISO-27001',
    title: 'ISO/IEC 27001:2022 — Information Security Management',
    publisher: 'ISO',
    year: 2022,
    url: 'https://www.iso.org/standard/75652.html',
    type: 'standard',
    notes: 'ISMS requirements.',
  },
  {
    id: 'ISO-42001',
    title: 'ISO/IEC 42001:2023 — AI Management System',
    publisher: 'ISO',
    year: 2023,
    url: 'https://www.iso.org/standard/81230.html',
    type: 'standard',
    notes: 'AI management system requirements.',
  },
  // === MCP / A2A ===
  {
    id: 'MCP-SPEC',
    title: 'Model Context Protocol Specification',
    publisher: 'Anthropic',
    year: 2024,
    url: 'https://modelcontextprotocol.io/',
    type: 'standard',
    notes: 'MCP tool description schema, permission model, side-effect declaration format.',
  },
  {
    id: 'A2A-PROTOCOL',
    title: 'Agent-to-Agent (A2A) Protocol',
    publisher: 'Google',
    year: 2025,
    url: 'https://a2a-protocol.org/',
    type: 'standard',
    notes: 'Inter-agent communication protocol.',
  },
  // === Academic ===
  {
    id: 'WILSON-1927',
    title: 'Wilson, E.B. (1927). Probable Inference, the Law of Succession, and Statistical Inference.',
    publisher: 'Journal of the American Statistical Association',
    year: 1927,
    url: 'https://doi.org/10.1080/01621459.1927.10502953',
    type: 'academic',
    notes: 'Wilson score confidence interval. Used for residual risk measurement.',
  },
  {
    id: 'CCC-WHITEPAPER',
    title: 'Conditional Containment Calculus — Formal Specification v2.0',
    publisher: 'Dr. Deepanjan Saha',
    year: 2025,
    url: 'https://drdeepanjansaha.github.io/citadel/standard/',
    type: 'advisory',
    notes: 'CC BY-SA 4.0. Conditional attack-path DAG replacing independent-layer multiplication.',
  },
];

export function getCitation(id: string): Citation | undefined {
  return citations.find((c) => c.id === id);
}

export function getCitationsByType(type: Citation['type']): Citation[] {
  return citations.filter((c) => c.type === type);
}

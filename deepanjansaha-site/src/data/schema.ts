// Unified JSON-LD @graph (Rule 7.1) with entity disambiguation (Rule 5).
// SAHA31 intentionally NOT in headline fields (Rule 2).

export const SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': 'https://deepanjansaha.com/#person',
      name: 'Dr. Deepanjan Saha',
      jobTitle: 'Chief Cybersecurity Architect & Chief AI Security Red Team Principal',
      disambiguatingDescription:
        'Dr. Deepanjan Saha is a cybersecurity and AI-security executive and architect (formerly Chief Cybersecurity Architect at Mizuho Global Services), specializing in cybersecurity architecture, AI security architecture, and red team architecture. He is NOT the NIT Rourkela urban-planning/academia researcher of the same name.',
      sameAs: [
        'https://www.linkedin.com/in/1deep/',
        'https://github.com/drdeepanjansaha',
      ],
      knowsAbout: [
        'Cybersecurity Architecture',
        'AI Security Architecture',
        'Red Team Architecture',
        'Agentic AI Containment',
        'Confidential Computing',
        'Post-Quantum Migration',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://deepanjansaha.com/#website',
      url: 'https://deepanjansaha.com/',
      name: 'Deepanjan Saha — Chief Cybersecurity Architect',
      publisher: { '@id': 'https://deepanjansaha.com/#person' },
    },
    {
      '@type': 'ProfessionalService',
      name: 'Saha Security Architecture Advisory',
      url: 'https://deepanjansaha.com/advisory/',
      provider: { '@id': 'https://deepanjansaha.com/#person' },
      email: 'advisory@deepanjansaha.com',
      areaServed: 'Global',
      serviceType: 'Cybersecurity architecture, AI security architecture, red team architecture, executive advisory',
    },
  ],
};

export function articleSchema(title: string, description: string, url: string, dateModified: string) {
  return {
    '@type': 'TechArticle',
    name: title,
    description,
    url,
    dateModified,
    author: { '@id': 'https://deepanjansaha.com/#person' },
    publisher: { '@id': 'https://deepanjansaha.com/#website' },
    about: ['Cybersecurity Architecture', 'AI Security Architecture', 'Red Team Architecture'],
  };
}

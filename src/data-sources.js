/**
 * Curated local datasets and free, zero-auth, CORS-enabled public APIs
 * that work directly with <el-autocomplete url="..." query-param="..." label-key="..." value-key="...">.
 */
export const DATA_SOURCES = [
  {
    id: 'github-repos',
    name: 'GitHub Repositories',
    kind: 'remote',
    badge: 'Live API',
    description: 'Search public GitHub repositories in real time (zero auth required).',
    url: 'https://api.github.com/search/repositories',
    queryParam: 'q',
    labelKey: 'full_name',
    valueKey: 'html_url',
    keywords: ['github repo', 'github repos', 'repositories', 'repos'],
    examplePrompt: 'add multiselect for github repos',
  },
  {
    id: 'github-users',
    name: 'GitHub Users',
    kind: 'remote',
    badge: 'Live API',
    description: 'Search GitHub user accounts by handle.',
    url: 'https://api.github.com/search/users',
    queryParam: 'q',
    labelKey: 'login',
    valueKey: 'login',
    keywords: ['github user', 'github users', 'developers', 'handles'],
    examplePrompt: 'add multiselect for github users',
  },
  {
    id: 'jsonplaceholder-users',
    name: 'Directory Users (JSONPlaceholder)',
    kind: 'remote',
    badge: 'Live API',
    description: 'Sample team directory returning name & email.',
    url: 'https://jsonplaceholder.typicode.com/users',
    queryParam: 'q',
    labelKey: 'name',
    valueKey: 'email',
    keywords: ['users', 'directory', 'people', 'team members', 'employees'],
    examplePrompt: 'add multiselect for users',
  },
  {
    id: 'rick-morty',
    name: 'Rick & Morty Characters',
    kind: 'remote',
    badge: 'Live API',
    description: 'Fast public character search API (great for testing live autocomplete).',
    url: 'https://rickandmortyapi.com/api/character/',
    queryParam: 'name',
    labelKey: 'name',
    valueKey: 'id',
    keywords: ['characters', 'rick and morty', 'rick'],
    examplePrompt: 'add multiselect for characters',
  },
  {
    id: 'countries',
    name: 'Countries',
    kind: 'local',
    badge: 'Built-in',
    description: 'Common countries list for instant offline filtering & typeahead.',
    options: ['Argentina', 'Australia', 'Brazil', 'Cameroon', 'Canada', 'France', 'Germany', 'India', 'Japan', 'Mexico', 'Spain', 'United Kingdom', 'United States'],
    keywords: ['countries', 'country'],
    examplePrompt: 'add multiselect for countries',
  },
  {
    id: 'tech-stack',
    name: 'Tech Stack & Frameworks',
    kind: 'local',
    badge: 'Built-in',
    description: 'Popular frontend, backend, and platform technologies.',
    options: ['Web Components', 'TypeScript', 'React', 'Vue', 'Svelte', 'Node.js', 'Rust', 'Python', 'PostgreSQL', 'Docker', 'Tailwind CSS', 'Vite'],
    keywords: ['tech stack', 'skills', 'technologies', 'frameworks', 'stack'],
    examplePrompt: 'add multiselect for tech stack',
  },
  {
    id: 'departments',
    name: 'Company Departments',
    kind: 'local',
    badge: 'Built-in',
    description: 'Standard organizational teams for routing intake forms.',
    options: ['Engineering', 'Design', 'Product', 'Security', 'Finance', 'Legal', 'Sales', 'Customer Success'],
    keywords: ['departments', 'department', 'teams'],
    examplePrompt: 'add multiselect for departments',
  },
];

export function matchDataSource(text) {
  const lower = String(text || '').toLowerCase();
  return DATA_SOURCES.find((ds) => ds.keywords.some((kw) => lower.includes(kw))) || null;
}

export const workspaceGroups = [
  { label: 'Workspace', modules: [{ id: 'overview', label: 'Visão geral' }, { id: 'projects', label: 'Projetos' }] },
  { label: 'Criação', modules: [{ id: 'editor', label: 'Visual Studio' }, { id: 'content', label: 'Content Studio' }, { id: 'assets', label: 'Biblioteca' }] },
  { label: 'Inteligência', modules: [{ id: 'seo', label: 'SEO & GEO' }, { id: 'tracking', label: 'Tracking & UTM' }, { id: 'analytics', label: 'Analytics' }, { id: 'copilot', label: 'Copilot IA' }] },
  { label: 'Conversão', modules: [{ id: 'forms', label: 'Formulários' }, { id: 'leads', label: 'Leads & CRM' }] },
  { label: 'Infraestrutura', modules: [{ id: 'publish', label: 'Publicação' }, { id: 'domains', label: 'Domínios' }, { id: 'integrations', label: 'Integrações' }, { id: 'team', label: 'Equipe' }, { id: 'settings', label: 'Configurações' }] },
] as const;
export type WorkspaceModule = typeof workspaceGroups[number]['modules'][number]['id'];
export const workspaceModules = workspaceGroups.flatMap(group => [...group.modules]);

export type AppRoute = 'home' | 'projects' | 'experience' | 'skills' | 'about';

export function parseRouteFromPathname(pathname: string): AppRoute {
  const normalized = pathname.trim().toLowerCase().replace(/\/+$/, '') || '/';
  if (normalized === '/projects' || normalized === '/selected-work') {
    return 'projects';
  }
  if (normalized === '/experience' || normalized === '/archive') {
    return 'experience';
  }
  if (normalized === '/skills') {
    return 'skills';
  }
  if (normalized === '/about') {
    return 'about';
  }
  return 'home';
}

export function getRoutePathname(route: AppRoute): string {
  if (route === 'projects') {
    return '/projects';
  }
  if (route === 'experience') {
    return '/experience';
  }
  if (route === 'skills') {
    return '/skills';
  }
  if (route === 'about') {
    return '/about';
  }
  return '/';
}

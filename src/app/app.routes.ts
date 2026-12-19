import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'home',
    loadComponent: () => import('./user-management/home/home').then((m) => m.Home),
    data: { breadcrumbs: [{ label: 'Home', url: '/home' }] },
  },
  {
    path: 'user-management',
    loadComponent: () =>
      import('./user-management/user-management').then((m) => m.UserManagement),
    data: {
      breadcrumbs: [
        { label: 'Home', url: '/home' },
        { label: 'User management', url: '/user-management' },
      ],
    },
  },
  { path: '**', redirectTo: 'home' },
];

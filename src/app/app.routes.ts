import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'home',
    loadComponent: () => import('./user-management/home/home').then((m) => m.Home),
    data: { breadcrumbs: [{ label: 'Home', url: '/home' }] },
  },
  {
    path: 'user-management/roles',
    loadComponent: () => import('./user-management/roles/roles').then((m) => m.Roles),
    data: {
      breadcrumbs: [
        { label: 'Home', url: '/home' },
        { label: 'User management', url: '/user-management/users' },
        { label: 'Roles' },
      ],
    },
  },
  {
    path: 'user-management/status',
    loadComponent: () => import('./user-management/status/status').then((m) => m.Status),
    data: {
      breadcrumbs: [
        { label: 'Home', url: '/home' },
        { label: 'User management', url: '/user-management/users' },
        { label: 'Status' },
      ],
    },
  },
  {
    path: 'user-management',
    loadComponent: () =>
      import('./user-management/user-management').then((m) => m.UserManagement),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'users' },
      {
        path: 'users',
        loadComponent: () =>
          import('./user-management/user-list/user-list').then((m) => m.UserList),
        data: {
          breadcrumbs: [
            { label: 'Home', url: '/home' },
            { label: 'User management', url: '/user-management/users' },
            { label: 'Users' },
          ],
        },
      },
      {
        path: 'about',
        loadComponent: () =>
          import('./user-management/about/about').then((m) => m.About),
        data: {
          breadcrumbs: [
            { label: 'Home', url: '/home' },
            { label: 'User management', url: '/user-management/users' },
            { label: 'About' },
          ],
        },
      },
    ],
  },
  { path: '**', redirectTo: 'home' },
];

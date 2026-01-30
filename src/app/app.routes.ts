import { Routes } from '@angular/router';
import { LayoutComponent } from '../components/layout/layout.component';
import {
  authGuard,
  negAuthGuard,
} from '../components/authentication/guard/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./../components/dashboard/dashboard.component').then(
            (c) => c.DashboardComponent
          ),
      },
      {
        path: 'assistance-requests',
        loadComponent: () =>
          import(
            '../components/assistance-manager/assistance-requests/assistance-requests.component'
          ).then((c) => c.AssistanceRequestsComponent),
      },
      {
        path: 'assistance-requests/:id',
        loadComponent: () =>
          import(
            '../components/assistance-manager/assistance-request-details/assistance-request-details.component'
          ).then((c) => c.AssistanceRequestDetailsComponent),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('../components/user-manager/users/users.component').then(
            (c) => c.UsersComponent
          ),
      },
      {
        path: 'users/:id',
        loadComponent: () =>
          import(
            '../components/user-manager/user-details/user-details.component'
          ).then((c) => c.UserDetailsComponent),
      },
      {
        path: '',
        redirectTo: 'users',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: 'login',
    canActivate: [negAuthGuard],
    loadComponent: () =>
      import('./../components/authentication/login/login.component').then(
        (c) => c.LoginComponent
      ),
  },
  {
    path: 'onboarding',
    loadComponent: () =>
      import('./../components/onboarding/onboarding.component').then(
        (c) => c.OnboardingComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: 'restricted',
    loadComponent: () =>
      import('./../shared/components/unauthorized/unauthorized.component').then(
        (c) => c.UnauthorizedComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: '**',
    redirectTo: '',
    pathMatch: 'full',
  },
];

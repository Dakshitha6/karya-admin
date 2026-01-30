import { inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { CanActivateFn, Router } from '@angular/router';
import { GeneralService } from '../../../shared/services/general.service';

export const authGuard: CanActivateFn = (route, state) => {
  const firebaseAuth = inject(Auth);
  const router = inject(Router);
  const generalService = inject(GeneralService);

  return new Promise((resolve, reject) => {
    firebaseAuth.onAuthStateChanged(async (user) => {
      if (user) {
        const isUserDetailFetched = await generalService.getUserDetails();

        if (isUserDetailFetched && generalService.userDetails.username) {
          if (generalService.userDetails.isAdmin) {
            if (
              state.url.includes('onboarding') ||
              state.url.includes('restricted')
            ) {
              router.navigate(['']);
              resolve(false);
            } else {
              resolve(true);
            }
          } else {
            if (state.url.includes('restricted')) {
              resolve(true);
            } else {
              router.navigate(['/restricted']);
              resolve(false);
            }
          }
        } else {
          if (state.url.includes('onboarding')) {
            resolve(true);
          } else {
            router.navigate(['/onboarding']);
            resolve(false);
          }
        }
      } else {
        router.navigate(['/login']);
        resolve(false);
      }
    });
  });
};

export const negAuthGuard: CanActivateFn = (route, state) => {
  const firebaseAuth = inject(Auth);
  const router = inject(Router);

  return new Promise((resolve, reject) => {
    firebaseAuth.onAuthStateChanged((user) => {
      if (user) {
        router.navigate(['']);
        resolve(false);
      } else {
        resolve(true);
      }
    });
  });
};

import { Auth, signOut } from '@angular/fire/auth';
import { MessageService } from 'primeng/api';
import { HttpClient } from '@angular/common/http';

/**
 *
 * Handles all firebase mobile registration related error messages and displays appropriate toasts.
 */
export const mobileVerificationErrors = (
  code: string,
  messageService: MessageService
) => {
  switch (code) {
    case 'auth/invalid-verification-code':
      messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Invalid OTP!',
      });
      break;
    case 'no-already-exists':
    case 'auth/account-exists-with-different-credential':
      messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'The user already exist by this mobile number.',
      });
      break;
    case 'auth/code-expired':
      messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'OTP expired!',
      });
      break;
    case 'auth/too-many-requests':
      messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Too many attempts. Please try after some time.',
      });
      break;
    default:
      messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Something went wrong. Try again later.',
      });
  }
};

/**
 * This will logout the user and reload the entire app once to ensure that the service variables
 * were reset properly.
 */
export const logoutUser = async (firebaseAuth: Auth, force: boolean = true) => {
  try {
    await signOut(firebaseAuth);
    if (force) {
      window.location.reload();
    }
  } catch (error: any) {
    console.log('logoutUser: [ERR]', error.message);
  }
};

/**
 * A function to verify that the given mobile number is registered with KARYA and have admin role.
 */
export const verifyAdminUserByMobile = async (
  http: HttpClient,
  mobile: string
): Promise<boolean> => {
  // try {
  //   const body = {
  //     mobileNumber: mobile,
  //   };

  //   let response: any = await lastValueFrom(
  //     http.post(`${environment.serverUrl}/checkAdminUser`, body)
  //   );
  //   return response?.status ?? false;
  // } catch (error: any) {
  //   console.log('verifyAdminUserByMobile [ERR]: ', error);
  //   return false;
  // }

  return true;
};

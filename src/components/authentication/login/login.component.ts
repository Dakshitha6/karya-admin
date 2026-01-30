import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GeneralService } from '../../../shared/services/general.service';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { Auth, signInWithEmailAndPassword } from '@angular/fire/auth';
import { ToastService } from '../../../shared/services/toast.service';
import { Router } from '@angular/router';
import { logoutUser } from '../../../shared/functions/authentication.function';

const PRIMENG = [InputTextModule, ButtonModule];
const CORE = [FormsModule];
// const COMP: [] = [];
// const SHARED: [] = [];

@Component({
  selector: 'login',
  standalone: true,
  imports: [...CORE, ...PRIMENG],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  isFormSubmitted: boolean = false;
  isUserNotAllowedToLogin: boolean = false;

  email: string = '';
  password: string = '';
  isEmailLoginLoading: boolean = false;

  constructor(
    private generalService: GeneralService,
    private firebaseAuth: Auth,
    private toast: ToastService,
    private router: Router
  ) {
    /// Hiding the splash screen loader.
    this.generalService.setLoadingState(true);
  }

  async loginWithEmailPassword() {
    try {
      this.isFormSubmitted = true;
      this.isEmailLoginLoading = true;
      this.isUserNotAllowedToLogin = false;

      if (!this.email || !this.password) return;

      await signInWithEmailAndPassword(this.firebaseAuth, this.email, this.password);

      const ok = await this.generalService.getUserDetails();
      if (!ok || !this.generalService.userDetails?.isAdmin) {
        this.toast.messageService?.add({
          severity: 'error',
          summary: 'Access denied',
          detail: 'This account is not allowed to access the admin portal.',
        });
        // Force reload clears cached state in services
        await logoutUser(this.firebaseAuth, true);
        return;
      }

      this.toast.messageService?.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Logged in successfully',
      });

      this.router.navigate(['']);
    } catch (error: any) {
      console.log('loginWithEmailPassword [ERR]: ', error);
      // Keep error messaging simple for now; Firebase error codes are varied.
      this.toast.messageService?.add({
        severity: 'error',
        summary: 'Login failed',
        detail: error?.message ?? 'Unable to login.',
      });
    } finally {
      this.isEmailLoginLoading = false;
    }
  }
}

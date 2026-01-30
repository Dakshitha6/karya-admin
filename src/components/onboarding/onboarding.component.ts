import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { logoutUser } from '../../shared/functions/authentication.function';
import { Auth } from '@angular/fire/auth';
import { GeneralService } from '../../shared/services/general.service';

const PRIMENG = [ButtonModule];

@Component({
  selector: 'onboarding',
  standalone: true,
  imports: [...PRIMENG],
  templateUrl: './onboarding.component.html',
  styleUrl: './onboarding.component.scss',
})
export class OnboardingComponent {
  constructor(
    private firebaseAuth: Auth,
    private generalService: GeneralService
  ) {
    /// Hiding the splash screen loader.
    this.generalService.setLoadingState(true);
  }
  async onClickLogout() {
    await logoutUser(this.firebaseAuth);
  }
}

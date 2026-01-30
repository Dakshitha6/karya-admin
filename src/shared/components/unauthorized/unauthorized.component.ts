import { Component } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { GeneralService } from '../../services/general.service';
import { logoutUser } from '../../functions/authentication.function';
import { ButtonModule } from 'primeng/button';

const PRIMENG = [ButtonModule];

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [...PRIMENG],
  templateUrl: './unauthorized.component.html',
  styleUrl: './unauthorized.component.scss',
})
export class UnauthorizedComponent {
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

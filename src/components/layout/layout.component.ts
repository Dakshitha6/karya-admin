import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { GeneralService } from '../../shared/services/general.service';
import { Auth } from '@angular/fire/auth';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { logoutUser } from '../../shared/functions/authentication.function';
import { UserIF } from '../../shared/interfaces/users.interface';
import { getAvatarLetters } from '../../shared/functions/helper.function';

const PRIMENG = [
  ButtonModule,
  MenuModule,
  AvatarModule,
  BadgeModule,
  ConfirmDialogModule,
];
const CORE = [RouterOutlet];
@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [...CORE, ...PRIMENG],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
  providers: [ConfirmationService],
})
export class LayoutComponent implements OnInit {
  mainMenu: MenuItem[] | undefined;
  userDetails: UserIF;

  avatarText: string = '';
  constructor(
    private generalService: GeneralService,
    private firebaseAuth: Auth,
    private confirmationService: ConfirmationService
  ) {
    this.userDetails = this.generalService.userDetails;

    this.generalService.userDetails$.subscribe((userData) => {
      this.userDetails = userData;
      this.avatarText = getAvatarLetters(this.userDetails.username!);
    });
    this.generalService.setLoadingState(true); /// Hiding the splash screen loader.
  }

  ngOnInit(): void {
    this.mainMenu = [
      {
        label: 'Dashboard',
        icon: 'pi pi-fw pi-th-large',
        routerLink: ['/dashboard'],
        routerLinkActiveOptions: '{ exact: true }',
      },
      {
        label: 'Requests',
        icon: 'pi pi-fw pi-tags',
        routerLink: ['/assistance-requests'],
        routerLinkActiveOptions: '{ exact: true }',
      },
      {
        label: 'Users',
        icon: 'pi pi-fw pi-users',
        routerLink: ['/users'],
        routerLinkActiveOptions: '{ exact: true }',
      },
    ];
  }

  async onClickLogout(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure that you want to logout?',
      header: 'Logout',
      icon: 'pi pi-exclamation-triangle',
      acceptIcon: 'none',
      rejectIcon: 'none',
      rejectButtonStyleClass: 'p-button-text',
      accept: async () => {
        await logoutUser(this.firebaseAuth);
      },
      reject: () => {},
    });
  }
}

import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { environment } from '../environments/environment';
import { Auth, connectAuthEmulator } from '@angular/fire/auth';
import { ToastModule } from 'primeng/toast';
import { GeneralService } from '../shared/services/general.service';
import { AppLoaderComponent } from '../shared/components/app-loader/app-loader.component';
import { MessageService } from 'primeng/api';
import { ToastService } from '../shared/services/toast.service';
import { Title } from '@angular/platform-browser';

const PRIMENG = [ToastModule];
const CORE = [RouterOutlet];
const COMP = [AppLoaderComponent];

@Component({
  selector: 'app-root',
  standalone: true,
  providers: [MessageService],
  imports: [...CORE, ...PRIMENG, ...COMP],
  template: `
    <p-toast />
    @if(!isLoaded){
    <app-loader></app-loader>
    }
    <router-outlet></router-outlet>
  `,
})
export class AppComponent {
  isLoaded: boolean = false;
  constructor(
    firebaseAuth: Auth,
    generalService: GeneralService,
    toast: ToastService,
    messageService: MessageService,
    titleService: Title
  ) {
    toast.messageService = messageService;

    if (environment.useEmulators) {
      connectAuthEmulator(firebaseAuth, 'http://127.0.0.1:9099');
    }
    titleService.setTitle(
      `Karya Admin v(${generalService.applicationVersion})`
    );

    this.clearFirebaseWarningTag();

    generalService.onApplicationLoaded.subscribe((value) => {
      // This setTimeout is required in order to prevent the unexpected value changes on component life cycle hook.
      // more info -> https://angular.io/errors/NG0100
      setTimeout(() => {
        this.isLoaded = value;
      }, 0);
    });
  }

  // This function will remove the `Firebase Emulator Mode` banner from the DOM.
  clearFirebaseWarningTag() {
    const firebaseWarningTag = document.querySelector(
      '.firebase-emulator-warning'
    ) as HTMLElement;

    if (firebaseWarningTag) {
      firebaseWarningTag.remove();
    }
  }
}

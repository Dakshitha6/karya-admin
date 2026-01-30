import { CommonModule } from '@angular/common';
import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { Router } from '@angular/router';
import { getAvatarLetters } from '@root/src/shared/functions/helper.function';
import { UserIF } from '@root/src/shared/interfaces/users.interface';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';

const PRIMENG = [CardModule, AvatarModule, ButtonModule];
const CORE = [CommonModule];

@Component({
  selector: 'user-basic-info',
  standalone: true,
  imports: [...CORE, ...PRIMENG],
  templateUrl: './user-basic-info.component.html',
  styleUrl: './user-basic-info.component.scss',
})
export class UserBasicInfoComponent implements OnChanges {
  @Input() userDetails?: UserIF | null;
  @Input() linkUser?: boolean = false;

  avatarText: string = '';

  constructor(private router: Router) {}

  ngOnChanges(changes: SimpleChanges): void {
    this.avatarText = getAvatarLetters(this.userDetails?.username ?? 'UN');
  }

  goToUserDetails() {
    this.router.navigate([`/users/${this.userDetails?.uid}`]);
  }
}

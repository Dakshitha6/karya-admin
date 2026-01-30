import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { UserIF } from '../interfaces/users.interface';
import { getUserDetailsAPI } from '../apis/user.api';
import { HttpService } from './http.service';

import { version } from '@root/package.json';

@Injectable({
  providedIn: 'root',
})
export class GeneralService {
  onApplicationLoaded: Subject<boolean> = new Subject<boolean>();
  applicationVersion: string = version;
  isUserDetailsFetched: boolean = false;

  private userDetailsSubject: BehaviorSubject<UserIF> =
    new BehaviorSubject<UserIF>({});

  public userDetails$: Observable<UserIF> =
    this.userDetailsSubject.asObservable();

  get userDetails(): UserIF {
    return this.userDetailsSubject.getValue();
  }

  constructor(private httpService: HttpService) {}

  /** Stop the splash screen loader.*/
  setLoadingState(state: boolean) {
    this.onApplicationLoaded.next(state);
  }

  updateUserDetailsSubject(newUserInfo: UserIF) {
    this.userDetailsSubject.next(newUserInfo);
  }

  async getUserDetails() {
    if (this.isUserDetailsFetched) return true;

    let result = await getUserDetailsAPI(this.httpService);
    if (result) {
      this.isUserDetailsFetched = true;
      this.updateUserDetailsSubject(result);
      return true;
    }
    return false;
  }
}

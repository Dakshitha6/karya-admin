import { Injectable } from '@angular/core';
import { UserIF } from '../interfaces/users.interface';
import { getAllUsersAPI, getUserDetailsAPI } from '../apis/user.api';
import { HttpService } from './http.service';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  usersList: UserIF[] = [];

  constructor(private httpService: HttpService) {}

  async updateUsersCache(uids: (string | undefined)[]) {
    const availableUIDs = new Set(this.usersList.map((u) => u.uid));

    const newUIDsToFetch = uids.filter((uid) => !availableUIDs.has(uid));

    if (newUIDsToFetch.length > 0) {
      let result = await getAllUsersAPI({
        httpService: this.httpService,
        filters: { uid: newUIDsToFetch },
      });

      this.usersList.push(...(result?.users ?? []));
    }
  }

  async getUserFromCache(uid: string | undefined | null) {
    if (!uid) return null;

    const user = this.usersList.find((u) => u.uid == uid);

    if (user) return user;

    const result = await getUserDetailsAPI(this.httpService, uid);
    if (result) {
      this.usersList.push(result);
    }
    return result;
  }
}

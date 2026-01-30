import { Pipe, PipeTransform } from '@angular/core';
import { GeneralService } from '../services/general.service';
import { UserService } from '../services/user.service';
import { getDateFromObjectId } from '../functions/helper.function';

@Pipe({
  name: 'user',
  standalone: true,
})
export class UserPipe implements PipeTransform {
  constructor(private userService: UserService) {}

  async transform(
    value: string | null | undefined,
    arg: string
  ): Promise<string> {
    if (!value || !arg) return '-';

    const user = await this.userService.getUserFromCache(value);

    if (!user) return '-';

    switch (arg) {
      case 'username':
        return user?.username ?? '-';
      case 'email':
        return user?.primaryEmail ?? '-';
      case 'mobile':
        return user?.primaryMobile ?? '-';
      case 'profession':
        return user?.profession ?? '-';
      case 'joinedDate':
        return getDateFromObjectId(user?._id!);

      default:
        return '-';
    }
  }
}

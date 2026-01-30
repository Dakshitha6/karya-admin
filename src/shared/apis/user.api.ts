import { HttpParams } from '@angular/common/http';
import {
  UserFilterIF,
  UserIF,
  UsersListIF,
} from '../interfaces/users.interface';
import { HttpService } from '../services/http.service';

export const getUserDetailsAPI = async (
  httpService: HttpService,
  uid?: string
): Promise<UserIF | null> => {
  try {
    let params = new HttpParams();
    if (uid) {
      params = params.set('uid', uid);
    }
    let res: any = await httpService.get('getUser', params);

    if (res.status) {
      return res.payload;
    } else {
      throw new Error(res.data);
    }
  } catch (err) {
    console.log('getUserDetailsAPI [ERR]: ', err);
    return null;
  }
};

export const getAllUsersAPI = async ({
  httpService,
  page,
  count,
  filters,
  search,
}: {
  httpService: HttpService;
  page?: number;
  count?: number;
  filters?: UserFilterIF;
  search?: string;
}): Promise<UsersListIF | null> => {
  try {
    let params = new HttpParams();

    if (page) {
      params = params.set('page', page);
    }
    if (count) {
      params = params.set('count', count);
    }
    if (search) {
      params = params.set('search', search);
    }
    if (filters) {
      params = params.set('filter', JSON.stringify(filters));
    }
    let res: any = await httpService.get('getAllUsers', params);

    if (res.status) {
      return res.payload;
    } else {
      throw new Error(res.data);
    }
  } catch (err) {
    console.log('getAllUsersAPI [ERR]: ', err);
    return null;
  }
};

export const updateUserDetailsAPI = async (
  httpService: HttpService,
  updatedUserDetails: UserIF,
  uid?: string
): Promise<UserIF | null> => {
  try {
    let res: any = await httpService.patch('updateUser', {
      uid: uid,
      userUpdateDetails: updatedUserDetails,
    });

    if (res.status) {
      return res.payload;
    } else {
      throw new Error(res);
    }
  } catch (err) {
    console.log('updateUserDetailsAPI [ERR]: ', err);
    return null;
  }
};

import { HttpParams } from '@angular/common/http';
import {
  AssistanceFilterIF,
  AssistanceIF,
  AssistanceListIF,
} from '../interfaces/assistance.interface';
import { HttpService } from '../services/http.service';

export const getAssistanceDetailsAPI = async (
  httpService: HttpService,
  id: string
): Promise<AssistanceIF | null> => {
  try {
    let params = new HttpParams().set('id', id);
    let res: any = await httpService.get('getAssistance', params);

    if (res.status) {
      return res.payload;
    } else {
      throw new Error(res.data);
    }
  } catch (err) {
    console.log('getAssistanceDetailsAPI [ERR]: ', err);
    return null;
  }
};

export const getAllAssistanceAPI = async (
  httpService: HttpService,
  page?: number,
  count?: number,
  filters?: AssistanceFilterIF,
  search?: string
): Promise<AssistanceListIF | null> => {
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

    let res: any = await httpService.get('getAllAssistance', params);

    if (res.status) {
      return res.payload;
    } else {
      throw new Error(res.data);
    }
  } catch (err) {
    console.log('getAllAssistanceAPI [ERR]: ', err);
    return null;
  }
};

export const updateAssistanceDetailsAPI = async (
  httpService: HttpService,
  updatedAssistanceDetails: AssistanceIF,
  id: string
): Promise<AssistanceIF | null> => {
  try {
    let res: any = await httpService.patch('updateAssistance', {
      id: id,
      updateDetails: updatedAssistanceDetails,
    });

    if (res.status) {
      return res.payload;
    } else {
      throw new Error(res);
    }
  } catch (err) {
    console.log('updateAssistanceDetailsAPI [ERR]: ', err);
    return null;
  }
};

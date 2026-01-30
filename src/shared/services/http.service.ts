import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class HttpService {
  private baseUrl = environment.serverUrl;

  constructor(private http: HttpClient) {}

  // Generic GET Request
  get<T>(endpoint: string, params?: HttpParams): Promise<T> {
    return firstValueFrom(
      this.http.get<T>(`${this.baseUrl}/${endpoint}`, { params })
    );
  }

  // Generic POST Request
  post<T>(endpoint: string, body: any): Promise<T> {
    return firstValueFrom(
      this.http.post<T>(`${this.baseUrl}/${endpoint}`, body)
    );
  }

  // Generic PUT Request
  put<T>(endpoint: string, body: any): Promise<T> {
    return firstValueFrom(
      this.http.put<T>(`${this.baseUrl}/${endpoint}`, body)
    );
  }

  // Generic PUT Request
  patch<T>(endpoint: string, body: any): Promise<T> {
    return firstValueFrom(
      this.http.patch<T>(`${this.baseUrl}/${endpoint}`, body)
    );
  }

  // Generic DELETE Request
  delete<T>(endpoint: string): Promise<T> {
    return firstValueFrom(this.http.delete<T>(`${this.baseUrl}/${endpoint}`));
  }
}

import {Injectable, inject} from '@angular/core';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {Trip} from '../models/trip';

@Injectable({providedIn:'root'})
export class TripDataService {
  private http = inject(HttpClient);
  private url = '/api/trips';
  list() { return this.http.get<Trip[]>(this.url); }
  get(code: string) { return this.http.get<Trip>(this.url+'/'+encodeURIComponent(code)); }
  add(trip: Trip) { return this.http.post<Trip>(this.url, trip); }
  update(trip: Trip) { return this.http.put<Trip>(this.url+'/'+encodeURIComponent(trip.code), trip); }
  remove(code: string) { return this.http.delete<void>(this.url+'/'+encodeURIComponent(code)); }
}
export function apiMessage(e: unknown, fallback: string) {
  return e instanceof HttpErrorResponse && typeof e.error?.message === 'string' ? e.error.message : fallback;
}

import {Injectable, inject, signal} from '@angular/core';
import {HttpClient, HttpErrorResponse, HttpInterceptorFn} from '@angular/common/http';
import {CanActivateFn, Router} from '@angular/router';
import {catchError, tap, throwError} from 'rxjs';

const key = 'travlr.admin.token';
type LoginResult = {token: string};

@Injectable({providedIn: 'root'})
export class AuthService {
  private http = inject(HttpClient);
  private state = signal<string | null>(sessionStorage.getItem(key));
  readonly signedIn = this.state.asReadonly();

  token(): string | null {
    const token = this.state();
    if (!token) return null;
    try {
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const claims = JSON.parse(atob(base64)) as {exp?: number; role?: string};
      if (claims.role === 'admin' && typeof claims.exp === 'number' && claims.exp * 1000 > Date.now()) return token;
    } catch {
      // A damaged or expired session is treated as signed out.
    }
    this.clear();
    return null;
  }

  login(email: string, password: string) {
    return this.http.post<LoginResult>('/api/login', {email, password}).pipe(
      tap(({token}) => {
        sessionStorage.setItem(key, token);
        this.state.set(token);
      })
    );
  }

  clear() {
    sessionStorage.removeItem(key);
    this.state.set(null);
  }
}

export const requireAdminRoute: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.token() ? true : inject(Router).createUrlTree(['/login']);
};

export const tripAuthorization: HttpInterceptorFn = (request, next) => {
  if (!/^(POST|PUT|DELETE)$/.test(request.method) || !/^\/api\/trips(?:\/|$)/.test(request.url)) {
    return next(request);
  }
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();
  const authorized = token ? request.clone({setHeaders: {Authorization: 'Bearer ' + token}}) : request;
  return next(authorized).pipe(catchError(error => {
    if (error instanceof HttpErrorResponse && error.status === 401) {
      auth.clear();
      void router.navigate(['/login'], {state: {notice: 'Your session ended. Please sign in again.'}});
    }
    return throwError(() => error);
  }));
};

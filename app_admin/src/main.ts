import {Component, inject} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {Router, RouterLink, RouterOutlet, provideRouter} from '@angular/router';
import {provideHttpClient, withInterceptors} from '@angular/common/http';
import {TripListing} from './app/trip-listing/trip-listing';
import {TripForm} from './app/trip-form/trip-form';
import {Login} from './app/login/login';
import {AuthService, requireAdminRoute, tripAuthorization} from './app/services/auth.service';

@Component({selector: 'app-root', imports: [RouterLink, RouterOutlet], template: `
  <nav class="navbar"><div class="container">
    <a class="navbar-brand fw-bold" routerLink="/">Travlr Getaways</a>
    @if (auth.signedIn()) { <button type="button" class="btn btn-outline-secondary" (click)="signOut()">Sign out</button> }
  </div></nav>
  <main class="container py-4"><router-outlet /></main>
`})
class App {
  readonly auth = inject(AuthService);
  private router = inject(Router);
  signOut() {
    this.auth.clear();
    void this.router.navigate(['/login']);
  }
}

bootstrapApplication(App, {providers: [
  provideHttpClient(withInterceptors([tripAuthorization])),
  provideRouter([
    {path: '', pathMatch: 'full', component: TripListing, canActivate: [requireAdminRoute]},
    {path: 'login', component: Login},
    {path: 'trips/add', component: TripForm, canActivate: [requireAdminRoute]},
    {path: 'trips/:code/edit', component: TripForm, canActivate: [requireAdminRoute]},
    {path: '**', redirectTo: ''}
  ])
]}).catch(console.error);

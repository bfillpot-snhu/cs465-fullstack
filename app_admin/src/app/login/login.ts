import {Component, inject, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {AuthService} from '../services/auth.service';
import {apiMessage} from '../services/trip-data.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html'
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly notice = history.state.notice ?? '';
  readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  signIn() {
    this.form.markAllAsTouched();
    if (this.busy() || this.form.invalid) return;
    const {email, password} = this.form.getRawValue();
    this.busy.set(true);
    this.error.set('');
    this.auth.login(email, password).subscribe({
      next: () => void this.router.navigate(['/']),
      error: e => {
        this.busy.set(false);
        this.form.controls.password.reset('');
        this.error.set(apiMessage(e, 'Sign-in failed. Please try again.'));
      }
    });
  }
}

import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
// import { applyApiErrors, clearApiErrors } from 'api-error-mapper';
import { applyApiErrors, clearApiErrors } from '@bbdrahul/api-error-mapper';
import { FakeApi } from './fake-api';

@Component({
  selector: 'app-registration-form',
  imports: [ReactiveFormsModule],
  template: `
    <div class="card">
      <h1>Registration</h1>
      <p class="subtitle">Uses error Format A (object keyed by field)</p>

      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="field">
          <label for="email">Email</label>
          <input
            id="email"
            type="email"
            formControlName="email"
            placeholder="you@example.com"
            [class.invalid]="message('email') !== ''"
          />
          @if (message('email') !== '') {
            <span class="error">{{ message('email') }}</span>
          }
        </div>

        <div formGroupName="address" class="field">
          <label for="city">City</label>
          <input
            id="city"
            type="text"
            formControlName="city"
            placeholder="Enter your city"
            [class.invalid]="message('address.city') !== ''"
          />
          @if (message('address.city') !== '') {
            <span class="error">{{ message('address.city') }}</span>
          }
        </div>

        <!-- @if (formErrors().length > 0) {
          <div class="form-error">
            <strong>Other errors from server</strong>
            <ul>
              @for (text of formErrors(); track text) {
                <li>{{ text }}</li>
              }
            </ul>
          </div>
        } -->

        @if (success()) {
          <div class="success">Registered successfully</div>
        }

        <div class="actions">
          <button type="submit" class="btn primary" [disabled]="loading()">
            {{ loading() ? 'Submitting...' : 'Submit' }}
          </button>
        </div>
      </form>

      <!-- <p class="hint">
        Use <strong>new&#64;test.com</strong> to get a success response. Any other valid email returns errors.
      </p> -->
    </div>
  `,
})
export class RegistrationForm {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(FakeApi);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);
  readonly success = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    address: this.fb.nonNullable.group({ city: [''] }),
  });

  message(path: string): string {
    const control = this.form.get(path);
    if (!control || !control.touched || !control.errors) {
      return '';
    }
    const errors = control.errors;
    if (typeof errors['server'] === 'string') {
      return errors['server'];
    }
    if (errors['required']) {
      return 'This field is required';
    }
    if (errors['email']) {
      return 'Enter a valid email';
    }
    return '';
  }

  formErrors(): string[] {
    return (this.form.errors?.['server'] as string[] | undefined) ?? [];
  }

  submit(): void {
    clearApiErrors(this.form);
    this.success.set(false);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.api
      .register(this.form.controls.email.value)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.loading.set(false);
          // this.success.set(true);
        },
        error: (err: HttpErrorResponse) => {
          this.loading.set(false);
          applyApiErrors(this.form, err.error);
        },
      });
  }
}
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
// import { applyApiErrors, clearApiErrors } from 'api-error-mapper';
import { applyApiErrors, clearApiErrors } from '@bbdrahul/api-error-mapper';
import { FakeApi } from './fake-api';
import {JsonPipe} from '@angular/common';

@Component({
  selector: 'app-order-form',
  imports: [ReactiveFormsModule, JsonPipe],
  template: `
    <div class="card">
      <h1>Create Order</h1>
      <p class="subtitle">Uses error Format B (array of field and message)</p>

      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="field">
          <label for="customerName">Customer name</label>
          <input
            id="customerName"
            type="text"
            formControlName="customerName"
            placeholder="Enter customer name"
            [class.invalid]="message('customerName') !== ''"
          />
          @if (message('customerName') !== '') {
            <span class="error">{{ message('customerName') }}</span>
          }
        </div>

        <div formArrayName="items">
          <h2>Items</h2>
          @for (item of form.controls.items.controls; track $index) {
            <div [formGroupName]="$index" class="item-row">
              <div class="field">
                <label [for]="'name-' + $index">Item {{ $index + 1 }} name</label>
                <input
                  [id]="'name-' + $index"
                  type="text"
                  formControlName="name"
                  placeholder="Item name"
                  [class.invalid]="message('items.' + $index + '.name') !== ''"
                />
                @if (message('items.' + $index + '.name') !== '') {
                  <span class="error">{{ message('items.' + $index + '.name') }}</span>
                }
              </div>

              <div class="field">
                <label [for]="'qty-' + $index">Quantity</label>
                <input
                  [id]="'qty-' + $index"
                  type="number"
                  formControlName="quantity"
                  [class.invalid]="message('items.' + $index + '.quantity') !== ''"
                />
                @if (message('items.' + $index + '.quantity') !== '') {
                  <span class="error">{{ message('items.' + $index + '.quantity') }}</span>
                }
              </div>

              @if (form.controls.items.length > 1) {
                <button type="button" class="btn secondary" (click)="removeItem($index)">Remove</button>
              }
            </div>
          }
          <button type="button" class="btn secondary" (click)="addItem()">+ Add item</button>
        </div>

        @if (formErrors().length > 0) {
          <div class="form-error">
            <strong>Other errors from server</strong>
            <ul>
              @for (text of formErrors(); track text) {
                <li>{{ text }}</li>
              }
            </ul>
          </div>
        }

        <div class="actions">
          <button type="submit" class="btn primary" [disabled]="loading()">
            {{ loading() ? 'Submitting...' : 'Submit order' }}
          </button>
        </div>
      </form>

      <p class="hint">
        Remove the second item and submit again. Its error has no matching control, so it moves to the
        form-level box.
      </p>
    </div>

    <pre class="debug">
      customerName errors:  {{ form.get('customerName')?.errors | json }}
      customerName status:  {{ form.get('customerName')?.status }}
      Item 0 name errors:   {{ form.get('items.0.name')?.errors | json }}
      Item 0 name status:   {{ form.get('items.0.name')?.status }}
      items array status:   {{ form.get('items')?.status }}
      Root form status:
      {{ form.status }}
    </pre>
  `,
})
export class OrderForm {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(FakeApi);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);

  readonly form = this.fb.nonNullable.group({
    customerName: ['', Validators.required],
    items: this.fb.array([this.newItem(), this.newItem()]),
  });

  private newItem() {
    return this.fb.nonNullable.group({
      name: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
    });
  }

  addItem(): void {
    this.form.controls.items.push(this.newItem());
  }

  removeItem(index: number): void {
    this.form.controls.items.removeAt(index);
  }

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
    if (errors['min']) {
      return 'Minimum value is 1';
    }
    return '';
  }

  formErrors(): string[] {
    return (this.form.errors?.['server'] as string[] | undefined) ?? [];
  }

  submit(): void {
    clearApiErrors(this.form);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.api
      .createOrder()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: (err: HttpErrorResponse) => {
          this.loading.set(false);
          applyApiErrors(this.form, err.error);
        },
      });
  }
}
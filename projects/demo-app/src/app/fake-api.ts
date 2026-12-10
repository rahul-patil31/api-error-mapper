import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, map, mergeMap, throwError, timer } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FakeApi {
  // Format A (object keyed by field name)
  register(email: string): Observable<{ id: number }> {
    if (email === 'new@test.com') {
      return timer(800).pipe(map(() => ({ id: 1 })));
    }
    return this.fail({
      errors: {
        email: ['Email already exists'],
        'address.city': ['City is required'],
        referralCode: ['Referral code is invalid'],
      },
    });
  }

  // Format B (array of field/message objects)
  createOrder(): Observable<never> {
    return this.fail({
      errors: [
        { field: 'customerName', message: 'Customer name is too short' },
        { field: 'items[0].name', message: 'Item already exists in this order' },
        { field: 'items[1].quantity', message: 'Only 5 items in stock' },
        { field: 'coupon', message: 'Coupon code is invalid' },
      ],
    });
  }

  private fail(body: unknown): Observable<never> {
    return timer(800).pipe(
      mergeMap(() => throwError(() => new HttpErrorResponse({ status: 400, error: body })))
    );
  }
}
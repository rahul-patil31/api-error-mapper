import { Component, signal } from '@angular/core';
import { OrderForm } from './order-form';
import { RegistrationForm } from './registration-form';

@Component({
  selector: 'app-root',
  imports: [RegistrationForm, OrderForm],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly tab = signal<'registration' | 'order'>('registration');
}
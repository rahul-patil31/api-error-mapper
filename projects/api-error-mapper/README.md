# @bbdrahul/api-error-mapper

Maps backend validation errors to Angular reactive form controls.

## Install

```bash
npm install @bbdrahul/api-error-mapper
```

Requires `@angular/core` and `@angular/forms` (peer dependencies).

## Quick start

```ts
import { applyApiErrors, clearApiErrors } from '@bbdrahul/api-error-mapper';

submit(): void {
  clearApiErrors(this.form);
  this.api.save(this.form.getRawValue()).subscribe({
    error: (err: HttpErrorResponse) => applyApiErrors(this.form, err.error),
  });
}
```

Each matching control gets an error under the key `server`, and is marked as touched.

## Supported error formats

**Format A: object keyed by field**

```json
{ "errors": { "email": ["Email already exists"], "address.city": ["City is required"] } }
```

**Format B: array of field and message**

```json
{ "errors": [{ "field": "items[0].name", "message": "Item already exists" }] }
```

## Features

- Nested fields (`address.city`) and form arrays (`items[0].name`)
- Errors that match no control are set as form-level errors, and also returned by `applyApiErrors`
- `clearApiErrors` removes only the `server` errors, so built-in validators stay
- Existing control errors (like `required`) are merged, not replaced

## Configuration

```ts
applyApiErrors(this.form, response, {
  errorKey: 'server',        // key used in control.errors
  adapters: [myAdapter],     // replace the built-in adapters
});
```

A custom adapter implements `canHandle(response)` and `parse(response)`, which returns a list of `{ path, message }`.

## Showing the message in a template

```html
@if (form.get('email')?.errors?.['server']) {
  <span class="error">{{ form.get('email')?.errors?.['server'] }}</span>
}
```

## License

MIT
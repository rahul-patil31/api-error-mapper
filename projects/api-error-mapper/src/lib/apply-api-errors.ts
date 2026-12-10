import { AbstractControl, FormArray, FormGroup } from '@angular/forms';
import { DEFAULT_ADAPTERS } from './adapters';
import { DEFAULT_ERROR_KEY, MappedError, MapperConfig } from './models';

// "items[0].name" becomes "items.0.name"
function toControlPath(path: string): string {
  return path.replace(/\[(\d+)\]/g, '.$1');
}

export function applyApiErrors(
  form: AbstractControl,
  response: unknown,
  config: MapperConfig = {}
): MappedError[] {
  const errorKey = config.errorKey ?? DEFAULT_ERROR_KEY;
  const adapters = config.adapters ?? DEFAULT_ADAPTERS;
  const adapter = adapters.find((item) => item.canHandle(response));

  if (!adapter) {
    return [];
  }

  const unmapped: MappedError[] = [];

  for (const error of adapter.parse(response)) {
    const control = form.get(toControlPath(error.path));
    if (control) {
      control.setErrors({ ...control.errors, [errorKey]: error.message });
      control.markAsTouched();
    } else {
      unmapped.push(error);
    }
  }

  if (unmapped.length > 0) {
    form.setErrors({ ...form.errors, [errorKey]: unmapped.map((item) => item.message) });
  }

  return unmapped;
}

export function clearApiErrors(control: AbstractControl, errorKey: string = DEFAULT_ERROR_KEY): void {
  if (control instanceof FormGroup) {
    Object.values(control.controls).forEach((child) => clearApiErrors(child, errorKey));
  } else if (control instanceof FormArray) {
    control.controls.forEach((child) => clearApiErrors(child, errorKey));
  }

  if (control.errors && errorKey in control.errors) {
    const remaining = { ...control.errors };
    delete remaining[errorKey];
    control.setErrors(Object.keys(remaining).length > 0 ? remaining : null);
  }
}
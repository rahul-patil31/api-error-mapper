import { ErrorFormatAdapter, MappedError } from './models';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getErrors(response: unknown): unknown {
  return isRecord(response) ? response['errors'] : undefined;
}

function toMessages(value: unknown): string[] {
  if (typeof value === 'string') {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string');
  }
  return [];
}

// Format A: { errors: { "email": ["Email already exists"] } }
export const objectKeyedAdapter: ErrorFormatAdapter = {
  name: 'object-keyed',
  canHandle: (response: unknown): boolean => {
    const errors = getErrors(response);
    return isRecord(errors) && !Array.isArray(errors);
  },
  parse: (response: unknown): MappedError[] => {
    const errors = getErrors(response);
    if (!isRecord(errors)) {
      return [];
    }
    return Object.entries(errors).flatMap(([path, value]) =>
      toMessages(value).map((message) => ({ path, message }))
    );
  },
};

// Format B: { errors: [{ field: "email", message: "Email already exists" }] }
export const arrayAdapter: ErrorFormatAdapter = {
  name: 'array',
  canHandle: (response: unknown): boolean => Array.isArray(getErrors(response)),
  parse: (response: unknown): MappedError[] => {
    const errors = getErrors(response);
    if (!Array.isArray(errors)) {
      return [];
    }
    return errors.flatMap((item: unknown): MappedError[] => {
      if (isRecord(item) && typeof item['field'] === 'string' && typeof item['message'] === 'string') {
        return [{ path: item['field'], message: item['message'] }];
      }
      return [];
    });
  },
};

export const DEFAULT_ADAPTERS: ErrorFormatAdapter[] = [objectKeyedAdapter, arrayAdapter];
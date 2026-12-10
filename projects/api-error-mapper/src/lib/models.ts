export interface MappedError {
  path: string;
  message: string;
}

export interface ErrorFormatAdapter {
  name: string;
  canHandle(response: unknown): boolean;
  parse(response: unknown): MappedError[];
}

export interface MapperConfig {
  adapters?: ErrorFormatAdapter[];
  errorKey?: string;
}

export const DEFAULT_ERROR_KEY = 'server';
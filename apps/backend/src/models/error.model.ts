import { SupportedLanguages } from '@/config';

export type LocalizedMessages = Record<SupportedLanguages, string>;

export interface ErrorItem {
  /** Error name (standard) */
  name: string;
  /** Error code */
  code: string;
  /** Error message by locale */
  message: LocalizedMessages;
  /** HTTP status code */
  status: number;
}

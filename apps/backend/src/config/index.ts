// Set the NODE_ENV environment variable to 'development' if not already defined
process.env.NODE_ENV ||= 'development';

export const supportedLanguages = ['en', 'es'] as const;
export type SupportedLanguages = (typeof supportedLanguages)[number];
const defaultLanguage: SupportedLanguages =
  (process.env.DEFAULT_LANGUAGE as SupportedLanguages) ?? 'es';
if (!supportedLanguages.includes(defaultLanguage)) {
  throw new Error('The language set for the server is not supported');
}

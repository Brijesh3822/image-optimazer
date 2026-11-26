export interface LegalContactConfig {
  legalEntityName: string | null;
  supportEmail: string | null;
  businessAddress: string | null;
  governingLaw: string | null;
}

function readOptionalEnv(name: string): string | null {
  const value = process.env[name]?.trim();
  return value ? value : null;
}

/**
 * Reads optional merchant-facing legal and support contact settings from the server environment.
 * Avoids hardcoding unapproved placeholder text or fabricated business details.
 */
export function getLegalContactConfig(): LegalContactConfig {
  return {
    legalEntityName: readOptionalEnv("APP_LEGAL_ENTITY"),
    supportEmail: readOptionalEnv("APP_SUPPORT_EMAIL"),
    businessAddress: readOptionalEnv("APP_BUSINESS_ADDRESS"),
    governingLaw: readOptionalEnv("APP_GOVERNING_LAW"),
  };
}


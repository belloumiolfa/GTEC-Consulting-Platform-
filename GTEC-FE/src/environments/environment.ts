// Define supported currency types
export type CurrencyType = '₹' | '$' | '€' | 'TND'

// Language / locale flags
export const isFrench = true

// Active currency
export const currency: CurrencyType = '€'

// Current year (useful for footers, copyrights, etc.)
export const currentYear = new Date().getFullYear()

// Branding / credits
export const credits = {
  website: '',
  name: 'Artemico',
  buyLink: '',
}

// Environment configuration
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8081/api',
  uploadsBaseUrl: 'http://localhost:8081',
  currency: currency,
  clientId:
    '235568685642-r6s6d46j7tksltcoh47t9td87nfiqg5p.apps.googleusercontent.com',
}

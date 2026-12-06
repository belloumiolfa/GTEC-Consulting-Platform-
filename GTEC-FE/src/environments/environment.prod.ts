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
export const environment = {
  production: true,
  apiBaseUrl: 'https://gtec-consulting.com/api',
  uploadsBaseUrl: 'https://gtec-consulting.com',
  currency: currency,
  clientId:
    '235568685642-r6s6d46j7tksltcoh47t9td87nfiqg5p.apps.googleusercontent.com',
}

type ActiveLogType = {
  device: string
  ip: string
  date: string
}

export const ActiveLogs: ActiveLogType[] = [
  {
    device: 'Chrome On Window',
    ip: '173.238.198.108',
    date: '12 Nov 2021',
  },
  {
    device: 'Mozilla On Window',
    ip: '107.222.146.90',
    date: '08 Nov 2021',
  },
  {
    device: 'Chrome On iMac',
    ip: '231.213.125.55',
    date: '06 Nov 2021',
  },
  {
    device: 'Mozilla On Window',
    ip: '37.242.105.138',
    date: '02 Nov 2021',
  },
]

export const EmailTemplates = [
  'Email de bienvenue',
  'Envoyer un e-mail à l’utilisateur',
  'Changement de mot de passe',
  'Connexion inhabituelle',
  'Réinitialisation du mot de passe (par l’admin)',
  'Email d’approbation KYC',
  'Email de rejet KYC',
  'Email de pièces manquantes',
  'Email de soumission',
  'Annulation par l’utilisateur',
  'Commande passée',
  'Achat effectué avec succès',
]

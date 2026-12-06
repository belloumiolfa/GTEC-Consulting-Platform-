type FooterLinkType = {
  label: string
  link?: string
  icon?: string
  image?: string
}

export const CompanyList: FooterLinkType[] = [
  { label: 'A propos', link: '/about' },
  { label: 'Contact', link: '/contact-us' },
  { label: "Centre d'aide", link: '/help/center' },
]

export const CommunityList: FooterLinkType[] = [
  { label: 'Particulier', link: '/course/grid-2' },
  { label: 'Entreprise', link: '/course/grid-2' },
  { label: 'Nos packs', link: '/course/grid-2' },
]

export const TeachingList: FooterLinkType[] = [
  { label: 'Reccrutement', link: '/become-instructor' },
  { label: 'Conditions générales', link: '/help/center-detail' },
]

export const SocialList: FooterLinkType[] = [
  { label: 'facebook', icon: 'fa-brands fa-facebook-f' },
  { label: 'instagram', icon: 'fa-instagram' },
  { label: 'twitter', icon: 'fa-twitter' },
  { label: 'youtube', icon: 'fa-youtube' },
]
export const LanguageList: FooterLinkType[] = [
  { label: 'English', image: 'assets/images/flags/uk.svg' },
  { label: 'German', image: 'assets/images/flags/gr.svg' },
  { label: 'French', image: 'assets/images/flags/sp.svg' },
]

export const FooterItems = [
  { label: 'À propos', link: '/about' },
  { label: 'Conditions d’utilisation', link: '/help/center-detail' },
  { label: 'Confidentialité', link: '/' },
  { label: 'Carrières', link: '/index-4' },
  { label: 'Contactez-nous', link: '/contact-us' },
  { label: 'Cookies', link: '/' },
]

export const FooterItems2 = [
  { label: 'Blog', link: '/blog-detail' },
  { label: 'About', link: '/about' },
  { label: 'Contact us', link: '/contact-us' },
  { label: 'Privacy Policy', link: '/' },
  { label: 'Workshop', link: '/workshop-detail' },
  { label: 'Sitemap', link: '/' },
]

export const FooterItems3 = [
  { label: 'Become instructor', link: '/become-instructor' },
  { label: 'Download', link: '/' },
  { label: 'Pricing', link: '/pricing' },
  { label: 'Services', link: '/' },
]

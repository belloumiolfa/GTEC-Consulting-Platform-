export const ClientList = [
  {
    image: 'assets/images/client/coca-cola.svg',
  },
  {
    image: 'assets/images/client/android.svg',
  },
  {
    image: 'assets/images/client/envato.svg',
  },
  {
    image: 'assets/images/client/microsoft.svg',
  },
  {
    image: 'assets/images/client/netflix.svg',
  },
  {
    image: 'assets/images/client/google.svg',
  },
  {
    image: 'assets/images/client/linkedin.svg',
  },
]

export type TrendingType = {
  image: string
  reviews: string
  rating: string
  avatar: string
  title: string
  category: string
  price: number
}

export type EventType = {
  image: string
  date: string
  title: string
  location: string
  category: string
}

export const TrendingCourses: TrendingType[] = [
  {
    image: 'assets/images/courses/4by3/17.png',
    reviews: '3,200+ reviews',
    rating: '4.5',
    avatar: 'assets/images/avatar/09.jpg',
    title: 'Développez Full Stack avec Spring Boot 3 et Angular',
    category: 'Développement web ',
    price: 700,
  },
  {
    image: 'assets/images/courses/4by3/18.png',
    reviews: '3,200+ reviews',
    rating: '3.6',
    avatar: 'assets/images/avatar/07.jpg',
    title: 'Formation Complète Développeur Web',
    category: 'Développement web ',
    price: 500,
  },
  {
    image: 'assets/images/courses/4by3/21.png',
    reviews: '3,200+ reviews',
    rating: '3.8',
    avatar: 'assets/images/avatar/05.jpg',
    title: 'Configurer Wordpress sur un Serveur local & Hébergement Web',
    category: 'Développement web ',
    price: 400,
  },
  {
    image: 'assets/images/courses/4by3/20.png',
    reviews: '3,200+ reviews',
    rating: '4.8',
    avatar: 'assets/images/avatar/02.jpg',
    title: 'Formation Google Ads : Devenez un expert en PPC',
    category: 'SEO',
    price: 350,
  },
  {
    image: 'assets/images/courses/4by3/15.png',
    reviews: '3,200+ reviews',
    rating: '3.6',
    avatar: 'assets/images/avatar/11.jpg',
    title: 'Python : La Formation Complète 2025',
    category: 'Développement web ',
    price: 500,
  },
  {
    image: 'assets/images/courses/4by3/14.png',
    reviews: '3,200+ reviews',
    rating: '4.0',
    avatar: 'assets/images/avatar/12.jpg',
    title: 'Marketing Digital & Réseaux Sociaux: le guide pour réussir',
    category: 'Marketing digital',
    price: 400,
  },
]

export const EventsList: EventType[] = [
  {
    image: 'assets/images/courses/4by3/27.png',
    date: '29 September 2025',
    title: 'Formation FACEBOOK ADS: De Débutant à Expert 2025 ',
    location: 'Mumbai',
    category: 'Marketing digital',
  },
  {
    image: 'assets/images/courses/4by3/28.png',
    date: 'Tomorrow',
    title: 'La formation ChatGPT sur le Marketing Digital',
    location: 'New York',
    category: 'Marketing digital',
  },
  {
    image: 'assets/images/courses/4by3/29.png',
    date: '2 July 2022',
    title: 'HTML et CSS: Formation complète - Créer un beau site web',
    location: 'California',
    category: 'Marketing digital',
  },
  {
    image: 'assets/images/courses/4by3/17.png',
    date: '29 September 2025',
    title: 'Développez Full Stack avec Spring Boot 3 et Angular',
    location: 'London',
    category: 'Développement web ',
  },
  {
    image: 'assets/images/courses/4by3/20.png',
    date: 'Live',
    title: 'Formation Google Ads : Devenez un expert en PPC',
    location: 'Delhi',
    category: 'SEO',
  },
]

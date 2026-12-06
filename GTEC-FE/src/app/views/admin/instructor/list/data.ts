type InstructorType = {
  name: string
  image: string
  title: string
  projects: number
  score: number
  rating: number
}
/**
const fakeInstructorProfile = {
  // Informations Générales
  fullName: "Lina Moreau",
  firstName: "Lina",
  lastName: "Moreau",
  profession: "Développeuse Web",
  profilePhoto: "https://randomuser.me/api/portraits/women/44.jpg",

  // Contact
  email: "lina.moreau@example.com",
  phone: "+33 6 12 34 56 78",

  // Genre
  gender: "Femme",

  // Address
  address: "23 Rue des Lilas, 75012 Paris, France",

  // Biographie
  biography: "Passionnée par le développement web et l'enseignement. J'aide les étudiants à comprendre les bases du JavaScript, de React et bien plus encore.",

  // Keywords (Skills)
  keywords: ["javascript", "react", "html", "css", "teaching", "mentoring"],

  // Éducation
  education: [
    {
      type: "Licence Informatique",
      institution: "Université de Paris",
      year: 2016
    },
    {
      type: "Master Développement Web",
      institution: "École 42",
      year: 2018
    }
  ],

  // Cours
  selectedCourses: [
    { id: 1, title: "JavaScript Avancé" },
    { id: 2, title: "Introduction à React" }
  ],

  // Compétences (plain string input example)
  skillsInput: "javascript, react, teaching, mentoring",

  // Profils réseaux sociaux
  socialProfiles: {
    linkedInUsername: "lina-moreau",
    linkedInUrl: "https://www.linkedin.com/in/lina-moreau",
    youtubeUrl: "https://www.youtube.com/@linawebdev",
    facebookUsername: "lina.moreau.dev",
    twitterUsername: "lina_jsdev",
    instagramUsername: "lina.codes"
  }
};

 
 */
export const InstructorList: InstructorType[] = [
  {
    name: 'Lori Stevens',
    image: 'assets/images/avatar/09.jpg',
    title: 'Web Designer',
    projects: 15,
    score: 5354,
    rating: 4,
  },
  {
    name: 'Carolyn Ortiz',
    image: 'assets/images/avatar/01.jpg',
    title: 'Web Developer',
    projects: 10,
    score: 15523,
    rating: 4,
  },
  {
    name: 'Dennis Barrett',
    image: 'assets/images/avatar/03.jpg',
    title: 'Developer and Instructor',
    projects: 9,
    score: 2546,
    rating: 3.5,
  },
  {
    name: 'Billy Vasquez',
    image: 'assets/images/avatar/04.jpg',
    title: 'Full Stack Web Developer',
    projects: 7,
    score: 12786,
    rating: 3.5,
  },
  {
    name: 'Jacqueline Miller',
    image: 'assets/images/avatar/05.jpg',
    title: 'Engineering Architect',
    projects: 5,
    score: 21245,
    rating: 4,
  },
  {
    name: 'Amanda Reed',
    image: 'assets/images/avatar/06.jpg',
    title: 'Medical Science',
    projects: 6,
    score: 8546,
    rating: 4,
  },
  {
    name: 'Samuel Bishop',
    image: 'assets/images/avatar/07.jpg',
    title: 'Finance manager',
    projects: 15,
    score: 5354,
    rating: 4,
  },
  {
    name: 'Louis Ferguson',
    image: 'assets/images/avatar/10.jpg',
    title: 'Civil Engineer',
    projects: 2,
    score: 2578,
    rating: 2.5,
  },
]

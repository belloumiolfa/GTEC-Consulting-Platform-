type InstructorType = {
  id: number
  avatar: string
  name: string
  verified: boolean
  courses: number
  rating: number
}

export const InstructorsList: InstructorType[] = [
  {
    id: 1,
    avatar: 'assets/images/avatar/09.jpg',
    name: 'Lori Stevens',
    verified: true,
    courses: 25,
    rating: 4.5,
  },
]

type NoticeType = {
  id: number
  icon: string
  iconColor: string
  title: string
  description: string
  time: string
}

export const NoticeBoardList: NoticeType[] = [
  {
    id: 1,
    icon: 'fas fa-user-tie',
    iconColor: 'purple',
    title: 'Join New Instructor',
    description: 'Amongst moments do in arrived Fat weddings believed prospect',
    time: '5 min ago',
  },
]

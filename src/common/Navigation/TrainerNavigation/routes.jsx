import AllCoursesPage from "../../../pages/AllCoursesPage/AllCoursesPage";
import CourseEntrolmentPage from "../../../pages/CourseEntrolmentPage/CourseEntrolmentPage";
import CourseManagePage from "../../../pages/CourseManagePage/CourseManagePage";
import TrainerProfilePage from "../../../pages/TrainerProfilePage/TrainerProfilePage";
import MenuBookIcon from '@mui/icons-material/MenuBook';
import SettingsApplicationsIcon from '@mui/icons-material/SettingsApplications';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

const routes = [

    {
        name: 'All Courses',
        icon: <MenuBookIcon />,
        path: '/all-courses',
        component: AllCoursesPage
    },

    {
        name: 'Course Manage',
        icon: <SettingsApplicationsIcon />,
        path: '/course-manage',
        component: CourseManagePage
    },

    {
        name: 'Entrolments',
        icon: <HowToRegIcon />,
        path: '/entrolments',
        component: CourseEntrolmentPage
    },

    {
        name: 'Trainer Profile',
        icon: <AccountCircleIcon />,
        path: '/trainer-profile',
        component: TrainerProfilePage
    }
]

export default routes;
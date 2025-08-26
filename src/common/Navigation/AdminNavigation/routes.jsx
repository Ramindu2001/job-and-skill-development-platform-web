import AllJobPostPage from "../../../pages/AllJobPostPage/AllJobPostPage";
import AllCoursesPage from "../../../pages/AllCoursesPage/AllCoursesPage";
import UserManagePage from "../../../pages/UserManagePage/UserManagePage";
import AdminProfilePage from "../../../pages/AdminProfilePage/AdminProfilePage";
import MenuBookIcon from '@mui/icons-material/MenuBook';
import WorkIcon from '@mui/icons-material/Work';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

const routes = [
    {
        name: 'All Job Post',
        icon: <WorkIcon />,
        path: '/all-job-post',
        component: AllJobPostPage
    },

    {
        name: 'All Courses',
        icon: <MenuBookIcon />,
        path: '/all-courses',
        component: AllCoursesPage
    },

    {
        name: 'User Manage',
        icon: <HowToRegIcon />,
        path: '/user-manage',
        component: UserManagePage
    },

    {
        name: 'Admin Profile',
        icon: <AccountCircleIcon />,
        path: '/admin-profile',
        component: AdminProfilePage
    }
]

export default routes;
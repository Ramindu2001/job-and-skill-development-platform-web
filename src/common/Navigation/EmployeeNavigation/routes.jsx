import AllJobPostPage from "../../../pages/AllJobPostPage/AllJobPostPage";
import ApplicationPage from "../../../pages/ApplicationsPage/ApplicationPage";
import JobPostManagePage from "../../../pages/JobPostManagePage/JobPostManagePage";
import CompanyProfilePage from "../../../pages/CopmanyProfilePage/CompnayProfilePage";
import WorkIcon from '@mui/icons-material/Work';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import BusinessIcon from '@mui/icons-material/Business';    

const routes = [

    {
        name: 'All Job Post',
        icon: <WorkIcon />,
        path: '/all-job-post',
        component: <AllJobPostPage/>
    },

    {
        name: 'Job Post Manage',
        icon: <ManageAccountsIcon />,
        path: '/job-post-manage',
        component: <JobPostManagePage/>
    },

    {
        name: 'Applications',
        icon: <AssignmentIndIcon />,
        path: '/applications',
        component: <ApplicationPage/>
    },

    {
        name: 'Company Profile',
        icon: <BusinessIcon />,
        path: '/company-profile',
        component: <CompanyProfilePage/>
    }
]

export default routes;
import { Badge, Tooltip, useMediaQuery } from '@mui/material';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
<<<<<<< HEAD
=======
import useSystemURLCon from '../../../hooks/useSystemURLCon';
import useShowSubmitLoader from '../../../hooks/useShowSubmitLoader';
import useGetCurrentUser from '../../../hooks/useGetCurrentUser';
import CitizenCharterModal from '../components/CitizenCharterModal';
import WelcomeGreeting from '../components/WelcomeGreeting';
import useGetToken from '../../../hooks/useGetToken';
import axios from 'axios';
import { Badge, Divider, Tooltip, useMediaQuery } from '@mui/material';
>>>>>>> 19bce8c6b71727e9c72f2e30521f3520721a5e59
import useEchoBroadcast from '../../../hooks/useEchoBroadCast';
import useGetCurrentUser from '../../../hooks/useGetCurrentUser';
import useGetToken from '../../../hooks/useGetToken';
import useShowSubmitLoader from '../../../hooks/useShowSubmitLoader';
import useSystemURLCon from '../../../hooks/useSystemURLCon';
import CitizenCharterModal from '../components/CitizenCharterModal';
import DropdownMenu from '../components/DropdowMenu';
<<<<<<< HEAD
import LogoutPopup from '../components/LogoutPopup';
import MyQr from '../components/MyQr';
import WelcomeGreeting from '../components/WelcomeGreeting';
=======
import useGetBookReservationCount from '../../../hooks/useGetBookReservationCount';
import './Menu.css';
>>>>>>> 19bce8c6b71727e9c72f2e30521f3520721a5e59

const Menu = ({ setTheme, callbackFunction }) => {
    const location = useLocation();
    const { url, urlWithoutToken } = useSystemURLCon();

    const { setShowLoader, SubmitLoadingAnim, setProgress, setMethod } = useShowSubmitLoader();
    const [activeMenu, setActiveMenu] = useState("dashboard");
    const [isShowingMenu, setIsShowingMenu] = useState(true);
    const [isProcessingTheme, setIsProcessingTheme] = useState(false);
    const { userData, refreshUser } = useGetCurrentUser();
    
    const { reservationCount, refreshCount } = useGetBookReservationCount(
        userData && userData?.role === 'TRAINEE' ? true : false, 
        userData && userData?.role === 'TRAINEE' ? '' : 'books/get_book_reservation/count_book_reservation', 
        userData && userData?.role === 'TRAINEE' ? '' : 'admin',
        userData && userData?.role !== 'TRAINEE'
    );

    const navigate = useNavigate();
    const [isProcessingLogout, setIsProcessingLogout] = useState(false);
    const { getToken, removeToken } = useGetToken();
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);
    const isMobile = useMediaQuery('(max-width: 1224px)');

    useEffect(() => {
        setShowLoader(true);
        setIsShowingMenu(true);

        if (userData !== null) {
            callbackFunction(userData?.trainee_enrolled_courses_count > 0);
            setTheme(userData?.dark_mode);
            setIsShowingMenu(false);
            setShowLoader(false);
        }
    }, [userData]);

    useEffect(() => {
<<<<<<< HEAD
        if (location.pathname.includes('welcome/trainee/dashboard')) {
            setActiveMenu('dashboard');
        } else if (location.pathname.includes('welcome/trainee/enrollment')) {
            setActiveMenu('enrollment');
        } else if (location.pathname.includes('welcome/trainee/dormitory')) {
            setActiveMenu('dormitory');
        } else if (location.pathname.includes('welcome/trainee/my-trainings')) {
            setActiveMenu('my-trainings');
        } else if (location.pathname.includes('welcome/trainee/library')) {
            setActiveMenu('library');
        } else if (location.pathname.includes('welcome/trainee/my-account')) {
            setActiveMenu('my-account');
        } else if (location.pathname.includes('welcome/admin/dashboard')) {
            setActiveMenu('dashboard');
        } else if (location.pathname.includes('welcome/admin/trainee-application')) {
            setActiveMenu('traineeApplication');
        } else if (location.pathname.includes('welcome/admin/training')) {
            setActiveMenu('training');
        } else if (location.pathname.includes('welcome/admin/library')) {
            setActiveMenu('library');
        } else if (location.pathname.includes('welcome/admin/dormitory')) {
            setActiveMenu('dormitory');
        } else if (location.pathname.includes('welcome/admin/masterlist')) {
            setActiveMenu('masterlist');
        } else if (location.pathname.includes('welcome/admin/invoices')) {
            setActiveMenu('invoices');
=======
        // trainee
        if(location.pathname.includes('welcome/trainee/dashboard')) {
            return setActiveMenu('dashboard');
        } else if(location.pathname.includes('welcome/trainee/enrollment')) {
            return setActiveMenu('enrollment');
        } else if(location.pathname.includes('welcome/trainee/dormitory')) {
            return setActiveMenu('dormitory');
        } else if(location.pathname.includes('welcome/trainee/my-trainings')) {
            return setActiveMenu('my-trainings');
        } else if(location.pathname.includes('welcome/trainee/library')) {
            return setActiveMenu('library');
        } else if(location.pathname.includes('welcome/trainee/my-account')) {
            return setActiveMenu('my-account');
        }  
        
        // admin
        if(location.pathname.includes('welcome/admin/dashboard')) {
            return setActiveMenu('dashboard');
        } else if(location.pathname.includes('welcome/admin/enrollment/trainee-application')) {
            return setActiveMenu('traineeApplication');
        } else if(location.pathname.includes('welcome/admin/enrollment/training')) {
            return setActiveMenu('training');
        } else if(location.pathname.includes('welcome/admin/library/requests/')) {
            return setActiveMenu('library-requests');
        } else if(location.pathname.includes('welcome/admin/library')) {
            return setActiveMenu('library');
        } else if(location.pathname.includes('welcome/admin/dormitory/requests/')) {
            return setActiveMenu('dormitory-requests');
        } else if(location.pathname.includes('welcome/admin/dormitory')) {
            return setActiveMenu('dormitory');
        } else if(location.pathname.includes('welcome/admin/masterlist')) {
            return setActiveMenu('masterlist');
        } else if(location.pathname.includes('welcome/admin/invoices')) {
            return setActiveMenu('invoices');
>>>>>>> 19bce8c6b71727e9c72f2e30521f3520721a5e59
        }
    }, [location.pathname]);

    const changeTheme = async () => {
        try {
            setIsProcessingTheme(true);
            setShowLoader(true);
            setProgress(0);
            setMethod('PROCESSING...');

            const token = getToken('csrf-token');
            await axios.post(`${url}/change-theme`, {}, {
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setProgress(percent);
                    }
                },
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
        } catch (error) {
            removeToken('csrf-token');
            navigate('/');
        } finally {
            refreshUser();
            setIsProcessingTheme(false);
            setShowLoader(false);
        }
    }

    useEffect(() => {
        if (echoInstance) {
            const channelName = "initialize-account-updates";
            echoInstance.private(channelName).listen('BEAccount', (_) => refreshUser());
            echoInstance.private(channelName).listen('BELibrary', (_) => refreshCount());
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance]);

    return (
        <div>
            {
                (isShowingMenu || isProcessingTheme) &&
                <SubmitLoadingAnim cls={(isShowingMenu) ? 'loader2' : 'loader'} place='OUT' />
            }

            {
                modalIndex === 0 &&
                <CitizenCharterModal
                    id={modalOpenId}
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        setModalOpenId(null);
                        setModalData(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                modalIndex === 1 &&
                <MyQr
                    id={modalOpenId}
                    data={modalData}
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        setModalOpenId(null);
                        setModalData(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                modalIndex === 2 &&
                <LogoutPopup
                    id={modalOpenId}
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        setModalOpenId(null);
                        setModalData(null);
                        setModalIndex(null);
                    }}
                />
            }

            <nav className="main-header navbar navbar-expand navbar-primary border-0 navbar-dark text--fontPos13--xW8hS">
                <ul className="navbar-nav">
                    <li className="nav-item d-flex align-items-center">
                        <a className="nav-link text-white" data-widget="pushmenu" href="#" role="button">
                            <Tooltip title="Navigation menu (.)">
                                <i className="fas fa-bars mr-3"></i>
                            </Tooltip>
                            <WelcomeGreeting name={`${userData?.role.toUpperCase()}`} />
                        </a>
                    </li>
                </ul>

                <ul className="navbar-nav ml-auto">
                    {
                        !isMobile
                            ? <>
                                <li className="nav-item">
                                    <a className="nav-link text-white" onClick={() => {
                                        setIsModalOpen('YES');
                                        setModalData(null);
                                        setModalOpenId(0);
                                        setModalIndex(0);
                                    }} data-toggle="modal" data-target="#citizen_charter_0" title="Citizens Charter" href="#" role="button">
                                        <Tooltip title="Citizen's Charter">
                                            <span className='border border-light rounded py-1 px-4 citizens-charter'>
                                                <i className="fas fa-file-alt"></i>
                                                <span className='ml-2'>Citizen's Charter</span>
                                            </span>
                                        </Tooltip>
                                    </a>
                                </li>

                                <li className="nav-item">
                                    <a className="nav-link text-white" href="#" role="button">
                                        <Tooltip title="Notification">
                                            <Badge variant='dot' invisible color='error'>
                                                <i className="fas fa-bell"></i>
                                            </Badge>
                                        </Tooltip>
                                    </a>
                                </li>

                                {
                                    userData !== null &&
                                    <li className="nav-item">
                                        <a className="nav-link text-white" href="#" onClick={() => {
                                            setIsModalOpen('YES');
                                            setModalData(userData.qr);
                                            setModalOpenId(1);
                                            setModalIndex(1);
                                        }} data-toggle="modal" data-target="#my_qr_1" role="button">
                                            <Tooltip title="My QR">
                                                <i className={`fas fa-qrcode`}></i>
                                            </Tooltip>
                                        </a>
                                    </li>
                                }

                                <li className="nav-item">
                                    <a className="nav-link text-white" href="#" onClick={() => changeTheme()} role="button">
                                        <Tooltip title={`Switch to ${userData?.dark_mode === 'dark' ? 'light' : 'dark'} mode`}>
                                            <i className={`fas fa-${userData?.dark_mode === 'dark' ? 'moon' : 'sun'}`}></i>
                                        </Tooltip>
                                    </a>
                                </li>

                                <li className="nav-item mr-3">
                                    <a className="nav-link text-white" data-widget="fullscreen" href="#" role="button">
                                        <Tooltip title="Fullscreen">
                                            <i className="fas fa-expand-arrows-alt"></i>
                                        </Tooltip>
                                    </a>
                                </li>
                            </> : <>
                                <DropdownMenu id={1} menuItems={[
                                    {
                                        'icon': 'file_present',
                                        'url': '#',
                                        'data-toggle': 'modal',
                                        'data-target': `#citizen_charter_0`,
                                        'id': 'f',
                                        'textColor': '',
                                        'label': 'Citizens Charter',
                                        'onClick': () => {
                                            setIsModalOpen('YES');
                                            setModalData(null);
                                            setModalOpenId(0);
                                            setModalIndex(0);
                                        },
                                    },
                                    {
                                        'icon': 'notifications',
                                        'url': '#',
                                        'data-toggle': '',
                                        'data-target': `#`,
                                        'id': 'f',
                                        'textColor': '',
                                        'label': 'Notification',
                                        'onClick': () => { },
                                    },
                                    {
                                        'icon': 'qr_code',
                                        'url': '#',
                                        'data-toggle': 'modal',
                                        'data-target': `#my_qr_1`,
                                        'id': 'f',
                                        'textColor': '',
                                        'label': 'My Qr',
                                        'onClick': () => {
                                            setIsModalOpen('YES');
                                            setModalData(userData.qr);
                                            setModalOpenId(1);
                                            setModalIndex(1);
                                        },
                                    },
                                    {
                                        'icon': userData?.dark_mode === 'dark' ? 'dark_mode' : 'light_mode',
                                        'url': '#',
                                        'data-toggle': '',
                                        'data-target': `#`,
                                        'id': 'f',
                                        'textColor': '',
                                        'label': `Switch to ${userData?.dark_mode === 'dark' ? 'light' : 'dark'} mode`,
                                        'onClick': () => changeTheme(),
                                    },
                                    {
                                        'icon': 'fullscreen',
                                        'url': '#',
                                        'data-widget': 'fullscreen',
                                        'data-toggle': '',
                                        'data-target': `#`,
                                        'id': 'f',
                                        'textColor': '',
                                        'label': `Change View`,
                                        'onClick': () => { },
                                    }
                                ]} />
                            </>
                    }


                </ul>
            </nav>

            <aside className="main-sidebar main-sidebar-custom sidebar-light-primary bg-white">
                <button className="btn btn-sm btn-light d-md-none m-2 position-absolute" data-widget="pushmenu" style={{ right: '0', top: '0', zIndex: '1050', borderRadius: '4px', padding: '0.4rem 0.6rem' }} title="Close Sidebar">
                    <i className="fas fa-times"></i>
                </button>

                <div className="text-center w-100 small px-4 my-2 bg-white text-bold">
                    <img src="/system-images/banner-logo.png" className="w-100 img-fluid mb-3" alt="" />

                    <small className='text-bold'>
                        DEPARTMENT OF MIGRANT WORKERS
                        NATIONAL MARITIME POLYTECHNIC
                    </small>
                </div>

                <div className="sidebar" style={{ 'fontSize': 15 }}>
                    <div className="user-panel mt-2 pb-1 mb-3 p-2 small border-0 bg-light rounded">
                        <Tooltip title="View Account" className='d-flex align-items-center'>
                            <div className="image pt-1">
                                <a href={`${urlWithoutToken}/user_images/${userData?.profile_picture}`} target="_blank">
                                    <img src={`${urlWithoutToken}/user_images/${userData?.profile_picture}`} loading='lazy' alt="current_user_alt" className="rounded-circle elevation-1" height="40" />
                                </a>
                            </div>

                            <div className="info">
                                <Link to={`/welcome/${userData?.role === "TRAINEE" ? 'trainee' : 'admin'}/my-account/view-account`} onClick={() => setActiveMenu('my-account')} className="d-block text-overflow text-truncate">
                                    {userData?.fname + ' ' + (userData?.mname ?? '') + ' ' + (userData?.lname ?? '') + ' ' + (userData?.suffix ?? '')}<br />
                                    <small className="text-bold">{userData?.email}</small>
                                </Link>
                            </div>
                        </Tooltip>
                    </div>

                    <nav className="mt-2 text--fontPos13--xW8hS">
                        <ul className="nav nav-pills nav-sidebar flex-column" data-widget="treeview" role="menu">
                            {
                                userData?.role !== "TRAINEE"
                                    ? <>
                                        <li className="nav-item">
                                            <Link to="/welcome/admin/dashboard" onClick={() => setActiveMenu('dashboard')} className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dashboard') && 'active'}`}>
                                                <span className="nav-icon material-icons-outlined">insights</span>
                                                <p>Dashboard</p>
                                            </Link>
                                        </li>

<<<<<<< HEAD
                                        {
                                            ["SUPERADMIN", "ADMIN-ENROLLMENT"].includes(userData?.role) && <>
                                                <li className={`nav-item ${activeMenu === 'traineeApplication' && 'menu-open'}`}>
                                                    <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/trainee-application') ? 'active' : ''}`} onClick={() => setActiveMenu(activeMenu === 'traineeApplication' ? '' : 'traineeApplication')}>
                                                        <span className="nav-icon material-icons-outlined">group</span>
                                                        <p>
                                                            Trainee Application
                                                            <i className="fas fa-angle-left right"></i>
                                                        </p>
                                                    </Link>

                                                    <ul className="nav nav-treeview bg-light rounded-sm" style={{ display: activeMenu === "traineeApplication" ? 'block' : 'none' }}>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/trainee-application/for-verification" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/trainee-application/for-verification') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">content_paste_search</span>
                                                                <p>For Verification</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/trainee-application/enrolled" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/trainee-application/enrolled') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">verified</span>
                                                                <p>Enrolled</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/trainee-application/finished" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/trainee-application/finished') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">fact_check</span>
                                                                <p>Finished</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/trainee-application/others" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/trainee-application/others') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">read_more</span>
                                                                <p>Others</p>
                                                            </Link>
                                                        </li>
                                                    </ul>
                                                </li>

                                                <li className={`nav-item ${activeMenu === 'training' && 'menu-open'}`}>
                                                    <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/training') ? 'active' : ''}`} onClick={() => setActiveMenu(activeMenu === 'training' ? '' : 'training')}>
                                                        <span className="nav-icon material-icons-outlined">golf_course</span>
                                                        <p>
                                                            Training
                                                            <i className="fas fa-angle-left right"></i>
                                                        </p>
                                                    </Link>

                                                    <ul className="nav nav-treeview bg-light rounded-sm" style={{ display: activeMenu === "training" ? 'block' : 'none' }}>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/training/modules" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/training/modules') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">book</span>
                                                                <p>Modules</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/training/training-fees" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/training/training-fees') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">payment</span>
                                                                <p>Training Fees</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/training/training-requirements" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/training/training-requirements') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">attach_file</span>
                                                                <p>Requirements</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/training/certificates" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/training/certificates') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">workspace_premium</span>
                                                                <p>Certificates</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/training/schedules" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/training/schedules') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">date_range</span>
                                                                <p>Schedule</p>
                                                            </Link>
                                                        </li>
                                                    </ul>
                                                </li>
                                            </>
                                        }
=======
                                            {
                                                ["SUPERADMIN", "ADMIN-ENROLLMENT"].includes(userData?.role) && <>
                                                    <li className="nav-item">
                                                        <Divider sx={{ opacity: 0.6, borderStyle: 'dashed' }} className='small text-muted'>ENROLLMENT</Divider>
                                                    </li>

                                                    <li className={`nav-item ${activeMenu === 'traineeApplication' && 'menu-open'}`}>
                                                        <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/trainee-application') ? 'active' : ''}`} onClick={() => setActiveMenu(activeMenu === 'traineeApplication' ? '' : 'traineeApplication')}>
                                                            <span className="nav-icon material-icons-outlined">group</span>
                                                            <p>
                                                                Trainee Application
                                                                <i className="fas fa-angle-left right"></i>
                                                            </p>
                                                        </Link>

                                                        <ul className="nav nav-treeview bg-light rounded-sm" style={{ display: activeMenu === "traineeApplication" ? 'block' : 'none' }}>
                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/enrollment/trainee-application/for-verification" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/trainee-application/for-verification') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">content_paste_search</span>
                                                                    <p>For Verification</p>
                                                                </Link>
                                                            </li>
                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/enrollment/trainee-application/enrolled" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/trainee-application/enrolled') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">verified</span>
                                                                    <p>Enrolled</p>
                                                                </Link>
                                                            </li>

                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/enrollment/trainee-application/finished" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/trainee-application/finished') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">fact_check</span>
                                                                    <p>Finished</p>
                                                                </Link>
                                                            </li>

                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/enrollment/trainee-application/others" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/trainee-application/others') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">read_more</span>
                                                                    <p>Others</p>
                                                                </Link>
                                                            </li>
                                                        </ul> 
                                                    </li>
                                                    
                                                    <li className={`nav-item ${activeMenu === 'training' && 'menu-open'}`}>
                                                        <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/training') ? 'active' : ''}`} onClick={() => setActiveMenu(activeMenu === 'training' ? '' : 'training') }>
                                                            <span className="nav-icon material-icons-outlined">golf_course</span>
                                                            <p>
                                                                Training
                                                                <i className="fas fa-angle-left right"></i>
                                                            </p>
                                                        </Link>
                                                        
                                                        <ul className="nav nav-treeview bg-light rounded-sm" style={{ display: activeMenu === "training" ? 'block' : 'none' }}>                                                          
                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/enrollment/training/modules" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/training/modules') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">book</span>
                                                                    <p>Modules</p>
                                                                </Link>
                                                            </li>

                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/enrollment/training/training-fees" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/training/training-fees') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">payment</span>
                                                                    <p>Training Fees</p>
                                                                </Link>
                                                            </li>

                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/enrollment/training/training-requirements" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/training/training-requirements') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">attach_file</span>
                                                                    <p>Requirements</p>
                                                                </Link>
                                                            </li>

                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/enrollment/training/certificates" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/training/certificates') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">workspace_premium</span>
                                                                    <p>Certificates</p>
                                                                </Link>
                                                            </li>

                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/enrollment/training/schedules" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/training/schedules') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">date_range</span>
                                                                    <p>Schedule</p>
                                                                </Link>
                                                            </li>
                                                        </ul>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/admin/enrollment/licenses" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/licenses') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">attribution</span>
                                                            <p>Licenses</p>
                                                        </Link>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/admin/enrollment/ranks" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/ranks') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">military_tech</span>
                                                            <p>Ranks</p>
                                                        </Link>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/admin/enrollment/schools" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/schools') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">school</span>
                                                            <p>Schools</p>
                                                        </Link>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/admin/enrollment/courses" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/courses') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">class</span>
                                                            <p>Courses</p>
                                                        </Link>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/admin/enrollment/vouchers" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/vouchers') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">local_play</span>
                                                            <p>Vouchers</p>
                                                        </Link>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/admin/enrollment/sponsors" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/enrollment/sponsors') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">groups</span>
                                                            <p>Sponsors</p>
                                                        </Link>
                                                    </li>
                                                </>
                                            }

                                            {
                                                ["SUPERADMIN", "ADMIN-LIBRARY", "TRAINER"].includes(userData?.role) && <>
                                                    <li className="nav-item">
                                                        <Divider sx={{ opacity: 0.6, borderStyle: 'dashed' }} className='small text-muted'>LIBRARY</Divider>
                                                    </li>

                                                    {
                                                        ["SUPERADMIN", "ADMIN-LIBRARY"].includes(userData?.role) &&
                                                        <>
                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/library/books" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/books') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">list_alt</span>
                                                                    <p>Books</p>
                                                                </Link>
                                                            </li>

                                                            <li className={`nav-item ${activeMenu === 'library-requests' && 'menu-open'}`}>
                                                                <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/requests/') ? 'active' : ''}`} onClick={() => setActiveMenu(activeMenu === 'library-requests' ? '' : 'library-requests') }>
                                                                    <span className="nav-icon material-icons-outlined">push_pin</span>
                                                                    <p>
                                                                        Requests
                                                                        <i className="fas fa-angle-left right"></i>
                                                                    </p>
                                                                </Link>
                                                                
                                                                <ul className="nav nav-treeview bg-light rounded-sm" style={{ display: activeMenu === "library-requests" ? 'block' : 'none' }}>
                                                                    <li className="nav-item">
                                                                        <Link to="/welcome/admin/library/requests/all" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/requests/all') ? 'active' : ''}`}>
                                                                            <span className="nav-icon material-icons-outlined">push_pin</span>
                                                                            <div className='d-flex align-items-center w-100 justify-content-between'>   
                                                                                <p>All</p>
                                                                                <div>{ reservationCount?.total }</div>
                                                                            </div>
                                                                        </Link>
                                                                    </li>

                                                                    <li className="nav-item">
                                                                        <Link to="/welcome/admin/library/requests/active" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/requests/active') ? 'active' : ''}`}>
                                                                            <span className="nav-icon material-icons-outlined">notification_important</span>
                                                                            <div className='d-flex align-items-center w-100 justify-content-between'>   
                                                                                <p>Active</p>
                                                                                <div>{ reservationCount?.active }</div>
                                                                            </div>
                                                                        </Link>
                                                                    </li>

                                                                    <li className="nav-item">
                                                                        <Link to="/welcome/admin/library/requests/for-csm" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/requests/for-csm') ? 'active' : ''}`}>
                                                                            <span className="nav-icon material-icons-outlined">assignment</span>
                                                                            <div className='d-flex align-items-center w-100 justify-content-between'>   
                                                                                <p>For CSM</p>
                                                                                <div>{ reservationCount?.for_csm }</div>
                                                                            </div>
                                                                        </Link>
                                                                    </li>

                                                                    <li className="nav-item">
                                                                        <Link to="/welcome/admin/library/requests/completed" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/requests/completed') ? 'active' : ''}`}>
                                                                            <span className="nav-icon material-icons-outlined">done</span>
                                                                            <div className='d-flex align-items-center w-100 justify-content-between'>   
                                                                                <p>Completed</p>
                                                                                <div>{ reservationCount?.completed }</div>
                                                                            </div>
                                                                        </Link>
                                                                    </li>

                                                                    <li className="nav-item">
                                                                        <Link to="/welcome/admin/library/requests/extending" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/requests/extending') ? 'active' : ''}`}>
                                                                            <span className="nav-icon material-icons-outlined">more_time</span>
                                                                            <div className='d-flex align-items-center w-100 justify-content-between'>   
                                                                                <p>Extending</p>
                                                                                <div>{ reservationCount?.extending }</div>
                                                                            </div>
                                                                        </Link>
                                                                    </li>
                                                                </ul>
                                                            </li>
>>>>>>> 19bce8c6b71727e9c72f2e30521f3520721a5e59

                                        {
                                            ["SUPERADMIN", "ADMIN-LIBRARY"].includes(userData?.role) && <>
                                                <li className={`nav-item ${activeMenu === 'library' && 'menu-open'}`}>
                                                    <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library') ? 'active' : ''}`} onClick={() => setActiveMenu(activeMenu === 'library' ? '' : 'library')}>
                                                        <span className="nav-icon material-icons-outlined">book</span>
                                                        <p>
                                                            Library
                                                            <i className="fas fa-angle-left right"></i>
                                                        </p>
                                                    </Link>

<<<<<<< HEAD
                                                    <ul className="nav nav-treeview bg-light rounded-sm" style={{ display: activeMenu === "library" ? 'block' : 'none' }}>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/library/books" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/books') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">list_alt</span>
                                                                <p>Books</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/library/requests" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/requests') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">push_pin</span>
                                                                <p>Requests</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/library/create-walk-in-request" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/create-walk-in-request') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">directions_walk</span>
                                                                <p>Create Walk-in Request</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/library/book/new" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/book/new') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">add</span>
                                                                <p>Create New Book</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <div className={`text-bold py-1 d-flex align-items-center text-muted`} style={{ paddingLeft: '22px' }}>
                                                                Components
                                                            </div>
                                                        </li>
=======
                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/library/book/new" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/book/new') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">add</span>
                                                                    <p>Create New Book</p>
                                                                </Link>
                                                            </li>

                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/library/genre" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/genre') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">label</span>
                                                                    <p>Genre</p>
                                                                </Link>
                                                            </li>
                                                        </>
                                                    }

                                                    {
                                                        ['TRAINER'].includes(userData?.role) &&
                                                        <>
                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/library/my-requests" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/my-requests') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">push_pin</span>
                                                                    <p>My Requests</p>
                                                                </Link>
                                                            </li>

                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/library/request-book" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/request-book') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">bookmark_add</span>
                                                                    <p>Request Book</p>
                                                                </Link>
                                                            </li>
                                                        </>
                                                    }
                                                </>
                                            }

                                            {
                                                ["SUPERADMIN", "ADMIN-DORMITORY", "TRAINER"].includes(userData?.role) && <>
                                                    <li className="nav-item">
                                                        <Divider sx={{ opacity: 0.6, borderStyle: 'dashed' }} className='small text-muted'>DORMITORY</Divider>
                                                    </li>

                                                    {
                                                        ["SUPERADMIN", "ADMIN-LIBRARY"].includes(userData?.role) &&
                                                        <>
                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/dormitory/dormitories" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('dormitory/dormitories') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">balcony</span>
                                                                    <p>Dormitories</p>
                                                                </Link>
                                                            </li>

                                                            <li className={`nav-item ${activeMenu === 'dormitory-requests' && 'menu-open'}`}>
                                                                <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/requests/') ? 'active' : ''}`} onClick={() => setActiveMenu(activeMenu === 'dormitory-requests' ? '' : 'dormitory-requests') }>
                                                                    <span className="nav-icon material-icons-outlined">push_pin</span>
                                                                    <p>
                                                                        Requests
                                                                        <i className="fas fa-angle-left right"></i>
                                                                    </p>
                                                                </Link>
                                                                
                                                                <ul className="nav nav-treeview bg-light rounded-sm" style={{ display: activeMenu === "dormitory-requests" ? 'block' : 'none' }}>
                                                                    <li className="nav-item">
                                                                        <Link to="/welcome/admin/dormitory/requests/all" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/requests/all') ? 'active' : ''}`}>
                                                                            <span className="nav-icon material-icons-outlined">push_pin</span>
                                                                            <div className='d-flex align-items-center w-100 justify-content-between'>   
                                                                                <p>All</p>
                                                                                <div>0</div>
                                                                            </div>
                                                                        </Link>
                                                                    </li>

                                                                    <li className="nav-item">
                                                                        <Link to="/welcome/admin/dormitory/requests/pending" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/requests/pending') ? 'active' : ''}`}>
                                                                            <span className="nav-icon material-icons-outlined">pending</span>
                                                                            <div className='d-flex align-items-center w-100 justify-content-between'>   
                                                                                <p>Pending</p>
                                                                                <div>0</div>
                                                                            </div>
                                                                        </Link>
                                                                    </li>

                                                                    <li className="nav-item">
                                                                        <Link to="/welcome/admin/dormitory/requests/active" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/requests/active') ? 'active' : ''}`}>
                                                                            <span className="nav-icon material-icons-outlined">notifications_active</span>
                                                                            <div className='d-flex align-items-center w-100 justify-content-between'>   
                                                                                <p>Active</p>
                                                                                <div>0</div>
                                                                            </div>
                                                                        </Link>
                                                                    </li>
                                                                    
                                                                    <li className="nav-item">
                                                                        <Link to="/welcome/admin/dormitory/requests/approved" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/requests/approved') ? 'active' : ''}`}>
                                                                            <span className="nav-icon material-icons-outlined">how_to_reg</span>
                                                                            <div className='d-flex align-items-center w-100 justify-content-between'>   
                                                                                <p>Approved</p>
                                                                                <div>0</div>
                                                                            </div>
                                                                        </Link>
                                                                    </li>

                                                                    <li className="nav-item">
                                                                        <Link to="/welcome/admin/dormitory/requests/extending" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/requests/extending') ? 'active' : ''}`}>
                                                                            <span className="nav-icon material-icons-outlined">more_time</span>
                                                                            <div className='d-flex align-items-center w-100 justify-content-between'>   
                                                                                <p>Extending</p>
                                                                                <div>0</div>
                                                                            </div>
                                                                        </Link>
                                                                    </li>

                                                                    <li className="nav-item">
                                                                        <Link to="/welcome/admin/dormitory/requests/settled" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/requests/settled') ? 'active' : ''}`}>
                                                                            <span className="nav-icon material-icons-outlined">done</span>
                                                                            <div className='d-flex align-items-center w-100 justify-content-between'>   
                                                                                <p>Settled</p>
                                                                                <div>0</div>
                                                                            </div>
                                                                        </Link>
                                                                    </li>
                                                                </ul>
                                                            </li>
>>>>>>> 19bce8c6b71727e9c72f2e30521f3520721a5e59

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/library/components/genre" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/components/genre') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">label</span>
                                                                <p>Genre</p>
                                                            </Link>
                                                        </li>
                                                    </ul>
                                                </li>
                                            </>
                                        }

<<<<<<< HEAD
                                        {
                                            ["SUPERADMIN", "ADMIN-DORMITORY"].includes(userData?.role) && <>
                                                <li className={`nav-item ${activeMenu === 'dormitory' && 'menu-open'}`}>
                                                    <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory') ? 'active' : ''}`} onClick={() => setActiveMenu(activeMenu === 'dormitory' ? '' : 'dormitory')}>
                                                        <span className="nav-icon material-icons-outlined">apartment</span>
                                                        <p>
                                                            Dormitory
                                                            <i className="fas fa-angle-left right"></i>
                                                        </p>
                                                    </Link>

                                                    <ul className="nav nav-treeview bg-light rounded-sm" style={{ display: activeMenu === "dormitory" ? 'block' : 'none' }}>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/dormitory/dormitories" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('dormitory/dormitories') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">balcony</span>
                                                                <p>Dormitories</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/dormitory/room-requests" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/room-requests') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">push_pin</span>
                                                                <p>Requests</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/dormitory/create-walk-in-request" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/create-walk-in-request') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">directions_walk</span>
                                                                <p>Create Walk-in Request</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/dormitory/new" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/new') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">add</span>
                                                                <p>Create New Dorm</p>
                                                            </Link>
                                                        </li>
                                                    </ul>
                                                </li>
                                            </>
                                        }

                                        {
                                            ["SUPERADMIN"].includes(userData?.role) && <>
                                                <li className={`nav-item ${activeMenu === 'masterlist' && 'menu-open'}`}>
                                                    <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/masterlist') ? 'active' : ''}`} onClick={() => setActiveMenu(activeMenu === 'masterlist' ? '' : 'masterlist')}>
                                                        <span className="nav-icon material-icons-outlined">list_alt</span>
                                                        <p>
                                                            Masterlist
                                                            <i className="fas fa-angle-left right"></i>
                                                        </p>
                                                    </Link>

                                                    <ul className="nav nav-treeview bg-light rounded-sm" style={{ display: activeMenu === "masterlist" ? 'block' : 'none' }}>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/masterlist/schools" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/masterlist/schools') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">school</span>
                                                                <p>Schools</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/masterlist/courses" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/masterlist/courses') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">class</span>
                                                                <p>Courses</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/masterlist/vouchers" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/masterlist/vouchers') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">local_play</span>
                                                                <p>Vouchers</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/masterlist/sponsors" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/masterlist/sponsors') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">groups</span>
                                                                <p>Sponsors</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/masterlist/employers" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/masterlist/employers') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">emoji_people</span>
                                                                <p>Employers</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/masterlist/positions" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/masterlist/positions') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">badge</span>
                                                                <p>Positions</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/masterlist/users" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/masterlist/users') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">supervised_user_circle</span>
                                                                <p>Users</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/masterlist/licenses" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/masterlist/licenses') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">attribution</span>
                                                                <p>Licenses</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/masterlist/ranks" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/masterlist/ranks') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">military_tech</span>
                                                                <p>Ranks</p>
                                                            </Link>
                                                        </li>
                                                    </ul>
                                                </li>

                                                <li className={`nav-item ${activeMenu === 'invoices' && 'menu-open'}`}>
                                                    <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/invoices') ? 'active' : ''}`} onClick={() => setActiveMenu(activeMenu === 'invoices' ? '' : 'invoices')}>
                                                        <span className="nav-icon material-icons-outlined">point_of_sale</span>
                                                        <p>
                                                            Invoices
                                                            <i className="fas fa-angle-left right"></i>
                                                        </p>
                                                    </Link>

                                                    <ul className="nav nav-treeview bg-light rounded-sm" style={{ display: activeMenu === "invoices" ? 'block' : 'none' }}>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/invoices/pending" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/invoices/pending') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">pending</span>
                                                                <p>Pending Payment</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/invoices/for-verification" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/invoices/for-verification') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">content_paste_search</span>
                                                                <p>Payment for Verification</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/invoices/verified" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/invoices/verified') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">credit_score</span>
                                                                <p>Verified Payment</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/invoices/others" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/invoices/others') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">read_more</span>
                                                                <p>Others</p>
                                                            </Link>
                                                        </li>
                                                    </ul>
                                                </li>
                                            </>
                                        }

                                        {
                                            ['TRAINER'].includes(userData?.role) &&
                                            <>
                                                <li className={`nav-item ${activeMenu === 'library' && 'menu-open'}`}>
                                                    <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library') ? 'active' : ''}`} onClick={() => setActiveMenu(activeMenu === 'library' ? '' : 'library')}>
                                                        <span className="nav-icon material-icons-outlined">book</span>
                                                        <p>
                                                            Library
                                                            <i className="fas fa-angle-left right"></i>
                                                        </p>
                                                    </Link>

                                                    <ul className="nav nav-treeview bg-light rounded-sm" style={{ display: activeMenu === "library" ? 'block' : 'none' }}>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/library/my-requests" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/my-requests') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">push_pin</span>
                                                                <p>My Requests</p>
                                                            </Link>
                                                        </li>

                                                        <li className="nav-item">
                                                            <Link to="/welcome/admin/library/request-book" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/library/request-book') ? 'active' : ''}`}>
=======
                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/dormitory/new" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/new') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">add</span>
                                                                    <p>Create New Dorm</p>
                                                                </Link>
                                                            </li>

                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/dormitory/inventory" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/inventory') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">inventory</span>
                                                                    <p>Inventory</p>
                                                                </Link>
                                                            </li>
                                                        </>
                                                    }

                                                    {
                                                        ["TRAINER"].includes(userData?.role) &&
                                                        <>
                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/dormitory/my-requests" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/my-requests') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">push_pin</span>
                                                                    <p>My Requests</p>
                                                                </Link>
                                                            </li>

                                                            <li className="nav-item">
                                                                <Link to="/welcome/admin/dormitory/request-dormitory" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/dormitory/request-dormitory') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">add_home</span>
                                                                    <p>Request Dormitory</p>
                                                                </Link>
                                                            </li>
                                                        </>
                                                    }
                                                </>
                                            }
                                            
                                            {
                                                ["SUPERADMIN"].includes(userData?.role) && <>
                                                    <li className="nav-item">
                                                        <Divider sx={{ opacity: 0.6, borderStyle: 'dashed' }} className='small text-muted'>MASTERLIST</Divider>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/admin/masterlist/employers" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/masterlist/employers') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">emoji_people</span>
                                                            <p>Employers</p>
                                                        </Link>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/admin/masterlist/positions" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/masterlist/positions') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">badge</span>
                                                            <p>Positions</p>
                                                        </Link>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/admin/masterlist/users" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/masterlist/users') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">supervised_user_circle</span>
                                                            <p>Users</p>
                                                        </Link>
                                                    </li>
                                                </>
                                            }

                                            {
                                                ["SUPERADMIN", "ADMIN-CASHIER"].includes(userData?.role) && <>
                                                    <li className="nav-item">
                                                        <Divider sx={{ opacity: 0.6, borderStyle: 'dashed' }} className='small text-muted'>CASHIER</Divider>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/admin/cashier/pending" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/cashier/pending') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">pending</span>
                                                            <p>Pending Payment</p>
                                                        </Link>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/admin/cashier/for-verification" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/cashier/for-verification') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">content_paste_search</span>
                                                            <p>Payment for Verification</p>
                                                        </Link>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/admin/cashier/verified" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/cashier/verified') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">credit_score</span>
                                                            <p>Verified Payment</p>
                                                        </Link>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/admin/cashier/others" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/cashier/others') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">read_more</span>
                                                            <p>Others</p>
                                                        </Link>
                                                    </li>
                                                </>
                                            }
                                            
                                            <li className="nav-item">
                                                <Divider sx={{ opacity: 0.6, borderStyle: 'dashed' }} className='small text-muted'>ACCOUNT SETTINGS</Divider>
                                            </li>

                                            <li className="nav-item">
                                                <Link to="/welcome/admin/account-settings/view-account" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/account-settings/view-account') ? 'active' : ''}`}>
                                                    <span className="nav-icon material-icons-outlined">visibility</span>
                                                    <p>View Account</p>
                                                </Link>
                                            </li>

                                            <li className="nav-item">
                                                <Link to="/welcome/admin/account-settings/change-password" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/account-settings/change-password') ? 'active' : ''}`}>
                                                    <span className="nav-icon material-icons-outlined">password</span>
                                                    <p>Change Password</p>
                                                </Link>
                                            </li>

                                            <li className="nav-item">
                                                <Link to="/welcome/admin/account-settings/audit-trails" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/account-settings/audit-trails') ? 'active' : ''}`}>
                                                    <span className="nav-icon material-icons-outlined">history</span>
                                                    <p>Audit Trails</p>
                                                </Link>
                                            </li>

                                            <li className="nav-item mb-5">
                                                <Link to="#" data-toggle="modal" data-target="#logout_user_2" onClick={() => {
                                                    setIsModalOpen('YES');
                                                    setModalData(null);
                                                    setModalOpenId(2);
                                                    setModalIndex(2);
                                                }} className={`text-danger nav-link py-1 d-flex align-items-center`}>
                                                    <span className="nav-icon material-icons-outlined">logout</span>
                                                    <p>Logout</p>
                                                </Link>
                                            </li>
                                        </>
                                    :   <>
                                            <li className="nav-item">
                                                <Link to="/welcome/trainee/dashboard" onClick={() => setActiveMenu('dashboard')} className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/dashboard') ? 'active' : ''}`}>
                                                    <span className="nav-icon material-icons-outlined">insights</span>
                                                    <p>Dashboard</p>
                                                </Link>
                                            </li>
    
                                            <li className={`nav-item ${activeMenu === 'enrollment' ? 'menu-open' : ''} `} onClick={() => setActiveMenu(activeMenu === 'enrollment' ? activeMenu : 'enrollment')}>
                                                <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/enrollment') ? 'active' : ''}`}>
                                                    <span className="nav-icon material-icons-outlined">school</span>
                                                    <p>Enrollment <i className="fas fa-angle-left right"></i>
                                                    </p>
                                                </Link>
                                                {(activeMenu === 'enrollment') && (
                                                    <ul className="nav nav-treeview bg-light rounded-sm">
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/enrollment/enroll_new_training" onClick={() => setActiveMenu('enrollment')}
                                                                className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/enrollment/enroll_new_training') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">collections_bookmark</span>
                                                                <p>Enroll new Training</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/enrollment/for_verification" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('/welcome/trainee/enrollment/for_verification') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">bookmark_add</span>
                                                                <p>For verification</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/enrollment/for_payment" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/library/for_payment') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">attach_money</span>
                                                                <p>For Payment</p>
                                                            </Link>
                                                        </li>
    
                                                    </ul>
                                                )}
                                            </li>
    
                                            <li className={`nav-item ${activeMenu === 'my-trainings' ? 'menu-open' : ''} `} onClick={() => setActiveMenu(activeMenu === 'my-trainings' ? activeMenu : 'my-trainings')}>
                                                <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-trainings') ? 'active' : ''}`}>
                                                    <span className="nav-icon material-icons-outlined">golf_course</span>
                                                    <p>
                                                        My Trainings
                                                        <i className="fas fa-angle-left right"></i>
                                                    </p>
                                                </Link>
    
                                                {(activeMenu === 'my-trainings') && (
                                                    <ul className="nav nav-treeview bg-light rounded-sm">
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/my-trainings/enrolled" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-trainings/enrolled') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">how_to_reg</span>
                                                                <p>Enrolled</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/my-trainings/finished" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-trainings/finished') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">emoji_events</span>
                                                                <p>Finished</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/my-trainings/cancelled" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-trainings/cancelled') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">cancel</span>
                                                                <p>Cancelled</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/my-trainings/expired" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-trainings/expired') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">timer_off</span>
                                                                <p>Expired</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/my-trainings/declined" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-trainings/declined') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">event_busy</span>
                                                                <p>Declined</p>
                                                            </Link>
                                                        </li>
                                                    </ul>
                                                )}
                                            </li>
    
                                            <li className="nav-item">
                                                <Link to="/welcome/trainee/dormitory" onClick={() => setActiveMenu('dormitory')} className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/dormitory') ? 'active' : ''}`}>
                                                    <span className="nav-icon material-icons-outlined">apartment</span>
                                                    <p>Dormitory</p>
                                                </Link>
                                            </li>
    
                                            <li className={`nav-item ${activeMenu === 'library' ? 'menu-open' : ''} `} onClick={() => setActiveMenu(activeMenu === 'library' ? activeMenu : 'library')}>
                                                <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/library') ? 'active' : ''}`}>
                                                    <span className="nav-icon material-icons-outlined">book</span>
                                                    <p>
                                                        Library
                                                        <i className="fas fa-angle-left right"></i>
                                                    </p>
                                                </Link>
    
                                                {(activeMenu === 'library') && (
                                                    <ul className="nav nav-treeview bg-light rounded-sm">
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/library/requests" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/library/requests') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">collections_bookmark</span>
                                                                <p>My Request</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/library/request-book" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/library/request-book') ? 'active' : ''}`}>
>>>>>>> 19bce8c6b71727e9c72f2e30521f3520721a5e59
                                                                <span className="nav-icon material-icons-outlined">bookmark_add</span>
                                                                <p>Request Book</p>
                                                            </Link>
                                                        </li>
<<<<<<< HEAD
                                                    </ul>
                                                </li>
                                            </>
                                        }

                                        <li className={`nav-item ${activeMenu === 'my-account' && 'menu-open'}`}>
                                            <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/my-account') ? 'active' : ''}`} onClick={() => setActiveMenu(activeMenu === 'my-account' ? '' : 'my-account')}>
                                                <span className="nav-icon material-icons-outlined">manage_accounts</span>
                                                <p>
                                                    My Account
                                                    <i className="fas fa-angle-left right"></i>
                                                </p>
                                            </Link>

                                            <ul className="nav nav-treeview bg-light rounded-sm" style={{ display: activeMenu === "my-account" ? 'block' : 'none' }}>
                                                <li className="nav-item">
                                                    <Link to="/welcome/admin/my-account/view-account" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/my-account/view-account') ? 'active' : ''}`}>
                                                        <span className="nav-icon material-icons-outlined">visibility</span>
                                                        <p>View Account</p>
                                                    </Link>
                                                </li>

                                                <li className="nav-item">
                                                    <Link to="/welcome/admin/my-account/change-password" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/my-account/change-password') ? 'active' : ''}`}>
                                                        <span className="nav-icon material-icons-outlined">password</span>
                                                        <p>Change Password</p>
                                                    </Link>
                                                </li>

                                                <li className="nav-item">
                                                    <Link to="/welcome/admin/my-account/audit-trails" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/admin/my-account/audit-trails') ? 'active' : ''}`}>
                                                        <span className="nav-icon material-icons-outlined">history</span>
                                                        <p>Audit Trails</p>
                                                    </Link>
                                                </li>

                                                <li className="nav-item">
                                                    <Link to="#" data-toggle="modal" data-target="#logout_user_2" onClick={() => {
                                                        setIsModalOpen('YES');
                                                        setModalData(null);
                                                        setModalOpenId(2);
                                                        setModalIndex(2);
                                                    }} className={`text-danger nav-link py-1 d-flex align-items-center`}>
                                                        <span className="nav-icon material-icons-outlined">logout</span>
                                                        <p>Logout</p>
                                                    </Link>
                                                </li>
                                            </ul>
                                        </li>
                                    </>
                                    : <>
                                        <li className="nav-item">
                                            <Link to="/welcome/trainee/dashboard" onClick={() => setActiveMenu('dashboard')} className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/dashboard') ? 'active' : ''}`}>
                                                <span className="nav-icon material-icons-outlined">insights</span>
                                                <p>Dashboard</p>
                                            </Link>
                                        </li>

                                        <li className={`nav-item ${activeMenu === 'enrollment' ? 'menu-open' : ''} `} onClick={() => setActiveMenu(activeMenu === 'enrollment' ? activeMenu : 'enrollment')}>
                                            <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/enrollment') ? 'active' : ''}`}>
                                                <span className="nav-icon material-icons-outlined">school</span>
                                                <p>Enrollment <i className="fas fa-angle-left right"></i>
                                                </p>
                                            </Link>
                                            {(activeMenu === 'enrollment') && (
                                                <ul className="nav nav-treeview bg-light rounded-sm">
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/enrollment/enroll_new_training" onClick={() => setActiveMenu('enrollment')}
                                                            className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/enrollment/enroll_new_training') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">collections_bookmark</span>
                                                            <p>Enroll new Training</p>
                                                        </Link>
                                                    </li>
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/enrollment/for_verification" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('/welcome/trainee/enrollment/for_verification') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">bookmark_add</span>
                                                            <p>For verification</p>
                                                        </Link>
                                                    </li>
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/enrollment/for_payment" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/library/for_payment') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">attach_money</span>
                                                            <p>For Payment</p>
                                                        </Link>
                                                    </li>

                                                </ul>
                                            )}
                                        </li>

                                        <li className={`nav-item ${activeMenu === 'my-trainings' ? 'menu-open' : ''} `} onClick={() => setActiveMenu(activeMenu === 'my-trainings' ? activeMenu : 'my-trainings')}>
                                            <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-trainings') ? 'active' : ''}`}>
                                                <span className="nav-icon material-icons-outlined">golf_course</span>
                                                <p>
                                                    My Trainings
                                                    <i className="fas fa-angle-left right"></i>
                                                </p>
                                            </Link>

                                            {(activeMenu === 'my-trainings') && (
                                                <ul className="nav nav-treeview bg-light rounded-sm">
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/my-trainings/enrolled" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-trainings/enrolled') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">how_to_reg</span>
                                                            <p>Enrolled</p>
                                                        </Link>
                                                    </li>
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/my-trainings/finished" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-trainings/finished') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">emoji_events</span>
                                                            <p>Finished</p>
                                                        </Link>
                                                    </li>
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/my-trainings/cancelled" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-trainings/cancelled') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">cancel</span>
                                                            <p>Cancelled</p>
                                                        </Link>
                                                    </li>
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/my-trainings/expired" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-trainings/expired') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">timer_off</span>
                                                            <p>Expired</p>
                                                        </Link>
                                                    </li>
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/my-trainings/declined" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-trainings/declined') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">event_busy</span>
                                                            <p>Declined</p>
                                                        </Link>
                                                    </li>
                                                </ul>
                                            )}
                                        </li>

                                        <li className={`nav-item ${activeMenu === 'dormitory' ? 'menu-open' : ''} `} onClick={() => setActiveMenu(activeMenu === 'dormitory' ? activeMenu : 'dormitory')}>
                                            <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/dormitory') ? 'active' : ''}`}>
                                                <span className="nav-icon material-icons-outlined">book</span>
                                                <p>
                                                    Dormitory
                                                    <i className="fas fa-angle-left right"></i>
                                                </p>
                                            </Link>

                                            {(activeMenu === 'dormitory') && (
                                                <ul className="nav nav-treeview bg-light rounded-sm">
                                                    <li className="nav-item">
                                                        <Link to="welcome/trainee/dormitory" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/dormitory') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">night_shelter</span>
                                                            <p>Dormitory Request</p>
                                                        </Link>
                                                    </li>
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/my-dormitory" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('/welcome/trainee/my-dormitory') ? 'active' : ''}`}>
                                                            <i className="fas fa-bed left ml-2 mr-1"></i>
                                                            <p>My Dormitory</p>
                                                        </Link>
                                                    </li>
                                                </ul>
                                            )}
                                        </li>

                                        <li className={`nav-item ${activeMenu === 'library' ? 'menu-open' : ''} `} onClick={() => setActiveMenu(activeMenu === 'library' ? activeMenu : 'library')}>
                                            <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/library') ? 'active' : ''}`}>
                                                <span className="nav-icon material-icons-outlined">book</span>
                                                <p>
                                                    Library
                                                    <i className="fas fa-angle-left right"></i>
                                                </p>
                                            </Link>

                                            {(activeMenu === 'library') && (
                                                <ul className="nav nav-treeview bg-light rounded-sm">
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/library/requests" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/library/requests') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">collections_bookmark</span>
                                                            <p>My Request</p>
                                                        </Link>
                                                    </li>
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/library/request-book" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/library/request-book') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">bookmark_add</span>
                                                            <p>Request Book</p>
                                                        </Link>
                                                    </li>

                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/library/penalty" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/library/penalty') ? 'active' : ''}`}>
                                                            <span className="text-danger nav-icon material-icons-outlined">priority_high</span>
                                                            <p>Penalties</p>
                                                        </Link>
                                                    </li>
                                                </ul>
                                            )}
                                        </li>

                                        <li className="nav-item">
                                            <Link to="/welcome/trainee/invoice" onClick={() => setActiveMenu('invoice')} className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/invoice') ? 'active' : ''}`}>
                                                <span className="nav-icon material-icons-outlined">account_balance</span>
                                                <p>Invoice</p>
                                            </Link>
                                        </li>

                                        <li className={`nav-item ${activeMenu === 'my-account' ? 'menu-open' : ''} `} onClick={() => setActiveMenu(activeMenu === 'my-account' ? activeMenu : 'my-account')}>
                                            <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-account') ? 'active' : ''}`}>
                                                <span className="nav-icon material-icons-outlined">account_circle</span>
                                                <p>
                                                    My Account
                                                    <i className="fas fa-angle-left right"></i>
                                                </p>
                                            </Link>

                                            {(activeMenu === 'my-account') && (
                                                <ul className="nav nav-treeview bg-light rounded-sm">
                                                    {
                                                        userData?.additional_trainee_info &&
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/my-account/digital-id" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-account/digital-id') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">badge</span>
                                                                <p>Digital ID</p>
                                                            </Link>
                                                        </li>
                                                    }

                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/my-account/view-account" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-account/view-account') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">visibility</span>
                                                            <p>View Account</p>
                                                        </Link>
                                                    </li>
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/my-account/update-account" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-account/update-account') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">edit</span>
                                                            <p>Update Account</p>
                                                        </Link>
                                                    </li>
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/my-account/change-password" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-account/change-password') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">lock_reset</span>
                                                            <p>Change Password</p>
                                                        </Link>
                                                    </li>
                                                    <li className="nav-item">
                                                        <Link to="/welcome/trainee/my-account/audit-trails" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-account/audit-trails') ? 'active' : ''}`}>
                                                            <span className="nav-icon material-icons-outlined">history</span>
                                                            <p>Audit Trails</p>
                                                        </Link>
                                                    </li>
                                                    <li className="nav-item">
                                                        <Link to="#" data-toggle="modal" data-target="#logout_user_2" onClick={() => {
                                                            setIsModalOpen('YES');
                                                            setModalData(null);
                                                            setModalOpenId(2);
                                                            setModalIndex(2);
                                                        }} className={`text-danger nav-link py-1 d-flex align-items-center`}>
                                                            <span className="nav-icon material-icons-outlined">logout</span>
                                                            <p>Logout</p>
                                                        </Link>
                                                    </li>
                                                </ul>
                                            )}
                                        </li>
                                    </>
=======
    
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/library/penalty" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/library/penalty') ? 'active' : ''}`}>
                                                                <span className="text-danger nav-icon material-icons-outlined">priority_high</span>
                                                                <p>Penalties</p>
                                                            </Link>
                                                        </li>
                                                    </ul>
                                                )}
                                            </li>
    
                                            <li className="nav-item">
                                                <Link to="/welcome/trainee/invoice" onClick={() => setActiveMenu('invoice')} className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/invoice') ? 'active' : ''}`}>
                                                    <span className="nav-icon material-icons-outlined">account_balance</span>
                                                    <p>Invoice</p>
                                                </Link>
                                            </li>
                                            
                                            <li className={`nav-item ${activeMenu === 'my-account' ? 'menu-open' : ''} `} onClick={() => setActiveMenu(activeMenu === 'my-account' ? activeMenu : 'my-account')}>
                                                <Link to="#" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-account') ? 'active' : ''}`}>
                                                    <span className="nav-icon material-icons-outlined">account_circle</span>
                                                    <p>
                                                        My Account
                                                        <i className="fas fa-angle-left right"></i>
                                                    </p>
                                                </Link>
    
                                                {(activeMenu === 'my-account') && (
                                                    <ul className="nav nav-treeview bg-light rounded-sm">
                                                        {
                                                            userData?.additional_trainee_info &&
                                                            <li className="nav-item">
                                                                <Link to="/welcome/trainee/my-account/digital-id" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-account/digital-id') ? 'active' : ''}`}>
                                                                    <span className="nav-icon material-icons-outlined">badge</span>
                                                                    <p>Digital ID</p>
                                                                </Link>
                                                            </li>
                                                        }
    
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/my-account/view-account" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-account/view-account') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">visibility</span>
                                                                <p>View Account</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/my-account/update-account" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-account/update-account') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">edit</span>
                                                                <p>Update Account</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/my-account/change-password" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-account/change-password') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">lock_reset</span>
                                                                <p>Change Password</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="/welcome/trainee/my-account/audit-trails" className={`nav-link py-1 d-flex align-items-center ${location.pathname.includes('welcome/trainee/my-account/audit-trails') ? 'active' : ''}`}>
                                                                <span className="nav-icon material-icons-outlined">history</span>
                                                                <p>Audit Trails</p>
                                                            </Link>
                                                        </li>
                                                        <li className="nav-item">
                                                            <Link to="#" data-toggle="modal" data-target="#logout_user_2" onClick={() => {
                                                                setIsModalOpen('YES');
                                                                setModalData(null);
                                                                setModalOpenId(2);
                                                                setModalIndex(2);
                                                            }} className={`text-danger nav-link py-1 d-flex align-items-center`}>
                                                                <span className="nav-icon material-icons-outlined">logout</span>
                                                                <p>Logout</p>
                                                            </Link>
                                                        </li>
                                                    </ul>
                                                )}
                                            </li>
                                        </>
>>>>>>> 19bce8c6b71727e9c72f2e30521f3520721a5e59
                            }
                        </ul>
                    </nav>
                </div>
            </aside>

            <div className="content-wrapper text--fontPos13--xW8hS">
                <Outlet />
            </div>
        </div>
    );
}

export default Menu;
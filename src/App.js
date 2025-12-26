import { useState } from "react";
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import GuestRoute from "./route/GuestRoute";
import AccessDenied from "./pages/AccessDenied";
import PrivateRoute from "./route/PrivateRoute";
import Login from "./pages/guest/login/Login";
import ForgotPassword from "./pages/guest/forgot-password/ForgotPassword";
import ResetPassword from "./pages/guest/forgot-password/ResetPassword";
import Register from "./pages/guest/registration/Register";
import EmailVerify from "./pages/guest/email-verify/EmailVerify";

/** administrator components */
import Menu from "./pages/authenticated/administrator/Menu";
import ADashboard from "./pages/authenticated/administrator/dashboard/ADashboard";
import AEnrolled from "./pages/authenticated/administrator/enrollment/trainee/AEnrolled";
import AFinished from "./pages/authenticated/administrator/enrollment/trainee/AFinished";
import ABooks from "./pages/authenticated/administrator/library/book/ABooks";
import ANewBook from "./pages/authenticated/administrator/library/book/ANewBook";
import AGenre from "./pages/authenticated/administrator/library/book/components/AGenre";
import ASchool from "./pages/authenticated/administrator/enrollment/school/ASchool";
import ACourse from "./pages/authenticated/administrator/enrollment/school/ACourse";
import ALicenses from "./pages/authenticated/administrator/enrollment/license/ALicenses";
import ARanks from "./pages/authenticated/administrator/enrollment/ranks/ARanks";
import ADormitories from "./pages/authenticated/administrator/dormitory/room/ADormitories";
import ACreateRoom from "./pages/authenticated/administrator/dormitory/ACreateRoom";
import AViewDormitory from "./pages/authenticated/administrator/dormitory/room/AViewDormitory";
import AUsers from "./pages/authenticated/administrator/masterlist/users/AUsers";
import AViewUser from "./pages/authenticated/administrator/masterlist/users/AViewUser";
import AViewBook from "./pages/authenticated/administrator/library/book/view/AViewBook";
import AViewAccount from "./pages/authenticated/administrator/my-account/AViewAccount";
import AChangePassword from "./pages/authenticated/administrator/my-account/AChangePassword";
import AAuditTrails from "./pages/authenticated/administrator/my-account/AAuditTrails";
import AVouchers from "./pages/authenticated/administrator/enrollment/vouchers/AVouchers";
import ASponsors from "./pages/authenticated/administrator/enrollment/sponsor/ASponsors";
import AEmployers from "./pages/authenticated/administrator/masterlist/employers/AEmployers";
import APositions from "./pages/authenticated/administrator/masterlist/positions/APositions";
import ARoomRequest from "./pages/authenticated/administrator/dormitory/room-requests/ARoomRequest";
import AForVerification from "./pages/authenticated/administrator/enrollment/trainee/AForVerification";
import AOthers from "./pages/authenticated/administrator/enrollment/trainee/AOthers";
import AInvoicePending from "./pages/authenticated/administrator/invoices/AInvoicePending";
import AInvoiceFV from "./pages/authenticated/administrator/invoices/AInvoiceFV";
import AInvoiceVerified from "./pages/authenticated/administrator/invoices/AInvoiceVerified";
import AInvoiceOthers from "./pages/authenticated/administrator/invoices/AInvoiceOthers";
import ATF from "./pages/authenticated/administrator/enrollment/training/training-fee/ATF";
import AM from "./pages/authenticated/administrator/enrollment/training/modules/AM";
import ATrainingRequirements from "./pages/authenticated/administrator/enrollment/training/ATrainingRequirements";
import ACertificate from "./pages/authenticated/administrator/enrollment/training/ACertificate";
import ASchedule from "./pages/authenticated/administrator/enrollment/training/ASchedule";
import AVR from "./pages/authenticated/administrator/library/requests/view-request/AVR";
import ALR from "./pages/authenticated/administrator/library/requests/ALR";
import ACreateWalkInRequest from "./pages/authenticated/administrator/library/requests/ACreateWalkInRequest";
import LibraryOtherUserMyRequests from "./pages/authenticated/administrator/library/other-user/my-requests/LibraryOtherUserMyRequests";
import LibraryOtherUserRequestBook from "./pages/authenticated/administrator/library/other-user/request-book/LibraryOtherUserRequestBook";
import LibraryViewEbook from "./pages/authenticated/administrator/library/other-user/my-requests/view-request/LibraryViewEbook";
import LMVR from "./pages/authenticated/administrator/library/other-user/my-requests/view-request/LVMR";
import ACreateWalkInDormRequest from "./pages/authenticated/administrator/dormitory/room-requests/ACreateWalkInDormRequest";

/** trainee components */
import TDashboard from "./pages/authenticated/trainee/dashboard/TDashboard";
import TDormitories from "./pages/authenticated/trainee/dormitory/TDormitories";
import TViewDormitory from "./pages/authenticated/trainee/dormitory/TViewDormitory";
import TEnrollment from "./pages/authenticated/trainee/enrollment/TEnrollment";
import TForPayment from "./pages/authenticated/trainee/enrollment/TForPayment";
import TForVerification from "./pages/authenticated/trainee/enrollment/TForVerification";
import Invoice from "./pages/authenticated/trainee/invoice/Invoice";
import ViewPenalty from "./pages/authenticated/trainee/library/penalties/ViewPenalty";
import TLibraryCart from "./pages/authenticated/trainee/library/TLibraryCart";
import TLibraryExtension from "./pages/authenticated/trainee/library/TLibraryExtension";
import TLibraryPenalties from './pages/authenticated/trainee/library/TLibraryPenalties';
import TLibraryRequestBook from "./pages/authenticated/trainee/library/TLibraryRequestBook";
import TlibraryTab from './pages/authenticated/trainee/library/TLibraryTab';
import TViewPDF from "./pages/authenticated/trainee/library/TViewPDF";
import ViewTab from "./pages/authenticated/trainee/library/ViewBook/ViewTab";
import AuditTrails from "./pages/authenticated/trainee/my-account/AuditTrails";
import ChangePassword from "./pages/authenticated/trainee/my-account/ChangePassword";
import PreviewParent from "./pages/authenticated/trainee/my-account/PreviewParent";
import TDigitalID from "./pages/authenticated/trainee/my-account/TDigitalID";
import UpdateParent from "./pages/authenticated/trainee/my-account/UpdateParent";
import TMTCancelled from "./pages/authenticated/trainee/my-trainings/TMTCancelled";
import TMTDeclined from "./pages/authenticated/trainee/my-trainings/TMTDeclined";
import TMTEnrolled from "./pages/authenticated/trainee/my-trainings/TMTEnrolled";
import TMTExpired from "./pages/authenticated/trainee/my-trainings/TMTExpired";
import TMTFinished from "./pages/authenticated/trainee/my-trainings/TMTFinished";
<<<<<<< HEAD
import TMyDormitory from "./pages/authenticated/trainee/dormitory/TMyDormitory";
=======
import RRI from "./pages/authenticated/administrator/dormitory/room-requests/components/room-request-info/RRI";
import DInventory from "./pages/authenticated/administrator/dormitory/inventory/DInventory";
import DII from "./pages/authenticated/administrator/dormitory/inventory/DInventoryInfo/DII";
import OUMyDormRequest from "./pages/authenticated/administrator/dormitory/other-user/request-dormitory/OUMyDormRequest";
import OURequestDormitory from "./pages/authenticated/administrator/dormitory/other-user/request-dormitory/OURequestDormitory";
>>>>>>> 19bce8c6b71727e9c72f2e30521f3520721a5e59

const App = () => {
    const [isEnrolled, setIsEnrolled] = useState(true);
    const [isDarkMode, setIsDarkMode] = useState('light');

    return (
        <Router>
            <Routes>
                <Route element={<GuestRoute />}>
                    <Route path="/" element={<Login /> } />
                    <Route path="/email/verify" element={<EmailVerify /> } />
                    <Route path="/register" element={<Register /> } />
                    <Route path="/forgot-password" element={<ForgotPassword /> } />
                    <Route path="/reset-password" element={<ResetPassword /> } />
                </Route>

                <Route element={<PrivateRoute isDarkMode={isDarkMode} />}>  
                    <Route element={<Menu setTheme={(e) => setIsDarkMode(e)} callbackFunction={(e) => setIsEnrolled(e)} />}>
                        {/* ❗❗❗❗❗❗ ***** ADMINISTRATOR ROUTES ***** ❗❗❗❗❗❗ */}

                        {/* general routes */}
                        <Route path="/welcome/admin/dashboard" element={<ADashboard />} />
                        <Route path="/welcome/admin/account-settings/view-account" element={<AViewAccount />} />
                        <Route path="/welcome/admin/account-settings/change-password" element={<AChangePassword />} />
                        <Route path="/welcome/admin/account-settings/audit-trails" element={<AAuditTrails />} />
                        
                        {/* enrollment routes */}
                        <Route path="/welcome/admin/enrollment/trainee-application/for-verification" element={<AForVerification />} />
                        <Route path="/welcome/admin/enrollment/trainee-application/others" element={<AOthers />} />
                        <Route path="/welcome/admin/enrollment/trainee-application/enrolled" element={<AEnrolled />} />
                        <Route path="/welcome/admin/enrollment/trainee-application/finished" element={<AFinished />} />

                        <Route path="/welcome/admin/enrollment/training/modules" element={<AM />} />
                        <Route path="/welcome/admin/enrollment/training/training-fees" element={<ATF />} />
                        <Route path="/welcome/admin/enrollment/training/certificates" element={<ACertificate />} />
                        <Route path="/welcome/admin/enrollment/training/training-requirements" element={<ATrainingRequirements />} />
                        <Route path="/welcome/admin/enrollment/training/schedules" element={<ASchedule />} />

                        <Route path="/welcome/admin/enrollment/schools" element={<ASchool />} />
                        <Route path="/welcome/admin/enrollment/courses" element={<ACourse />} />
                        <Route path="/welcome/admin/enrollment/vouchers" element={<AVouchers />} />
                        <Route path="/welcome/admin/enrollment/sponsors" element={<ASponsors />} />
                        <Route path="/welcome/admin/enrollment/licenses" element={<ALicenses />} />
                        <Route path="/welcome/admin/enrollment/ranks" element={<ARanks />} />

                        {/* library routes */}
                        <Route path="/welcome/admin/library/books" element={<ABooks />} />
                        <Route path="/welcome/admin/library/requests/:type" element={<ALR />} />
                        <Route path="/welcome/admin/library/requests/:type/:trace_number" element={<AVR />} />
                        <Route path="/welcome/admin/library/create-walk-in-request" element={<ACreateWalkInRequest />} />
                        <Route path="/welcome/admin/library/books/list/:book_id" element={<AViewBook />} />
                        <Route path="/welcome/admin/library/book/new" element={<ANewBook />} />
                        <Route path="/welcome/admin/library/genre" element={<AGenre />} />
                        
                        <Route path="/welcome/admin/library/my-requests" element={<LibraryOtherUserMyRequests />} />
                        <Route path="/welcome/admin/library/my-requests/view/:trace_number" element={<LMVR />} />
                        <Route path="/welcome/admin/library/request-book" element={<LibraryOtherUserRequestBook />} />

                        {/* dormitory routes */}
                        <Route path="/welcome/admin/dormitory/dormitories" element={<ADormitories />} />
                        <Route path="/welcome/admin/dormitory/requests/:type" element={<ARoomRequest />} />
                        <Route path="/welcome/admin/dormitory/requests/:type/view/:trace_number" element={<RRI />} />
                        <Route path="/welcome/admin/dormitory/create-walk-in-request" element={<ACreateWalkInDormRequest />} />
                        <Route path="/welcome/admin/dormitory/dormitories/view/:room_id" element={<AViewDormitory />} />
                        <Route path="/welcome/admin/dormitory/new" element={<ACreateRoom />} />
                        <Route path="/welcome/admin/dormitory/inventory" element={<DInventory />} />
                        <Route path="/welcome/admin/dormitory/inventory/view/:control_number" element={<DII />} />

                        <Route path="/welcome/admin/dormitory/my-requests" element={<OUMyDormRequest />} />
                        {/* <Route path="/welcome/admin/dormitory/my-requests/view/:trace_number" element={<LMVR />} /> */}
                        <Route path="/welcome/admin/dormitory/request-dormitory" element={<OURequestDormitory />} />
                        
                        {/* masterlist routes */}
                        <Route path="/welcome/admin/masterlist/employers" element={<AEmployers />} />
                        <Route path="/welcome/admin/masterlist/positions" element={<APositions />} />
                        <Route path="/welcome/admin/masterlist/users" element={<AUsers />} />
                        <Route path="/welcome/admin/masterlist/users/:user_id" element={<AViewUser />} />
                        
                        {/* cashier */}
                        <Route path="/welcome/admin/cashier/pending" element={<AInvoicePending />} />
                        <Route path="/welcome/admin/cashier/for-verification" element={<AInvoiceFV />} />
                        <Route path="/welcome/admin/cashier/verified" element={<AInvoiceVerified />} />
                        <Route path="/welcome/admin/cashier/others" element={<AInvoiceOthers />} />
                        
                        {/* ❗❗❗❗❗❗ ***** TRAINEE MENU ***** ❗❗❗❗❗❗ */}
                        <Route path="/welcome/trainee/dashboard" element={<TDashboard />} />
                        <Route path="/welcome/trainee/enrollment/enroll_new_training" element={<TEnrollment />} />
                        <Route path="/welcome/trainee/enrollment/for_verification" element={<TForVerification />} />
                        <Route path="/welcome/trainee/enrollment/for_payment" element={<TForPayment />} />
                        <Route path="/welcome/trainee/my-trainings/enrolled" element={<TMTEnrolled />} />
                        <Route path="/welcome/trainee/my-trainings/cancelled" element={<TMTCancelled />} />
                        <Route path="/welcome/trainee/my-trainings/expired" element={<TMTExpired />} />
                        <Route path="/welcome/trainee/my-trainings/declined" element={<TMTDeclined />} />
                        <Route path="/welcome/trainee/my-trainings/finished" element={<TMTFinished />} />
                        <Route path="/welcome/trainee/library/requests" element={<TlibraryTab />} />
                        <Route path="/welcome/trainee/library/request-book" element={<TLibraryRequestBook />} />
                        <Route path="/welcome/trainee/library/request-book/cart" element={<TLibraryCart />} />
                        <Route path="/welcome/trainee/library/penalty" element={<TLibraryPenalties />} />
                        <Route path="/welcome/trainee/library/view-penalty/:id" element={<ViewPenalty />} />
                        <Route path="/welcome/trainee/library/view-PDF/:id" element={<TViewPDF />} />
                        <Route path="/welcome/trainee/library/extention/:id" element={<TLibraryExtension />} />
                        <Route path="/welcome/trainee/library/requests/view/:id" element={<ViewTab />} />
                        <Route path="/welcome/trainee/invoice" element={<Invoice />} />
                        <Route path="/welcome/trainee/dormitory" element={<TDormitories />} />
                        <Route path="/welcome/trainee/my-dormitory" element={<TMyDormitory />} />
                        <Route path="/welcome/trainee/dormitory/view/:dormitory_id" element={<TViewDormitory />} />
                        <Route path="/welcome/trainee/my-account/digital-id" element={<TDigitalID />} />
                        <Route path="/welcome/trainee/my-account/view-account" element={<PreviewParent />} />
                        <Route path="/welcome/trainee/my-account/update-account" element={<UpdateParent />} />
                        <Route path="/welcome/trainee/my-account/change-password" element={<ChangePassword />} />
                        <Route path="/welcome/trainee/my-account/audit-trails" element={<AuditTrails />} />
                    </Route>

                    <Route path="/welcome/admin/library/my-requests/view/:trace_number/view-ebook/:bookId" element={<LibraryViewEbook />} />
                </Route>

                <Route path="*" element={<AccessDenied />} />
            </Routes>
        </Router>
    );
}

export default App;
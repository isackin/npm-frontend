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
import ASchool from "./pages/authenticated/administrator/masterlist/school/ASchool";
import ACourse from "./pages/authenticated/administrator/masterlist/school/ACourse";
import ALicenses from "./pages/authenticated/administrator/masterlist/license/ALicenses";
import ARanks from "./pages/authenticated/administrator/masterlist/ranks/ARanks";
import ADormitories from "./pages/authenticated/administrator/dormitory/room/ADormitories";
import ACreateRoom from "./pages/authenticated/administrator/dormitory/ACreateRoom";
import AViewDormitory from "./pages/authenticated/administrator/dormitory/room/AViewDormitory";
import AUsers from "./pages/authenticated/administrator/masterlist/users/AUsers";
import AViewUser from "./pages/authenticated/administrator/masterlist/users/AViewUser";
import AViewBook from "./pages/authenticated/administrator/library/book/view/AViewBook";
import AViewAccount from "./pages/authenticated/administrator/my-account/AViewAccount";
import AChangePassword from "./pages/authenticated/administrator/my-account/AChangePassword";
import AAuditTrails from "./pages/authenticated/administrator/my-account/AAuditTrails";
import AVouchers from "./pages/authenticated/administrator/masterlist/vouchers/AVouchers";
import ASponsors from "./pages/authenticated/administrator/masterlist/sponsor/ASponsors";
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
import AViewPDF from "./pages/authenticated/administrator/library/book/components/AViewPDF";
import LibraryOtherUserMyRequests from "./pages/authenticated/administrator/library/other-user/my-requests/LibraryOtherUserMyRequests";
import LibraryOtherUserRequestBook from "./pages/authenticated/administrator/library/other-user/request-book/LibraryOtherUserRequestBook";
import LibraryViewEbook from "./pages/authenticated/administrator/library/other-user/my-requests/view-request/LibraryViewEbook";
import LMVR from "./pages/authenticated/administrator/library/other-user/my-requests/view-request/LVMR";
import ACreateWalkInDormRequest from "./pages/authenticated/administrator/dormitory/room-requests/ACreateWalkInDormRequest";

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
                        {/* ====== *** ADMINISTRATOR ROUTES *** ====== */}
                        {/* general routes */}
                        <Route path="/welcome/admin/dashboard" element={<ADashboard />} />
                        <Route path="/welcome/admin/my-account/view-account" element={<AViewAccount />} />
                        <Route path="/welcome/admin/my-account/change-password" element={<AChangePassword />} />
                        <Route path="/welcome/admin/my-account/audit-trails" element={<AAuditTrails />} />
                        {/* enrollment routes */}
                        <Route path="/welcome/admin/trainee-application/for-verification" element={<AForVerification />} />
                        <Route path="/welcome/admin/trainee-application/others" element={<AOthers />} />
                        <Route path="/welcome/admin/trainee-application/enrolled" element={<AEnrolled />} />
                        <Route path="/welcome/admin/trainee-application/finished" element={<AFinished />} />

                        <Route path="/welcome/admin/training/modules" element={<AM />} />
                        <Route path="/welcome/admin/training/training-fees" element={<ATF />} />
                        <Route path="/welcome/admin/training/certificates" element={<ACertificate />} />
                        <Route path="/welcome/admin/training/training-requirements" element={<ATrainingRequirements />} />
                        <Route path="/welcome/admin/training/schedules" element={<ASchedule />} />

                        {/* library routes */}
                        <Route path="/welcome/admin/library/books" element={<ABooks />} />
                        <Route path="/welcome/admin/library/requests" element={<ALR />} />
                        <Route path="/welcome/admin/library/requests/:trace_number" element={<AVR />} />
                        <Route path="/welcome/admin/library/create-walk-in-request" element={<ACreateWalkInRequest />} />
                        <Route path="/welcome/admin/library/books/list/:book_id" element={<AViewBook />} />
                        <Route path="/welcome/admin/library/book/new" element={<ANewBook />} />
                        <Route path="/welcome/admin/library/components/genre" element={<AGenre />} />
                        
                        <Route path="/welcome/admin/library/my-requests" element={<LibraryOtherUserMyRequests />} />
                        <Route path="/welcome/admin/library/my-requests/view/:trace_number" element={<LMVR />} />
                        <Route path="/welcome/admin/library/request-book" element={<LibraryOtherUserRequestBook />} />

                        {/* dormitory routes */}
                        <Route path="/welcome/admin/dormitory/dormitories" element={<ADormitories />} />
                        <Route path="/welcome/admin/dormitory/room-requests" element={<ARoomRequest />} />
                        <Route path="/welcome/admin/dormitory/create-walk-in-request" element={<ACreateWalkInDormRequest />} />
                        <Route path="/welcome/admin/dormitory/dormitories/view/:room_id" element={<AViewDormitory />} />
                        <Route path="/welcome/admin/dormitory/new" element={<ACreateRoom />} />
                        {/* masterlist routes */}
                        <Route path="/welcome/admin/masterlist/schools" element={<ASchool />} />
                        <Route path="/welcome/admin/masterlist/courses" element={<ACourse />} />
                        <Route path="/welcome/admin/masterlist/vouchers" element={<AVouchers />} />
                        <Route path="/welcome/admin/masterlist/sponsors" element={<ASponsors />} />
                        <Route path="/welcome/admin/masterlist/employers" element={<AEmployers />} />
                        <Route path="/welcome/admin/masterlist/positions" element={<APositions />} />
                        <Route path="/welcome/admin/masterlist/users" element={<AUsers />} />
                        <Route path="/welcome/admin/masterlist/users/:user_id" element={<AViewUser />} />
                        <Route path="/welcome/admin/masterlist/licenses" element={<ALicenses />} />
                        <Route path="/welcome/admin/masterlist/ranks" element={<ARanks />} />
                        {/* invoice */}
                        <Route path="/welcome/admin/invoices/pending" element={<AInvoicePending />} />
                        <Route path="/welcome/admin/invoices/for-verification" element={<AInvoiceFV />} />
                        <Route path="/welcome/admin/invoices/verified" element={<AInvoiceVerified />} />
                        <Route path="/welcome/admin/invoices/others" element={<AInvoiceOthers />} />
                    </Route>

                    <Route path="/welcome/admin/library/my-requests/view/:trace_number/view-ebook/:bookId" element={<LibraryViewEbook />} />
                </Route>

                <Route path="*" element={<AccessDenied />} />
            </Routes>
        </Router>
    );
}

export default App;
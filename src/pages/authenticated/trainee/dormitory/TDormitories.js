// hello this is a test github

import { Button } from "@mui/material";
import { useEffect, useState } from "react";
import PageName from "../../components/PageName";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
import TabTemplate from "../../components/TabTemplate";
import TModalRequestNewDorm from "./components/TModalRequestNewDorm";
import TDormitoryRequests from "./TDormitoryRequests";

import useEchoBroadcast from './../../../../hooks/useEchoBroadCast';
import useGetBookReservationCount from './../../../../hooks/useGetBookReservationCount';
const TDashboard = () => {
    const [tabId, setTabId] = useState(0);
    const [isTabDisabled, setIsTabDisabled] = useState(true);


    const { echoInstance } = useEchoBroadcast();
    const { reservationCount, refreshCount } = useGetBookReservationCount(true, 'dormitories/count_book_reservation');
    useEffect(() => {
        if (echoInstance) {
            const channelName = "initialize-library-updates";
            echoInstance.private(channelName).listen('BELibrary', (_) => refreshCount());
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance]);
    return (
        <>
            <PageName
                pageName={[
                    {
                        name: "Dormitory",
                        last: true,
                    },
                ]}
            />

            <TModalRequestNewDorm
                callbackFunction={() => { }}
            />

            <section className="content ">
                <div className="container-fluid ">
                    <div className="row fade-up ">
                        <div className="col-xl-12 ">
                            {reservationCount.length <= 0
                                ? <SkeletonLoader onViewMode={"update"} />
                                : <>
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <Button
                                            data-toggle="modal"
                                            data-target={"#request_new_dorm"}
                                            onClick={() => { }}
                                            variant="contained"
                                            size="small"
                                        >
                                            Apply for dormitory
                                        </Button>
                                    </div>

                                    <TabTemplate
                                        tabId={tabId}
                                        // disabled={isTabDisabled}
                                        tabs={[
                                            {
                                                icon: "push_pin",
                                                label: `All Requests (${reservationCount?.total ?? 0})`,
                                                index: 0
                                            },
                                            // {
                                            //     icon: "check_circle",
                                            //     label: `active (${reservationCount?.active ?? 0})`,
                                            //     index: 1
                                            // },
                                            {
                                                icon: "check_circle",
                                                label: `Settled (${reservationCount?.settled})`,
                                                index: 2
                                            },
                                            // {
                                            //     icon: "payments",
                                            //     label: `For Payment (${forPaymentCount})`,
                                            //     index: 3
                                            // },
                                            // {
                                            //     icon: "cancel",
                                            //     label: `Cancelled (${cancelledCount})`,
                                            //     index: 4
                                            // },
                                            // {
                                            //     icon: "pending_actions",
                                            //     label: `Pending (${pendingCount})`,
                                            //     index: 5
                                            // },
                                        ]}
                                        callbackFunction={(e) => setTabId(e)}
                                    />

                                    <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white p-0 m-0 pt-3">
                                        <div className="card-body p-0 m-0">
                                            <div role="tabpanel" hidden={tabId !== 0} id={`dormitory-tabpanel-0`} aria-labelledby={`dormitory-tab-0`}>
                                                {tabId === 0 && <TDormitoryRequests callbackFunction={(e) => setIsTabDisabled(e)} />}
                                            </div>
                                            {/*  */}
                                            {/* <div role="tabpanel" hidden={tabId !== 1} id={`dormitory-tabpanel-1`} aria-labelledby={`dormitory-tab-1`}>
                                                {tabId === 1 && <TDormitoryRequests callbackFunction={(e) => setIsTabDisabled(e)} type="ACTIVE" />}
                                            </div>*/}
                                            <div role="tabpanel" hidden={tabId !== 2} id={`dormitory-tabpanel-2`} aria-labelledby={`dormitory-tab-2`}>
                                                {tabId === 2 && <TDormitoryRequests callbackFunction={(e) => setIsTabDisabled(e)} 
                                                type={['EXTENDING', 'TERMINATED', 'CANCELLED', 'REJECTED']} />}
                                            </div>
                                            {/* <div role="tabpanel" hidden={tabId !== 3} id={`dormitory-tabpanel-3`} aria-labelledby={`dormitory-tab-3`}>
                                                {tabId === 3 && <TDormitoryRequests callbackFunction={(e) => setIsTabDisabled(e)} type="FOR PAYMENT" />}
                                            </div>
                                            <div role="tabpanel" hidden={tabId !== 4} id={`dormitory-tabpanel-4`} aria-labelledby={`dormitory-tab-4`}>
                                                {tabId === 4 && <TDormitoryRequests callbackFunction={(e) => setIsTabDisabled(e)} type="CANCELLED" />}
                                            </div>
                                            <div role="tabpanel" hidden={tabId !== 5} id={`dormitory-tabpanel-5`} aria-labelledby={`dormitory-tab-5`}>
                                                {tabId === 5 && <TDormitoryRequests callbackFunction={(e) => setIsTabDisabled(e)} type="PENDING" />}
                                            </div>  */}
                                        </div>
                                    </div>
                                </>
                            }
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default TDashboard;

// // // import { Button } from "@mui/material";
// // // import axios from "axios";
// // // import { useEffect, useState } from "react";
// // // import { useNavigate } from "react-router-dom";
// // // import useDateFormat from "../../../../hooks/useDateFormat";
// // // import useEchoBroadcast from "../../../../hooks/useEchoBroadCast";
// // // import useGetToken from "../../../../hooks/useGetToken";
// // // import useSystemURLCon from "../../../../hooks/useSystemURLCon";
// // // import PageName from "../../components/PageName";
// // // import TModalRequestNewDorm from "./components/TModalRequestNewDorm";

// // // const TDashboard = () => {
// // //     const navigate = useNavigate();
// // //     const { url } = useSystemURLCon();
// // //     const { getToken, removeToken } = useGetToken();
// // //     const [dormitories, setDormitories] = useState([]);
// // //     const [loading, setLoading] = useState(true);
// // //     const [isModalOpen, setIsModalOpen] = useState(false);
// // //     const { formatDateToReadable } = useDateFormat();
// // //     const { echoInstance } = useEchoBroadcast();

// // //     const GetDormitories = async (isInitialLoad) => {
// // //         try {
// // //             setLoading(isInitialLoad);

// // //             const token = getToken('csrf-token');
// // //             const response = await axios.get(`${url}/dormitories/applied_dormitories`, {
// // //                 headers: {
// // //                     Authorization: `Bearer ${token}`,
// // //                 }
// // //             });

// // //             if (response.status === 200) {
// // //                 setDormitories(response.data.dormitories);
// // //             }
// // //         } catch (error) {
// // //             if (error.response.status === 500) {
// // //                 removeToken('csrf-token');
// // //                 navigate('/access-denied');
// // //             }
// // //         } finally {
// // //             setLoading(false);
// // //         }
// // //     }

// // //     useEffect(() => {
// // //         GetDormitories(true);
// // //         return () => { };
// // //     }, []);

// // //     // useEffect(() => {
// // //     //     if(!isModalOpen) {
// // //     //         const channelName = "initialize-dormitory-updates";
// // //     //         echoInstance.private(channelName).listen('BEDormitory', (_) => GetDormitories(false));
// // //     //         return () => echoInstance.leave(channelName);
// // //     //     }
// // //     // }, [isModalOpen]);



// // //     return (
// // //         <>
// // //             <PageName pageName={[
// // //                 {
// // //                     'name': 'Dormitory',
// // //                     'last': true
// // //                 }
// // //             ]} />

// // //             {
// // //                 // (!loading && !dormitories[0]?.hasActiveRecord) &&
// // //                 <TModalRequestNewDorm
// // //                     callbackFunction={(e) => {
// // //                         GetDormitories(false);
// // //                         setIsModalOpen(e);
// // //                     }}
// // //                 />

// // //             }

// // //             <section className="content">
// // //                 <div className="container-fluid">
// // //                     <Button
// // //                         data-toggle="modal"
// // //                         data-target={'#request_new_dorm'}
// // //                         onClick={() => { setIsModalOpen(true) }}
// // //                         variant="contained" size="small">
// // //                         Apply for dormitory
// // //                     </Button>
// // //                     <>
// // //                         {/* <div className="row g-5">

// // //                         {/* {filteredBooks.slice((page * rowsPerPage), ((page * rowsPerPage) + rowsPerPage)).map((request, index) => {
// // //                         return (
// // //                         <div
// // //                             // key={request.request_id || '--'}
// // //                             className='col-xl-6 pb-2  p-1'
// // //                         >
// // //                             <div className="border"
// // //                                 style={{
// // //                                     borderRadius: '4px',
// // //                                     overflow: 'hidden',
// // //                                     transition: 'transform 0.2s ease, box-shadow 0.2s ease'
// // //                                 }}
// // //                                 onMouseEnter={(e) => {
// // //                                     e.currentTarget.style.transform = 'translateY(-4px)';
// // //                                     e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)';
// // //                                 }}
// // //                                 onMouseLeave={(e) => {
// // //                                     e.currentTarget.style.transform = 'translateY(0)';
// // //                                     e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
// // //                                 }}
// // //                             >
// // //                                 <div
// // //                                     className=" h-100 mb-0 border-0"
// // //                                     style={{
// // //                                         borderRadius: '2px',
// // //                                         transition: 'all 0.3s',
// // //                                         position: 'relative',
// // //                                         overflow: 'hidden'
// // //                                     }}
// // //                                 >
// // //                                     <Link target=''
// // //                                     // to={`/welcome/trainee/library/requests/view/${request.request_trace_number}`}
// // //                                     >
// // //                                         <div
// // //                                             className="card-body pt-4"
// // //                                             style={{ cursor: 'pointer' }}
// // //                                         >
// // //                                             <div className="d-flex align-items-center">
// // //                                                 <div className="p-2"></div>
// // //                                                 <div className="flex-grow-1" style={{ minWidth: 0 }}>
// // //                                                     <div className="h6 mb-1 fw-semibold text-truncate">
// // //                                                         <div className='d-flex align-items-center pt-3'>
// // //                                                             <span className="material-icons-outlined mr-2" style={{ fontSize: '20px' }}>
// // //                                                                 receipt_long
// // //                                                             </span>
// // //                                                             <span className='text-bold'>
// // //                                                                 <span className='mr-2'>
// // //                                                                     {/* {request?.request_trace_number || '--'} --
// // //                                                                 </span>
// // //                                                                 <span className='material-icons-outlined text-primary' style={{ fontSize: '14px' }}>
// // //                                                                     {/* {request?.request_type === "ONLINE" ? 'wifi' : 'directions_walk'}
// // //                                                                 </span>
// // //                                                             </span>
// // //                                                         </div>
// // //                                                     </div>
// // //                                                     <div className="text-muted small text-truncate">
// // //                                                         {/* {request?.request_purpose || 'No description'}
// // //                                                     </div>
// // //                                                     <small className="text-muted small d-block mt-1">
// // //                                                         {/* <span className='pr-2'>{formatDateToReadable(request?.request_from_date) || '--No Data--'} - {formatDateToReadable(request?.request_to_date) || '--No Data--'}</span> */}
// // //                         {/* {dayjs().diff(request.request_to_date, "day") > 0 ? (
// // //                                                             <span className="badge bg-danger ml-2" style={{ fontSize: '10px' }}>
// // //                                                                 EXPIRED
// // //                                                             </span>
// // //                                                         ) : (
// // //                                                             <span className={`badge pb-1 ${request.request_status === "COMPLETED" ? "bg-success" :
// // //                                                                 request.request_status === "ACTIVE" ? "bg-primary" :
// // //                                                                     request.request_status === "PENDING" ? "bg-warning" :
// // //                                                                         "bg-secondary"
// // //                                                                 }`} style={{ fontSize: '10px' }}>
// // //                                                                 {request.request_status || '--'}
// // //                                                             </span>
// // //                                                         )}
// // //                                                     </small>
// // //                                                 </div>
// // //                                             </div>
// // //                                         </div>
// // //                                     </Link>
// // //                                 </div>
// // //                             </div>
// // //                         </div>
// // //                         {/* );
// // //                 })}
// // //                     </div> */}
// // //                     </>
// // //                 </div>
// // //             </section>
// // //         </>
// // //     )
// // // }

// // // export default TDashboard;
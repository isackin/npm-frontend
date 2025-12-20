import { Timeline, TimelineConnector, TimelineContent, TimelineDot, TimelineItem, TimelineSeparator } from '@mui/lab';
import { timelineItemClasses } from '@mui/lab/TimelineItem';
import { Alert, Chip } from "@mui/material";
import axios from 'axios';
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useDateFormat from "../../../../hooks/useDateFormat";
import useEchoBroadcast from "../../../../hooks/useEchoBroadCast";
import useGetToken from "../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import NoDataFound from "../../components/NoDataFound";
import PageName from "../../components/PageName";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
import TModalBeddings from './components/TModalBeddings';
import TModalCleaning from './components/TModalCleaning';
import TModalExtention from './components/TModalExtention';
import TModalPay from "./components/TModalPay";
import TShowBillingStatement from "./components/TShowBillingStatement";
import TShowMoreHistory from "./components/TShowMoreHistory";

const TViewDormitory = () => {
    const { dormitory_id } = useParams();
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const [dormitory, setDormitory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { formatDateToReadable } = useDateFormat();
    const [showMore, setShowMore] = useState(false);
    const [showMobileNotification, setShowMobileNotification] = useState(false);
    const [requestedExtension, setRequestedExtension] = useState(false);
    const [requestedBeddings, setRequestedBeddings] = useState(false);
    const [requestedCleaning, setRequestedCleaning] = useState(false);
    const { echoInstance } = useEchoBroadcast();

    const GetDormitoryInfo = async (isInitialLoad) => {
        try {
            setLoading(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/dormitories/applied_dormitories/view/${dormitory_id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            
            if(response.status === 200) {
                setDormitory(response.data.dormitory_info[0]);
            } 

        } catch (error) {
            return console.log(error);
            if (error.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        GetDormitoryInfo(true);
        return () => { };
    }, []);

    // useEffect(() => {
    //     if(!isModalOpen) {
    //         const channelName = "initialize-dormitory-updates"; 
    //         echoInstance.private(channelName).listen('BEDormitory', (_) => GetDormitoryInfo(false));
    //         return () => echoInstance.leave(channelName);
    //     }
    // }, [isModalOpen]);

    const hasOutstandingBalance = Array.isArray(dormitory.tenant_invoices) &&
        dormitory.tenant_invoices.some((inv) => (inv.invoice_balance ?? 0) > 0);

    return (
        <>
            <PageName pageName={[
                {
                    'name': 'Dormitory',
                    'last': false,
                    'url': '/welcome/trainee/dormitory'
                },
                {
                    'name': 'View Details',
                    'last': false
                },
                {
                    'name': `ID#: ${dormitory_id}`,
                    'last': true,
                    'url': `/welcome/trainee/dormitory/view/${dormitory_id}`
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        {
                            loading
                                ? <div className="col-xl-12">
                                    <div className="card border shadow-sm rounded-0">
                                        <div className="card-body">
                                            <SkeletonLoader onViewMode="update" />
                                        </div>
                                    </div>
                                </div> : <>
                                    <div className="col-xl-12">
                                        <div className="card border-0 elevation-0 my-0">
                                            <div className="card-body pb-2">
                                                <div className="row">
                                                    <div className="col-6 col-md-4 col-xl-2 text-bold d-flex align-items-center justify-content-between">
                                                        For
                                                        <span>:</span>
                                                    </div>
                                                    <div className="col-6 col-md-8 col-xl-10">{dormitory.room_for_type}</div>
                                                </div>

                                                <div className="row">
                                                    <div className="col-6 col-md-4 col-xl-2 text-bold d-flex align-items-center justify-content-between">
                                                        Type
                                                        <span>:</span>
                                                    </div>
                                                    <div className="col-6 col-md-8 col-xl-10">{dormitory.room_type}</div>
                                                </div>

                                                {dormitory.room_for_type === "COUPLE" &&
                                                    <div className="row">
                                                        <div className="col-6 col-md-4 col-xl-2 text-bold d-flex align-items-center justify-content-between">
                                                            Uploaded Marriage Contract
                                                            <span>:</span>
                                                        </div>
                                                        <div className="col-6 col-md-8 col-xl-10">{
                                                            dormitory.filename
                                                                ? <a href={`${urlWithoutToken}/marriage-files/${dormitory.filename}`} target="_blank">
                                                                    <i className="fas fa-file-pdf text-danger mr-1"></i> View
                                                                </a> : '-- None --'
                                                        }</div>
                                                    </div>
                                                }

                                                <div className="row">
                                                    <div className="col-6 col-md-4 col-xl-2 text-bold d-flex align-items-center justify-content-between">
                                                        Date Range
                                                        <span>:</span>
                                                    </div>

                                                    <div className="col-6 col-md-8 col-xl-10">
                                                        {`${formatDateToReadable(dormitory.tenant_from_date)} - ${formatDateToReadable(dormitory.tenant_to_date)} (${dayjs(dormitory.tenant_to_date).diff(dayjs(dormitory.tenant_from_date), 'day')} days)`}
                                                    </div>
                                                </div>

                                                <div className="row">
                                                    <div className="col-6 col-md-4 col-xl-2 text-bold d-flex align-items-center justify-content-between">
                                                        Status
                                                        <span>:</span>
                                                    </div>
                                                    <div className={`col-6 col-md-8 col-xl-10 text-bold text-${['PENDING', 'DECLINED'].includes(dormitory.tenant_status) ? 'danger' : ['FOR-VERIFICATION'].includes(dormitory.tenant_status) ? 'warning' : ['PAID'].includes(dormitory.tenant_status) ? 'success' : 'primary'
                                                        }`}>{dormitory.tenant_status}</div>
                                                </div>

                                                <div className="row mb-3">
                                                    <div className="col-6 col-md-4 col-xl-2 text-bold d-flex align-items-center justify-content-between">
                                                        Room Assigned
                                                        <span>:</span>
                                                    </div>

                                                    <div className="col-6 col-md-8 col-xl-10">
                                                        {dormitory.dormitory_room_id ? dormitory.dormitory_room.room_name : 'Unassigned'}
                                                    </div>

                                                    <div className="col-12 col-md-2 col-xl-2"></div>
                                                    <div className="col-12 col-md-10 col-xl-10">
                                                        {
                                                            String(dormitory.dormitory_room?.room_description).length > 200
                                                                ? <>
                                                                    {String(dormitory.dormitory_room?.room_description).substring(0, !showMore ? dormitory.dormitory_room?.room_description.length : 197)}
                                                                    <Link to="" onClick={() => setShowMore(!showMore)} className="ml-2">
                                                                        {showMore ? '... Read more' : 'Read less'}
                                                                    </Link>
                                                                </> : dormitory.dormitory_room?.room_description
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-12 col-xl-8 order-2 order-xl-1">
                                        <div className="row">
                                            <div className="col-xl-12">

                                                {showMobileNotification && (
                                                    <div className="d-block d-md-none mb-2">
                                                        <div className="card border shadow-sm rounded-0">
                                                            <div className="card-header text-bold py-2">
                                                                <div className="d-flex justify-content-between align-items-center">
                                                                    <div>
                                                                        <i className="fas fa-history text-muted mr-1"></i> History
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="card-body pb-0">
                                                                <Timeline sx={{
                                                                    [`& .${timelineItemClasses.root}:before`]: {
                                                                        flex: 0,
                                                                        padding: 0,
                                                                        fontSize: '12px'
                                                                    }
                                                                }}>
                                                                    {dormitory.dormitory_histories?.map((history, index) => (
                                                                        <TimelineItem key={index} sx={{ minHeight: 'auto' }}>
                                                                            <TimelineSeparator>
                                                                                <TimelineDot color={index === 0 ? 'primary' : 'grey'} sx={{ margin: 0, marginTop: '4px', padding: 0.5 }} />
                                                                                <TimelineConnector sx={{ margin: 0, backgroundColor: index === 0 ? 'darkblue' : 'rgba(0, 0, 0, 0.3)' }} />
                                                                            </TimelineSeparator>

                                                                            <TimelineContent sx={{ margin: 0, paddingTop: 0 }}>
                                                                                <div className={`text-${index === 0 ? 'bold' : 'normal text-muted'}`} style={{ fontSize: '13px' }}>
                                                                                    {formatDateToReadable(history.created_at, true)}
                                                                                </div>
                                                                                <div className={index !== 0 && 'text-muted'} style={{ fontSize: '13px' }}>{history.history_reason}</div>
                                                                            </TimelineContent>
                                                                        </TimelineItem>
                                                                    ))}
                                                                </Timeline>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="card border shadow-sm rounded-0">
                                                    <div className="card-header text-bold py-2">
                                                        <div className="d-flex align-items-center justify-content-between">
                                                            <div><i className="fas fa-wallet text-muted mr-1"></i> Billings</div>

                                                            {(dormitory.tenant_invoices && (["PAID", "PENDING"].includes(dormitory.tenant_invoices[0]?.invoice_status) &&
                                                                (dormitory.tenant_invoices[0]?.invoice_balance > 0 || dormitory.tenant_invoices[0]?.invoice_days === null))) &&
                                                                <>
                                                                    <TModalPay
                                                                        id={0}
                                                                        from="PAGE"
                                                                        data={dormitory.tenant_invoices[0]}
                                                                        dataRef={dormitory}
                                                                        isModalOpen={isModalOpen}
                                                                        callbackFunction={(e) => {
                                                                            GetDormitoryInfo(false);
                                                                            setIsModalOpen(e);
                                                                        }}
                                                                    />

                                                                    <button className="btn btn-warning elevation-1 btn-sm" data-toggle="modal" data-target="#pay_modal_0" onClick={() => setIsModalOpen(true)}>
                                                                        Pay Balance
                                                                    </button>
                                                                </>
                                                            }
                                                        </div>
                                                    </div>
                                                    <div className="card-body">
                                                        {
                                                            loading
                                                                ? <SkeletonLoader onViewMode="update" />
                                                                : dormitory.tenant_invoices && dormitory.tenant_invoices.length > 0
                                                                    ? <div className="row g-3">
                                                                        {dormitory.tenant_invoices.map((invoice) => {
                                                                            const statusColor =
                                                                                ['PENDING', 'DECLINED'].includes(invoice.invoice_status)
                                                                                    ? 'error'
                                                                                    : ['FOR-VERIFICATION'].includes(invoice.invoice_status)
                                                                                        ? 'warning'
                                                                                        : ['PAID'].includes(invoice.invoice_status)
                                                                                            ? 'success'
                                                                                            : 'primary';

                                                                            return (
                                                                                <div
                                                                                    key={invoice.id}
                                                                                    className="col-xl-6 col-lg-6 col-md-12 col-sm-12 pb-2 p-1"
                                                                                >
                                                                                    <div
                                                                                        className="border rounded bg-white h-100"
                                                                                        style={{ cursor: "pointer" }}
                                                                                        data-toggle="modal"
                                                                                        data-target={`#por_${invoice.id}`}
                                                                                        onClick={() => setIsModalOpen(true)}
                                                                                    >
                                                                                        <div className="card-body pt-3 pb-3">
                                                                                            <div className="d-flex align-items-start justify-content-between">
                                                                                                <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                                                                                    <div className="h6 mb-1 fw-semibold text-truncate">
                                                                                                        {invoice.trace_number || '--'}
                                                                                                    </div>
                                                                                                    <div className="text-muted small text-truncate">
                                                                                                        Ref: {invoice.invoice_reference || '--'}
                                                                                                    </div>
                                                                                                    <small className="text-muted small d-block mt-1">
                                                                                                        <span className="pr-2">
                                                                                                            Days: {invoice.invoice_days || 0}
                                                                                                        </span>
                                                                                                        <span className="pr-2">
                                                                                                            Amount: ₱{invoice.invoice_amount ?? 0}
                                                                                                        </span>
                                                                                                        <span className="pr-2">
                                                                                                            Balance: ₱{invoice.invoice_balance ?? 0}
                                                                                                        </span>
                                                                                                    </small>
                                                                                                    <div className="mt-1">
                                                                                                        <Chip
                                                                                                            size="small"
                                                                                                            className="px-2 elevation-1"
                                                                                                            label={invoice.invoice_status}
                                                                                                            color={statusColor}
                                                                                                        />
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>

                                                                                    <TShowBillingStatement
                                                                                        id={invoice.id}
                                                                                        data={invoice}
                                                                                        callbackFunction={(e) => {
                                                                                            GetDormitoryInfo(false);
                                                                                            setIsModalOpen(e);
                                                                                        }}
                                                                                    />
                                                                                </div>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                    : <NoDataFound message="No dormitory invoices yet." />
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-12 col-xl-4 order-1 order-xl-2">
                                        <div className="row">
                                            <div className="col-xl-12">
                                                <div className="card border shadow-sm rounded-0" style={{ marginBottom: '13px' }}>
                                                    <div className="card-body pt-3 ">
                                                        {
                                                            dormitory.tenant_status !== "EXTENDING" && dormitory.transfer_request === null && !hasOutstandingBalance ?
                                                            <>
                                                                <div className="mb-2 text-bold">
                                                                    Request for:
                                                                </div>
                                                                <div className="d-flex flex-wrap">
                                                                    {requestedExtension ? (
                                                                        <button
                                                                            className="btn btn-outline-danger btn-sm elevation-1 mr-2 mb-2"
                                                                            type="button"
                                                                            onClick={() => setRequestedExtension(false)}
                                                                        >
                                                                            Cancel extension
                                                                        </button>
                                                                    ) : (
                                                                        <button
                                                                            className="btn btn-primary btn-sm elevation-1 mr-2 mb-2"
                                                                            data-toggle="modal"
                                                                            data-target="#request_extension_modal"
                                                                            type="button"
                                                                        >
                                                                            Extension
                                                                        </button>
                                                                    )}

                                                                    {requestedBeddings ? (
                                                                        <button
                                                                            className="btn btn-outline-danger btn-sm elevation-1 mr-2 mb-2"
                                                                            type="button"
                                                                            onClick={() => setRequestedBeddings(false)}
                                                                        >
                                                                            Cancel beddings
                                                                        </button>
                                                                    ) : (
                                                                        <button
                                                                            className="btn btn-outline-primary btn-sm elevation-1 mr-2 mb-2"
                                                                            data-toggle="modal"
                                                                            data-target="#request_beddings_modal_0"
                                                                            type="button"
                                                                        >
                                                                            Beddings
                                                                        </button>
                                                                    )}

                                                                    {requestedCleaning ? (
                                                                        <button
                                                                            className="btn btn-outline-danger btn-sm elevation-1 mr-2 mb-2"
                                                                            type="button"
                                                                            onClick={() => setRequestedCleaning(false)}
                                                                        >
                                                                            Cancel cleaning
                                                                        </button>
                                                                    ) : (
                                                                        <button
                                                                            className="btn btn-outline-primary btn-sm elevation-1 mr-2 mb-2"
                                                                            data-toggle="modal"
                                                                            data-target="#request_cleaning_modal_0"
                                                                            type="button"
                                                                        >
                                                                            Cleaning
                                                                        </button>
                                                                    )}
                                                                </div>

                                                                <div className="mt-2 d-block d-md-none">
                                                                    <div className="mb-1 text-bold">
                                                                        Notifications:
                                                                    </div>
                                                                    <button
                                                                        className="btn btn-outline-secondary btn-sm elevation-1"
                                                                        type="button"
                                                                        onClick={() => setShowMobileNotification(!showMobileNotification)}
                                                                    >
                                                                        See notification only
                                                                    </button>
                                                                </div>

                                                                <TModalExtention
                                                                    data={dormitory}
                                                                    callbackFunction={(e) => setIsModalOpen(e)}
                                                                    id={0}
                                                                    tenantID={dormitory_id}
                                                                    onSuccess={() => setRequestedExtension(true)}
                                                                />

                                                                <TModalBeddings
                                                                    data={dormitory}
                                                                    id={0}
                                                                    tenantID={dormitory_id}
                                                                    onSuccess={() => setRequestedBeddings(true)}
                                                                />

                                                                <TModalCleaning
                                                                    data={dormitory}
                                                                    id={0}
                                                                    tenantID={dormitory_id}
                                                                    onSuccess={() => setRequestedCleaning(true)}
                                                                />
                                                            </>
                                                            : <Alert severity="warning">Unavailable option, please fully pay your balance to enable EXTEND and related requests.</Alert>
                                                        }
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="col-xl-12 d-none d-md-block">
                                                <div className="card border shadow-sm rounded-0">
                                                    <div className="card-header text-bold py-2">
                                                        <div className="d-flex justify-content-between align-items-center">
                                                            <div>
                                                                <i className="fas fa-history text-muted mr-1"></i> History
                                                            </div>

                                                            {
                                                                dormitory.dormitory_histories?.length === 5 &&
                                                                <>
                                                                    <Link to={""} className="border px-2 rounded d-flex justify-content-between align-items-center" data-toggle="modal" data-target={`#show_more_history_${dormitory_id}`} onClick={() => setIsModalOpen(true)}>
                                                                        <span className="material-icons-outlined mr-2" style={{ fontSize: '18px' }}>launch</span> Show More
                                                                    </Link>

                                                                    <TShowMoreHistory
                                                                        id={dormitory_id}
                                                                        callbackFunction={(e) => {
                                                                            GetDormitoryInfo(false);
                                                                            setIsModalOpen(e);
                                                                        }}
                                                                        isModalOpen={isModalOpen}
                                                                    />
                                                                </>
                                                            }
                                                        </div>
                                                    </div>

                                                    <div className="card-body pb-0">
                                                        <Timeline sx={{
                                                            [`& .${timelineItemClasses.root}:before`]: {
                                                                flex: 0,
                                                                padding: 0,
                                                                fontSize: '12px'
                                                            }
                                                        }}>
                                                            {
                                                                dormitory.dormitory_histories?.map((history, index) => (
                                                                    <TimelineItem key={index} sx={{ minHeight: 'auto' }}>
                                                                        <TimelineSeparator>
                                                                            <TimelineDot color={index === 0 ? 'primary' : 'grey'} sx={{ margin: 0, marginTop: '4px', padding: 0.5 }} />
                                                                            <TimelineConnector sx={{ margin: 0, backgroundColor: index === 0 ? 'darkblue' : 'rgba(0, 0, 0, 0.3)' }} />
                                                                        </TimelineSeparator>

                                                                        <TimelineContent sx={{ margin: 0, paddingTop: 0 }}>
                                                                            <div className={`text-${index === 0 ? 'bold' : 'normal text-muted'}`} style={{ fontSize: '13px' }}>
                                                                                {formatDateToReadable(history.created_at, true)}
                                                                            </div>
                                                                            <div className={index !== 0 && 'text-muted'} style={{ fontSize: '13px' }}>{history.history_reason}</div>
                                                                        </TimelineContent>
                                                                    </TimelineItem>
                                                                ))
                                                            }
                                                        </Timeline>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </>
                        }
                    </div>
                </div>
            </section>
        </>
    )
}

export default TViewDormitory;

// import { Link, useNavigate, useParams } from "react-router-dom";
// import PageName from "../../components/PageName";
// import useSystemURLCon from "../../../../hooks/useSystemURLCon";
// import useGetToken from "../../../../hooks/useGetToken";
// import { useEffect, useState } from "react";
// import axios from "axios";
// import useDateFormat from "../../../../hooks/useDateFormat";
// import dayjs from "dayjs";
// import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
// import { Timeline, TimelineItem, TimelineSeparator, TimelineConnector, TimelineContent, TimelineDot } from '@mui/lab';
// import { timelineItemClasses } from '@mui/lab/TimelineItem';
// import { Alert, Chip, Typography } from "@mui/material";
// import DropdownMenu from "../../components/DropdowMenu";
// import NMPDataTable from "../../components/NMPDataTable/NMPDataTable";
// import NoDataFound from "../../components/NoDataFound";
// import TModalPay from "./components/TModalPay";
// import TShowBillingStatement from "./components/TShowBillingStatement";
// import TShowMoreHistory from "./components/TShowMoreHistory";
// import useEchoBroadcast from "../../../../hooks/useEchoBroadCast";
// import TModalTransfer from './components/TModalTransfer';
// import TModalExtention from './components/TModalExtention';

// const TViewDormitory = () => {
//     const { dormitory_id } = useParams();
//     const navigate = useNavigate();
//     const { url, urlWithoutToken } = useSystemURLCon();
//     const { getToken, removeToken } = useGetToken();
//     const [dormitory, setDormitory] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [isModalOpen, setIsModalOpen] = useState(false);
//     const { formatDateToReadable } = useDateFormat();
//     const [showMore, setShowMore] = useState(false);
//     const { echoInstance } = useEchoBroadcast();

//     const GetDormitoryInfo = async (isInitialLoad) => {
//         try {
//             setLoading(isInitialLoad);

//             const token = getToken('csrf-token');
//             const response = await axios.get(`${url}/dormitories/applied_dormitories/view/${dormitory_id}`, {
//                 headers: {
//                     Authorization: `Bearer ${token}`,
//                 }
//             });
            
//             if(response.status === 200) {
//                 setDormitory(response.data.dormitory_info[0]);
//             } 
//         } catch (error) {
//             if(error.response.status === 500) {
//                 removeToken('csrf-token');
//                 navigate('/access-denied');
//             }
//         } finally {
//             setLoading(false);
//         }
//     }

//     useEffect(() => {
//         GetDormitoryInfo(true);
//         return () => {};
//     }, []);

//     useEffect(() => {
//         if(!isModalOpen) {
//             const channelName = "initialize-dormitory-updates"; 
//             echoInstance.private(channelName).listen('BEDormitory', (_) => GetDormitoryInfo(false));
//             return () => echoInstance.leave(channelName);
//         }
//     }, [isModalOpen]);

//     const tableColumns = [
//         {
//             name: "Transaction #",
//             selector: row => row.trace_number ?? '--',
//             sortable: true,
//             width: "185px"
//         },
//         {
//             name: "Reference #",
//             selector: row => row.invoice_reference ?? '--',
//             sortable: true,
//             width: "185px"
//         },
//         {
//             name: "Days",
//             selector: row => `${row.invoice_days || '0'}`,
//             sortable: true,
//             width: "100px"
//         },
//         {
//             name: "Amount",
//             selector: row => `₱${row.invoice_amount ?? 0.0}`,
//             sortable: true,
//             width: "130px"
//         },
//         {
//             name: "Balance",
//             selector: row => `₱${row.invoice_balance ?? 0.0}`,
//             sortable: true,
//             width: "130px"
//         },
//         {
//             name: "Status",
//             cell: (row) => (
//                <div className='text-center'>
//                     <Chip size="small" className="px-2 elevation-1" label={row.invoice_status} color={['PENDING', 'DECLINED'].includes(row.invoice_status) ? 'error' : ['FOR-VERIFICATION'].includes(row.invoice_status) ?  'warning' : ['PAID'].includes(row.invoice_status) ? 'success' : 'primary'} />
//                </div> 
//             ),
//             sortable: true,
//             width: "170px"
//         },
//         {
//             name: "Actions",
//             cell: (row) => {
//                 const menuItems = [];

//                 if(row.invoice_amount > 0) {
//                     menuItems.push({
//                         'icon' : 'receipt_long',
//                         'url' : '#',
//                         'data-toggle' : 'modal',
//                         'data-target' : `#por_${row.id}`,
//                         'id' : 'f',
//                         'textColor' : '',
//                         'label' : 'View Details',
//                         'onClick' : () => setIsModalOpen(true)
//                     })
//                 }

//                 return <>
//                     {
//                         row.invoice_amount > 0 &&
//                         <DropdownMenu id={row.id} menuItems={menuItems} />
//                     }

//                     <TShowBillingStatement 
//                         id={row.id}
//                         data={row}
//                         callbackFunction={(e) => {
//                             GetDormitoryInfo(false);
//                             setIsModalOpen(e);
//                         }}
//                     />
//                 </>
//             },
//             ignoreRowClick: true
//         },
//     ];

//     return (
//         <>
//             <PageName pageName={[
//                 {
//                     'name' : 'Dormitory',
//                     'last' : false,
//                     'url' : '/welcome/trainee/dormitory'
//                 },
//                 {
//                     'name' : 'View Details',
//                     'last' : false
//                 },
//                 {
//                     'name' : `ID#: ${dormitory_id}`,
//                     'last' : true,
//                     'url' : `/welcome/trainee/dormitory/view/${dormitory_id}`
//                 }
//             ]} />

//             <section className="content">
//                 <div className="container-fluid">
//                     <div className="row fade-up">
//                         {
//                             loading 
//                                 ? <div className="col-xl-12">
//                                     <div className="card border shadow-sm rounded-0">
//                                         <div className="card-body">
//                                             <SkeletonLoader onViewMode="update" />
//                                         </div>
//                                     </div>
//                                 </div> : <>
//                                     <div className="col-xl-12">
//                                         <div className="card border-0 elevation-0 my-0">
//                                             <div className="card-body pb-2">
//                                                 <div className="row">
//                                                     <div className="col-xl-2 text-bold d-flex align-items-center justify-content-between">
//                                                         For
//                                                         <span>:</span>
//                                                     </div>
//                                                     <div className="col-xl-10">{dormitory.room_for_type}</div>
//                                                 </div>

//                                                 <div className="row">
//                                                     <div className="col-xl-2 text-bold d-flex align-items-center justify-content-between">
//                                                         Type
//                                                         <span>:</span>
//                                                     </div>
//                                                     <div className="col-xl-10">{dormitory.room_type}</div>
//                                                 </div>

//                                                 {   dormitory.room_for_type === "COUPLE" &&
//                                                     <div className="row">
//                                                         <div className="col-xl-2 text-bold d-flex align-items-center justify-content-between">
//                                                             Uploaded Marriage Contract
//                                                             <span>:</span>
//                                                         </div>
//                                                         <div className="col-xl-10">{
//                                                             dormitory.filename 
//                                                                 ? <a href={`${urlWithoutToken}/marriage-files/${dormitory.filename}`} target="_blank">
//                                                                     <i className="fas fa-file-pdf text-danger mr-1"></i> View
//                                                                 </a> : '-- None --'
//                                                             }</div>
//                                                     </div>
//                                                 }

//                                                 <div className="row">
//                                                     <div className="col-xl-2 text-bold d-flex align-items-center justify-content-between">
//                                                         Date Range
//                                                         <span>:</span>
//                                                     </div>

//                                                     <div className="col-xl-10">
//                                                         {`${formatDateToReadable(dormitory.tenant_from_date)} - ${formatDateToReadable(dormitory.tenant_to_date)} (${dayjs(dormitory.tenant_to_date).diff(dayjs(dormitory.tenant_from_date), 'day')} days)`}
//                                                     </div>
//                                                 </div>

//                                                 <div className="row">
//                                                     <div className="col-xl-2 text-bold d-flex align-items-center justify-content-between">
//                                                         Status
//                                                         <span>:</span>
//                                                     </div>
//                                                     <div className={`col-xl-10 text-bold text-${
//                                                         ['PENDING', 'DECLINED'].includes(dormitory.tenant_status) ? 'danger' : ['FOR-VERIFICATION'].includes(dormitory.tenant_status) ? 'warning' : ['PAID'].includes(dormitory.tenant_status) ? 'success'  : 'primary'
//                                                     }`}>{dormitory.tenant_status}</div>
//                                                 </div>

//                                                 <div className="row mb-3">
//                                                     <div className="col-xl-2 text-bold d-flex align-items-center justify-content-between">
//                                                         Room Assigned
//                                                         <span>:</span>
//                                                     </div>

//                                                     <div className="col-xl-10">
//                                                         { dormitory.dormitory_room_id ? dormitory.dormitory_room.room_name : 'Unassigned' }
//                                                     </div>

//                                                     <div className="col-xl-2"></div>
//                                                     <div className="col-xl-10">
//                                                         { 
//                                                             String(dormitory.dormitory_room?.room_description).length > 200  
//                                                                 ? <>
//                                                                     { String(dormitory.dormitory_room?.room_description).substring(0, !showMore ? dormitory.dormitory_room?.room_description.length : 197) } 
//                                                                     <Link to="" onClick={() => setShowMore(!showMore)} className="ml-2">
//                                                                         { showMore ? '... Read more' : 'Read less' }
//                                                                     </Link>
//                                                                 </> : dormitory.dormitory_room?.room_description
//                                                         }
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     </div>
                                    
//                                     <div className="col-xl-8">
//                                         <div className="row">
//                                             <div className="col-xl-12">
//                                                 <div className="card border shadow-sm rounded-0">
//                                                     <div className="card-header text-bold py-2">
//                                                         <div className="d-flex align-items-center justify-content-between">
//                                                             <div><i className="fas fa-wallet text-muted mr-1"></i> Billings</div>
                                                            
//                                                             {  (dormitory.tenant_invoices && (["PAID", "PENDING"].includes(dormitory.tenant_invoices[0]?.invoice_status) && 
//                                                                (dormitory.tenant_invoices[0]?.invoice_balance > 0 || dormitory.tenant_invoices[0]?.invoice_days === null))) &&  
//                                                                 <>
//                                                                     <TModalPay 
//                                                                         id={0}
//                                                                         from="PAGE"
//                                                                         data={dormitory.tenant_invoices[0]}
//                                                                         dataRef={dormitory}
//                                                                         isModalOpen={isModalOpen}
//                                                                         callbackFunction={(e) => {
//                                                                             GetDormitoryInfo(false);
//                                                                             setIsModalOpen(e);
//                                                                         }}
//                                                                     />

//                                                                     <button className="btn btn-warning elevation-1 btn-sm" data-toggle="modal" data-target="#pay_modal_0" onClick={() => setIsModalOpen(true)}>
//                                                                         Pay Balance
//                                                                     </button>
//                                                                 </>
//                                                             }
//                                                         </div>
//                                                     </div>
//                                                     <div className="card-body"> 
//                                                         {
//                                                             loading 
//                                                                 ? <SkeletonLoader onViewMode="update" />
//                                                                 : dormitory.tenant_invoices && dormitory.tenant_invoices.length > 0
//                                                                     ? <NMPDataTable 
//                                                                         progressPending={loading}
//                                                                         columns={tableColumns} 
//                                                                         data={dormitory.tenant_invoices}
//                                                                         selectableRows={false}
//                                                                         selectedRows={null}
//                                                                         conditionalStyle={[
//                                                                             {
//                                                                                 when: row => row.invoice_amount === null,
//                                                                                 classNames: ['bg-danger']
//                                                                             }
//                                                                         ]}
//                                                                     /> : <NoDataFound message="No dormitory invoices yet." />
//                                                         }
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     </div>

//                                     <div className="col-xl-4">
//                                         <div className="row">
//                                             <div className="col-xl-12">
//                                                 <div className="card border shadow-sm rounded-0" style={{ marginBottom: '13px' }}>
//                                                     <div className="card-body pt-3 ">
//                                                         {dormitory.tenant_status !== "EXTENDING" && dormitory.transfer_request === null ?
//                                                             <>
//                                                             {dormitory.tenant_status !== "EXTENDING" &&
//                                                                 <>
//                                                                     <button className="mb-2 btn btn-primary btn-sm elevation-1 mr-2" 
//                                                                         data-toggle="modal" data-target="#request_extension_modal">
//                                                                         Request Extension
//                                                                     </button>
//                                                                     <TModalExtention
//                                                                         data={dormitory}
//                                                                         callbackFunction={(e) => setIsModalOpen(e)}
//                                                                         id={0}
//                                                                         tenantID={dormitory_id}
//                                                                     />
//                                                                 </>
//                                                             }
                                                            

//                                                             {dormitory.transfer_request !== null &&
//                                                                 <>
//                                                                     <button className="mb-2 btn btn-default btn-sm" 
//                                                                         data-toggle="modal" data-target="#request_transfer_modal"
//                                                                         onClick={() => setIsModalOpen(true)}
//                                                                         >
//                                                                         Request Transfer
//                                                                     </button>
                                                                    
//                                                                     <TModalTransfer
//                                                                         data={dormitory}
//                                                                         callbackFunction={(e) => setIsModalOpen(e)}
//                                                                         id={0}
//                                                                         tenantID={dormitory_id}
//                                                                     />
//                                                                 </>
//                                                             }
//                                                             </>
//                                                             : <Alert severity="warning">Unavailable option, please pay your balance to enable EXTEND and TRANSFER</Alert>
//                                                         }
//                                                     </div>
//                                                 </div>
//                                             </div>

//                                             <div className="col-xl-12">
//                                                 <div className="card border shadow-sm rounded-0">
//                                                     <div className="card-header text-bold py-2">
//                                                         <div className="d-flex justify-content-between align-items-center">
//                                                             <div>
//                                                                 <i className="fas fa-history text-muted mr-1"></i> History 
//                                                             </div>

//                                                             {
//                                                                 dormitory.dormitory_histories?.length === 5 &&
//                                                                 <>
//                                                                     <Link to={""} className="border px-2 rounded d-flex justify-content-between align-items-center" data-toggle="modal" data-target={`#show_more_history_${dormitory_id}`} onClick={() => setIsModalOpen(true)}>
//                                                                         <span className="material-icons-outlined mr-2" style={{ fontSize: '18px' }}>launch</span> Show More
//                                                                     </Link>

//                                                                     <TShowMoreHistory 
//                                                                         id={dormitory_id}
//                                                                         callbackFunction={(e) => {
//                                                                             GetDormitoryInfo(false);
//                                                                             setIsModalOpen(e);
//                                                                         }}
//                                                                         isModalOpen={isModalOpen}
//                                                                     />
//                                                                 </>
//                                                             }
//                                                         </div>
//                                                     </div>

//                                                     <div className="card-body pb-0">
//                                                         <Timeline sx={{[`& .${timelineItemClasses.root}:before`]: {
//                                                             flex: 0, 
//                                                             padding: 0, 
//                                                             fontSize: '12px'
//                                                         }}}>
//                                                             {
//                                                                 dormitory.dormitory_histories?.map((history, index) => (
//                                                                     <TimelineItem key={index} sx={{ minHeight: 'auto' }}>
//                                                                         <TimelineSeparator>
//                                                                             <TimelineDot color={index === 0 ? 'primary' : 'grey'} sx={{ margin: 0, marginTop: '4px', padding: 0.5 }} />
//                                                                             <TimelineConnector sx={{ margin: 0, backgroundColor: index === 0 ? 'darkblue' : 'rgba(0, 0, 0, 0.3)' }} />
//                                                                         </TimelineSeparator>

//                                                                         <TimelineContent sx={{ margin: 0, paddingTop: 0 }}>
//                                                                             <div className={`text-${ index === 0 ? 'bold' : 'normal text-muted' }`} style={{ fontSize: '13px' }}>
//                                                                                 { formatDateToReadable(history.created_at, true) }
//                                                                             </div>
//                                                                             <div className={index !== 0 && 'text-muted'} style={{ fontSize: '13px' }}>{ history.history_reason }</div>
//                                                                         </TimelineContent>
//                                                                     </TimelineItem>
//                                                                 ))
//                                                             }
//                                                         </Timeline>
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     </div>
//                                 </>
//                         }
//                     </div>
//                 </div>
//             </section>
//         </>
//     )
// }

// export default TViewDormitory;
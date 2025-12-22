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
    const [dormitory_room, setDormitory_room] = useState([]);
    const [room, setRoom] = useState([]);
    const [tenant_invoices, setTenant_invoices] = useState([]);
    const [transfer_request, setTransfer_request] = useState([]);
    const [dormitory_histories, setDormitory_histories] = useState([]);


    const GetDormitoryInfo = async (isInitialLoad) => {
        try {
            setLoading(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/dormitories/applied_dormitories/view/${dormitory_id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.status === 200) {
                setDormitory(response?.data?.dormitory_info[0]);

                setTenant_invoices(response?.data?.dormitory_info[0]?.tenant_invoices);

                setTransfer_request(response?.data?.dormitory_info[0]);
                setDormitory_histories(response?.data?.dormitory_info[0]);

                setDormitory_room(response?.data?.dormitory_info[0]?.dormitory_room);
                setRoom(response?.data?.dormitory_info[0]?.dormitory_room?.dormitory);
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

    const hasOutstandingBalance = Array.isArray(tenant_invoices) &&
        tenant_invoices?.some((inv) => (inv.invoice_balance ?? 0) > 0);

    return (
        <>
            <PageName pageName={[
                {
                    'name': 'Dormitory',
                    'last': true,
                    'url': '/welcome/trainee/dormitory'
                },
                {
                    'name': 'View Details',
                    'last': false
                },
                {
                    'name': `${dormitory_id}`,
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
                                                    <div className="col-6 col-md-8 col-xl-10">{dormitory?.room_for_type}</div>
                                                </div>

                                                <div className="row">
                                                    <div className="col-6 col-md-4 col-xl-2 text-bold d-flex align-items-center justify-content-between">
                                                        Type
                                                        <span>:</span>
                                                    </div>
                                                    <div className="col-6 col-md-8 col-xl-10">{dormitory?.is_air_conditioned}</div>
                                                </div>

                                                {dormitory?.room_for_type === "COUPLE" &&
                                                    <div className="row">
                                                        <div className="col-6 col-md-4 col-xl-2 text-bold d-flex align-items-center justify-content-between">
                                                            Uploaded Marriage Contract
                                                            <span>:</span>
                                                        </div>
                                                        <div className="col-6 col-md-8 col-xl-10">{
                                                            dormitory?.filename
                                                                ? <a href={`${urlWithoutToken}/marriage-files/${dormitory?.filename}`} target="_blank">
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
                                                        {`${formatDateToReadable(dormitory?.tenant_from_date)} - ${formatDateToReadable(dormitory?.tenant_to_date)} (${dayjs(dormitory?.tenant_to_date).diff(dayjs(dormitory?.tenant_from_date), 'day')} days)`}
                                                    </div>
                                                </div>

                                                <div className="row">
                                                    <div className="col-6 col-md-4 col-xl-2 text-bold d-flex align-items-center justify-content-between">
                                                        Status
                                                        <span>:</span>
                                                    </div>
                                                    <div className={`col-6 col-md-8 col-xl-10 text-bold text-${['PENDING', 'DECLINED'].includes(dormitory?.tenant_status) ? 'danger' : ['FOR-VERIFICATION'].includes(dormitory?.tenant_status) ? 'warning' : ['PAID'].includes(dormitory?.tenant_status) ? 'success' : 'primary'
                                                        }`}>{dormitory?.tenant_status}</div>
                                                </div>

                                                <div className="row mb-3">
                                                    <div className="col-6 col-md-4 col-xl-2 text-bold d-flex align-items-center justify-content-between">
                                                        Room Assigned
                                                        <span>:</span>
                                                    </div>

                                                    <div className="col-6 col-md-8 col-xl-10">
                                                        {room?.room_name ? room?.room_name : 'Unassigned'}
                                                    </div>

                                                    <div className="col-12 col-md-2 col-xl-2"></div>
                                                    <div className="col-12 col-md-10 col-xl-10">
                                                        {
                                                            String(dormitory?.dormitory_room?.room_description).length > 200
                                                                ? <>
                                                                    {String(dormitory?.dormitory_room?.room_description).substring(0, !showMore ? dormitory?.dormitory_room?.room_description.length : 197)}
                                                                    <Link to="" onClick={() => setShowMore(!showMore)} className="ml-2">
                                                                        {showMore ? '... Read more' : 'Read less'}
                                                                    </Link>
                                                                </> : dormitory?.dormitory_room?.room_description
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-12 col-xl-8 order-2 order-xl-1 mt-2">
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
                                                                    {dormitory?.dormitory_histories?.map((history, index) => (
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
                                                {tenant_invoices ?
                                                    <div className="card border shadow-sm rounded-0">
                                                        <div className="card-header text-bold py-2">
                                                            <div className="d-flex align-items-center justify-content-between">
                                                                <div><i className="fas fa-wallet text-muted mr-1"></i> Billings</div>

                                                                {tenant_invoices && (["PAID", "PENDING"].includes(tenant_invoices?.invoice_status)) &&
                                                                    <>
                                                                        <TModalPay
                                                                            id={0}
                                                                            from="PAGE"
                                                                            data={tenant_invoices}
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
                                                                    : tenant_invoices.length > 0
                                                                        ? <div className="row g-3">
                                                                            {tenant_invoices.map((invoice) => {
                                                                                const statusColor =
                                                                                    ['PENDING', 'DECLINED'].includes(invoice.invoice_status)
                                                                                        ? 'error'
                                                                                        : ['FOR-VERIFICATION'].includes(invoice.invoice_status)
                                                                                            ? 'warning'
                                                                                            : ['PAID'].includes(invoice.invoice_status)
                                                                                                ? 'success'
                                                                                                : 'primary';

                                                                                // Determine icon based on status
                                                                                const getStatusIcon = (status) => {
                                                                                    if (['PAID'].includes(status)) return 'check_circle';
                                                                                    if (['FOR-VERIFICATION'].includes(status)) return 'hourglass_empty';
                                                                                    if (['PENDING'].includes(status)) return 'pending';
                                                                                    if (['DECLINED'].includes(status)) return 'cancel';
                                                                                    return 'receipt';
                                                                                };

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
                                                                                            <div className="card-body pt-1 pb-1">
                                                                                                <div className="d-flex align-items-start justify-content-between">
                                                                                                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                                                                                        <div className='d-flex align-items-center justify-content-between mb-2'>
                                                                                                            <div className="d-flex align-items-center">
                                                                                                                <div className="h6 mb-1 fw-semibold text-truncate">
                                                                                                                    <div className='d-flex align-items-center'>
                                                                                                                        <span className='mr-2 text-bold'>{invoice.trace_number || '--'}</span>
                                                                                                                        <span className='material-icons-outlined text-primary'
                                                                                                                            style={{ fontSize: '14px' }}>
                                                                                                                            {invoice?.payment_type === "ONLINE" ? 'wifi' : 'directions_walk'}
                                                                                                                        </span>
                                                                                                                    </div>
                                                                                                                </div>
                                                                                                            </div>
                                                                                                            <div className="mt-1">
                                                                                                                <Chip
                                                                                                                    size="small"
                                                                                                                    className="px-2 elevation-1"
                                                                                                                    label={invoice.invoice_status}
                                                                                                                    color={statusColor}
                                                                                                                />
                                                                                                            </div>
                                                                                                        </div>
                                                                                                        <div className="text-muted text-truncate">
                                                                                                            Ref: <strong>{invoice.invoice_reference || '--'}</strong>
                                                                                                        </div>
                                                                                                        <div className='d-flex align-items-center'>
                                                                                                            <div className="text-muted d-flex align-items-center mr-2">
                                                                                                                <span className="material-icons-outlined mr-1" style={{ fontSize: '14px' }}>
                                                                                                                    payments
                                                                                                                </span>
                                                                                                                Amount: ₱<strong>{invoice.invoice_amount ?? 0}</strong>
                                                                                                            </div>
                                                                                                            <div className="text-muted d-flex align-items-center">
                                                                                                                <span className="material-icons-outlined mr-1" style={{ fontSize: '14px' }}>
                                                                                                                    calendar_today
                                                                                                                </span>
                                                                                                                <span>
                                                                                                                    {invoice.created_at ? new Date(invoice.created_at).toLocaleDateString() : '--'}
                                                                                                                </span>
                                                                                                            </div>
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
                                                    : <span>--NO INVOICE--</span>}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-12 col-xl-4 order-1 order-xl-2 pt-2">
                                        <div className="row">
                                            <div className="col-xl-12">
                                                <div className="card border shadow-sm rounded-0" style={{ marginBottom: '13px' }}>
                                                    <div className="card-body pt-3 ">
                                                        {
                                                            dormitory?.tenant_status !== "EXTENDING" && dormitory?.transfer_request === null && !hasOutstandingBalance ?
                                                                <>
                                                                    <div className="mb-2 text-bold">
                                                                        Services:
                                                                    </div>
                                                                    <div className="d-flex flex-wrap">
                                                                        {requestedExtension ? (
                                                                            <button
                                                                                className="btn btn-outline-danger btn-sm elevation-1 mr-2 mb-2 d-flex align-items-center"
                                                                                type="button"
                                                                                onClick={() => setRequestedExtension(false)}
                                                                            >
                                                                                <span className="material-icons-outlined mr-1" style={{ fontSize: '16px' }}>
                                                                                    close
                                                                                </span>
                                                                                Cancel extension
                                                                            </button>
                                                                        ) : (
                                                                            <button
                                                                                className="btn btn-primary btn-sm elevation-1 mr-2 mb-2 d-flex align-items-center"
                                                                                data-toggle="modal"
                                                                                data-target="#request_extension_modal"
                                                                                type="button"
                                                                            >
                                                                                <span className="material-icons-outlined mr-1" style={{ fontSize: '16px' }}>
                                                                                    autorenew
                                                                                </span>
                                                                                Extension
                                                                            </button>
                                                                        )}

                                                                        {requestedBeddings ? (
                                                                            <button
                                                                                className="btn btn-outline-danger btn-sm elevation-1 mr-2 mb-2 d-flex align-items-center"
                                                                                type="button"
                                                                                onClick={() => setRequestedBeddings(false)}
                                                                            >
                                                                                <span className="material-icons-outlined mr-1" style={{ fontSize: '16px' }}>
                                                                                    close
                                                                                </span>
                                                                                Cancel beddings
                                                                            </button>
                                                                        ) : (
                                                                            <button
                                                                                className="btn btn-outline-primary btn-sm elevation-1 mr-2 mb-2 d-flex align-items-center"
                                                                                data-toggle="modal"
                                                                                data-target="#request_beddings_modal_0"
                                                                                type="button"
                                                                            >
                                                                                <span className="material-icons-outlined mr-1" style={{ fontSize: '16px' }}>
                                                                                    hotel
                                                                                </span>
                                                                                Beddings
                                                                            </button>
                                                                        )}

                                                                        {requestedCleaning ? (
                                                                            <button
                                                                                className="btn btn-outline-danger btn-sm elevation-1 mr-2 mb-2 d-flex align-items-center"
                                                                                type="button"
                                                                                onClick={() => setRequestedCleaning(false)}
                                                                            >
                                                                                <span className="material-icons-outlined mr-1" style={{ fontSize: '16px' }}>
                                                                                    close
                                                                                </span>
                                                                                Cancel cleaning
                                                                            </button>
                                                                        ) : (
                                                                            <button
                                                                                className="btn btn-outline-primary btn-sm elevation-1 mr-2 mb-2 d-flex align-items-center"
                                                                                data-toggle="modal"
                                                                                data-target="#request_cleaning_modal_0"
                                                                                type="button"
                                                                            >
                                                                                <span className="material-icons-outlined mr-1" style={{ fontSize: '16px' }}>
                                                                                    cleaning_services
                                                                                </span>
                                                                                Cleaning
                                                                            </button>
                                                                        )}
                                                                    </div>

                                                                    <div className="mt-2 d-block d-md-none">
                                                                        <div className="mb-1 text-bold">
                                                                            Notifications:
                                                                        </div>
                                                                        <button
                                                                            className="btn btn-outline-secondary btn-sm elevation-1 d-flex align-items-center"
                                                                            type="button"
                                                                            onClick={() => setShowMobileNotification(!showMobileNotification)}
                                                                        >
                                                                            <span className="material-icons-outlined mr-1" style={{ fontSize: '16px' }}>
                                                                                {showMobileNotification ? 'visibility_off' : 'notifications'}
                                                                            </span>
                                                                            {showMobileNotification ? 'Hide notifications' : 'See notifications'}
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
                                                                : <Alert severity="warning">
                                                                    <span className="material-icons-outlined mr-1" style={{ verticalAlign: 'middle' }}>
                                                                        warning
                                                                    </span>
                                                                    Unavailable option, please fully pay your balance to enable EXTEND and related requests.
                                                                </Alert>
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
                                                                dormitory?.dormitory_histories?.length === 5 &&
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
                                                                dormitory?.dormitory_histories?.map((history, index) => (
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

import { Timeline, TimelineConnector, TimelineContent, TimelineDot, TimelineItem, TimelineSeparator } from '@mui/lab';
import { timelineItemClasses } from '@mui/lab/TimelineItem';
import { Alert, Chip } from "@mui/material";
import axios from 'axios';
import dayjs from 'dayjs';
import { useEffect, useState } from "react";
import { useMediaQuery } from 'react-responsive';
import { Link, useNavigate, useParams } from "react-router-dom";
import useDateFormat from "../../../../hooks/useDateFormat";
import useEchoBroadcast from "../../../../hooks/useEchoBroadCast";
import useGetToken from "../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import PageName from "../../components/PageName";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
import './components/ImageSlider.css';
import TModalExtention from './components/TModalExtention';
import TModalTransfer from './components/TModalTransfer';
import TModalPay from './components/TModalPay';
import TModalServiceRequest from './components/TModalServiceRequest';
import TShowBillingStatement from './components/TShowBillingStatement';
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
    const [requestedTransfer, setRequestedTransfer] = useState(false);
    const [requestedServices, setRequestedServices] = useState({}); // Track requested services by service_id
    const [selectedService, setSelectedService] = useState(null); // Currently selected service for modal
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
                const dormitoryData = response?.data?.dormitory_info[0];
                setDormitory(dormitoryData);
                setTenant_invoices(dormitoryData?.tenant_invoices || []);
                setTransfer_request(dormitoryData);
                setDormitory_histories(dormitoryData?.dormitory_histories || []);
                setDormitory_room(dormitoryData?.dormitory_room);
                setRoom(dormitoryData?.dormitory_room?.dormitory);
            }

        } catch (error) {
            console.log(error);
            if (error.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
        }
    }

    const GetAvailableServices = async () => {
        try {
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/dormitories/services/available`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.status === 200) {
                const services = response?.data?.services || response?.data?.data || [];
                setDormitory(prev => ({
                    ...prev,
                    available_services: services
                }));
            }
        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        GetDormitoryInfo(true);
        GetAvailableServices();
        return () => { };
    }, []);

    const hasOutstandingBalance = Array.isArray(tenant_invoices) &&
        tenant_invoices?.some((inv) => (inv.invoice_balance ?? 0) > 0);
    const isMobile = useMediaQuery({ maxWidth: 768 });


    const [slideIndex, setSlideIndex] = useState(1);

    const plusSlides = (n) => {
        if (!room?.room_images?.length) return;

        let newIndex = slideIndex + n;
        if (newIndex > room.room_images.length) newIndex = 1;
        if (newIndex < 1) newIndex = room.room_images.length;
        setSlideIndex(newIndex);
    };

    const currentSlide = (n) => {
        setSlideIndex(n);
    };

    useEffect(() => {
        if (!room?.room_images?.length || room.room_images.length <= 1) return;

        const interval = setInterval(() => {
            plusSlides(1);
        }, 5000);

        return () => clearInterval(interval);
    }, [room?.room_images, slideIndex]);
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

            <section className="content border-0">
                <div className="container-fluid border-0">
                    <div className="pt-3">
                        <AlertBox
                            type="warning"
                            bgColor="#fff3cd"
                            icon="exclamation-triangle"
                            title="Important: Dormitory Payment Reminder"
                            message="Please ensure all outstanding balances are paid on time to avoid service restrictions. Late payments may result in additional fees and suspension of dormitory services. Contact the dormitory office for payment assistance."
                        />
                    </div>
                    {
                        loading
                            ?
                            <div className="card border shadow-sm rounded-0">
                                <div className="card-body">
                                    <SkeletonLoader onViewMode="update" />
                                </div>
                            </div> : <>
                                <div className="row">
                                    <div className="col-12 col-md-8 col-xl-8 pt-2">
                                        <div className="card border shadow-sm rounded-0" style={{ marginBottom: '13px' }}>
                                            <div className="card-body pt-3">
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

                                                        {requestedTransfer ? (
                                                            <button
                                                                className="btn btn-outline-danger btn-sm elevation-1 mr-2 mb-2 d-flex align-items-center"
                                                                type="button"
                                                                onClick={() => setRequestedTransfer(false)}
                                                            >
                                                                <span className="material-icons-outlined mr-1" style={{ fontSize: '16px' }}>
                                                                    close
                                                                </span>
                                                                Cancel transfer
                                                            </button>
                                                        ) : (
                                                            <button
                                                                className="btn btn-primary btn-sm elevation-1 mr-2 mb-2 d-flex align-items-center"
                                                                data-toggle="modal"
                                                                data-target="#request_transfer_modal"
                                                                type="button"
                                                            >
                                                                <span className="material-icons-outlined mr-1" style={{ fontSize: '16px' }}>
                                                                    swap_horiz
                                                                </span>
                                                                Transfer
                                                            </button>
                                                        )}

                                                        {dormitory?.available_services && (() => {
                                                            const filteredServices = dormitory.available_services.filter(service => {
                                                                const serviceName = service.name?.toLowerCase() || '';
                                                                const serviceType = service.service_type?.toLowerCase() || '';
                                                                const serviceCode = service.service_code?.toLowerCase() || '';
                                                                return !serviceName.includes('extension') && 
                                                                       !serviceName.includes('transfer') &&
                                                                       serviceType !== 'extension' &&
                                                                       serviceType !== 'transfer' &&
                                                                       serviceCode !== 'extension' &&
                                                                       serviceCode !== 'transfer' &&
                                                                       !service.is_default;
                                                            });

                                                            return (
                                                                <>
                                                                    {filteredServices.map((service) => {
                                                                        const isRequested = requestedServices[service.id];
                                                                        return (
                                                                            <button
                                                                                key={service.id}
                                                                                className={`btn ${isRequested ? 'btn-outline-danger' : 'btn-outline-primary'} btn-sm elevation-1 mr-2 mb-2 d-none d-lg-inline-flex align-items-center`}
                                                                                type="button"
                                                                                data-toggle={!isRequested ? "modal" : undefined}
                                                                                data-target={!isRequested ? `#request_service_modal_${service.id}` : undefined}
                                                                                onClick={() => {
                                                                                    if (isRequested) {
                                                                                        setRequestedServices(prev => {
                                                                                            const updated = { ...prev };
                                                                                            delete updated[service.id];
                                                                                            return updated;
                                                                                        });
                                                                                    } else {
                                                                                        setSelectedService(service);
                                                                                    }
                                                                                }}
                                                                            >
                                                                                <span className="material-icons-outlined mr-1" style={{ fontSize: '16px' }}>
                                                                                    {isRequested ? 'close' : (service.icon || 'info')}
                                                                                </span>
                                                                                {isRequested ? `Cancel ${service.name}` : service.name}
                                                                            </button>
                                                                        );
                                                                    })}

                                                                    {filteredServices.length > 0 && (
                                                                        <div className="dropdown d-inline-block d-lg-none mr-2 mb-2">
                                                                            <button
                                                                                className="btn btn-outline-primary btn-sm elevation-1 dropdown-toggle d-flex align-items-center"
                                                                                type="button"
                                                                                id="otherServicesDropdown"
                                                                                data-toggle="dropdown"
                                                                                aria-haspopup="true"
                                                                                aria-expanded="false"
                                                                            >
                                                                                <span className="material-icons-outlined mr-1" style={{ fontSize: '16px' }}>
                                                                                    more_vert
                                                                                </span>
                                                                                Other Services
                                                                            </button>
                                                                            <div className="dropdown-menu" aria-labelledby="otherServicesDropdown">
                                                                                {filteredServices.map((service) => {
                                                                                    const isRequested = requestedServices[service.id];
                                                                                    return (
                                                                                        <div key={service.id}>
                                                                                            {isRequested ? (
                                                                                                <button
                                                                                                    className="dropdown-item d-flex align-items-center text-danger"
                                                                                                    type="button"
                                                                                                    onClick={() => {
                                                                                                        setRequestedServices(prev => {
                                                                                                            const updated = { ...prev };
                                                                                                            delete updated[service.id];
                                                                                                            return updated;
                                                                                                        });
                                                                                                    }}
                                                                                                >
                                                                                                    <span className="material-icons-outlined mr-2" style={{ fontSize: '18px' }}>
                                                                                                        close
                                                                                                    </span>
                                                                                                    Cancel {service.name}
                                                                                                </button>
                                                                                            ) : (
                                                                                                <button
                                                                                                    className="dropdown-item d-flex align-items-center"
                                                                                                    type="button"
                                                                                                    data-toggle="modal"
                                                                                                    data-target={`#request_service_modal_${service.id}`}
                                                                                                    onClick={() => {
                                                                                                        setSelectedService(service);
                                                                                                    }}
                                                                                                >
                                                                                                    <span className="material-icons-outlined mr-2" style={{ fontSize: '18px' }}>
                                                                                                        {service.icon || 'info'}
                                                                                                    </span>
                                                                                                    {service.name}
                                                                                                </button>
                                                                                            )}
                                                                                        </div>
                                                                                    );
                                                                                })}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </>
                                                            );
                                                        })()}
                                                    </div>
                                                    {!isMobile &&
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
                                                    }
                                                    <TModalExtention
                                                        data={dormitory}
                                                        callbackFunction={(e) => setIsModalOpen(e)}
                                                        id={0}
                                                        tenantID={dormitory_id}
                                                        onSuccess={() => setRequestedExtension(true)}
                                                    />

                                                    <TModalTransfer
                                                        callbackFunction={(e) => setIsModalOpen(e)}
                                                        tenantID={dormitory_id}
                                                        id={0}
                                                        onSuccess={() => setRequestedTransfer(true)}
                                                    />

                                                    {dormitory?.available_services && dormitory.available_services
                                                        .filter(service => {
                                                            const serviceName = service.name?.toLowerCase() || '';
                                                            const serviceType = service.service_type?.toLowerCase() || '';
                                                            const serviceCode = service.service_code?.toLowerCase() || '';
                                                            return !serviceName.includes('extension') && 
                                                                   !serviceName.includes('transfer') &&
                                                                   serviceType !== 'extension' &&
                                                                   serviceType !== 'transfer' &&
                                                                   serviceCode !== 'extension' &&
                                                                   serviceCode !== 'transfer' &&
                                                                   !service.is_default;
                                                        })
                                                        .map((service) => (
                                                        <TModalServiceRequest
                                                            key={service.id}
                                                            id={service.id}
                                                            service={service}
                                                            data={dormitory}
                                                            tenantID={dormitory_id}
                                                            onSuccess={() => {
                                                                setRequestedServices(prev => ({
                                                                    ...prev,
                                                                    [service.id]: true
                                                                }));
                                                            }}
                                                        />
                                                    ))}
                                                </>
                                            </div>
                                        </div>

                                        <div className="card border shadow-sm rounded-0">
                                            <div className="card-header bg-white py-3">
                                                <h6 className="mb-0 d-flex align-items-center">
                                                    <span className="material-icons-outlined text-primary mr-2" style={{ fontSize: '24px' }}>
                                                        hotel
                                                    </span>
                                                    <span className="text-bold">Room Information</span>
                                                    {room?.room_images && room?.room_images.length > 1 && (
                                                        <span className="badge badge-secondary ml-2" style={{ fontSize: '11px' }}>
                                                            {slideIndex} / {room?.room_images.length}
                                                        </span>
                                                    )}
                                                </h6>
                                            </div>
                                            <div className="card-body p-0">
                                                <div className="row g-0">
                                                    <div className="col-12 col-xl-6">
                                                        {room?.room_images && room?.room_images.length > 0 ? (
                                                            <>
                                                                <div className="slideshow-container" style={{ height: '450px', overflow: 'hidden', position: 'relative' }}>
                                                                    {room?.room_images?.map((image, index) => {
                                                                        const displayStyle = index + 1 === slideIndex ? { display: 'block' } : { display: 'none' };

                                                                        return (
                                                                            <div
                                                                                key={index}
                                                                                className="mySlides fadeses position-relative"
                                                                                style={{ ...displayStyle, height: '450px' }}
                                                                            >
                                                                                <img
                                                                                    src={`${urlWithoutToken}/room-images/${image?.filename}`}
                                                                                    alt={`Room image ${index + 1}`}
                                                                                    style={{ 
                                                                                        width: '100%', 
                                                                                        height: '100%', 
                                                                                        objectFit: 'cover',
                                                                                        backgroundColor: '#f5f5f5'
                                                                                    }}
                                                                                    onError={(e) => {
                                                                                        e.target.onerror = null;
                                                                                        e.target.src = 'https://via.placeholder.com/800x450/cccccc/666666?text=Room+Image+' + (index + 1);
                                                                                    }}
                                                                                />
                                                                            </div>
                                                                        );
                                                                    })}

                                                                    {room?.room_images?.length > 1 && (
                                                                        <>
                                                                            <a 
                                                                                className="prev" 
                                                                                onClick={() => plusSlides(-1)}
                                                                                style={{
                                                                                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                                                                    padding: '20px',
                                                                                    fontSize: '24px',
                                                                                    borderRadius: '0 8px 8px 0'
                                                                                }}
                                                                            >
                                                                                ❮
                                                                            </a>
                                                                            <a 
                                                                                className="next" 
                                                                                onClick={() => plusSlides(1)}
                                                                                style={{
                                                                                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                                                                    padding: '20px',
                                                                                    fontSize: '24px',
                                                                                    borderRadius: '8px 0 0 8px'
                                                                                }}
                                                                            >
                                                                                ❯
                                                                            </a>
                                                                        </>
                                                                    )}
                                                                </div>

                                                                {room?.room_images?.length > 1 && (
                                                                    <div style={{ 
                                                                        textAlign: 'center', 
                                                                        padding: '15px 0',
                                                                        backgroundColor: '#f8f9fa'
                                                                    }}>
                                                                        {room?.room_images?.map((_, index) => (
                                                                            <span
                                                                                key={index}
                                                                                className={`dot ${index + 1 === slideIndex ? 'active' : ''}`}
                                                                                onClick={() => currentSlide(index + 1)}
                                                                                style={{
                                                                                    height: '12px',
                                                                                    width: '12px',
                                                                                    margin: '0 4px',
                                                                                    backgroundColor: index + 1 === slideIndex ? '#007bff' : '#bbb',
                                                                                    cursor: 'pointer',
                                                                                    transition: 'all 0.3s ease'
                                                                                }}
                                                                            ></span>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </>
                                                        ) : (
                                                            <div style={{ height: '450px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5' }}>
                                                                <div className="text-muted text-center">
                                                                    <span className="material-icons-outlined" style={{ fontSize: '48px', display: 'block', marginBottom: '10px' }}>
                                                                        image_not_supported
                                                                    </span>
                                                                    <small>No images available</small>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="col-12 col-xl-6">
                                                        <div className="p-4">
                                                            <div className="row g-3">
                                                                <div className="col-12 col-sm-6">
                                                                    <div>
                                                                        <small className="text-muted d-block">Date Range</small>
                                                                        <div className="d-flex align-items-center text-bold" style={{ fontSize: '14px' }}>
                                                                            <span className="material-icons-outlined text-muted mr-2" style={{ fontSize: '20px' }}>
                                                                                calendar_today
                                                                            </span>
                                                                            {formatDateToReadable(dormitory?.tenant_from_date)} - {formatDateToReadable(dormitory?.tenant_to_date)}
                                                                        </div>
                                                                        <small className="text-muted">
                                                                            ({dayjs(dormitory?.tenant_to_date).diff(dayjs(dormitory?.tenant_from_date), 'day')} days)
                                                                        </small>
                                                                    </div>
                                                                </div>

                                                                <div className="col-12 col-sm-6">
                                                                    <div>
                                                                        <small className="text-muted d-block">Room Assignment</small>
                                                                        <div className="d-flex align-items-center text-bold" style={{ fontSize: '14px' }}>
                                                                            <span className="material-icons-outlined text-muted mr-2" style={{ fontSize: '20px' }}>
                                                                                meeting_room
                                                                            </span>
                                                                            {room?.room_name ? room?.room_name : 'Unassigned'}
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div className="col-12 col-sm-6">
                                                                    <div>
                                                                        <small className="text-muted d-block">For</small>
                                                                        <div className="d-flex align-items-center text-bold" style={{ fontSize: '14px' }}>
                                                                            <span className="material-icons-outlined text-muted mr-2" style={{ fontSize: '20px' }}>
                                                                                people
                                                                            </span>
                                                                            {dormitory?.room_for_type}
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div className="col-12 col-sm-6">
                                                                    <div>
                                                                        <small className="text-muted d-block">Room Type</small>
                                                                        <div className="d-flex align-items-center text-bold" style={{ fontSize: '14px' }}>
                                                                            <span className="material-icons-outlined text-muted mr-2" style={{ fontSize: '20px' }}>
                                                                                ac_unit
                                                                            </span>
                                                                            {dormitory?.is_air_conditioned === 'YES' ? 'Air-Conditioned' : 'Non Air-Conditioned'}
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div className="col-12 col-sm-6">
                                                                    <div>
                                                                        <small className="text-muted d-block">Status</small>
                                                                        <div className="d-flex align-items-center">
                                                                            <span className="material-icons-outlined text-muted mr-2" style={{ fontSize: '20px' }}>
                                                                                info
                                                                            </span>
                                                                            <span
                                                                                className={`badge badge-${['PENDING', 'DECLINED'].includes(dormitory?.tenant_status)
                                                                                    ? 'danger'
                                                                                    : ['FOR-VERIFICATION'].includes(dormitory?.tenant_status)
                                                                                        ? 'warning'
                                                                                        : ['PAID'].includes(dormitory?.tenant_status)
                                                                                            ? 'success'
                                                                                            : 'primary'
                                                                                    } px-3 py-2`}
                                                                                style={{ fontSize: '12px' }}
                                                                            >
                                                                                {dormitory?.tenant_status}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {dormitory?.room_for_type === "COUPLE" && dormitory?.filename && (
                                                                    <div className="col-12">
                                                                        <div>
                                                                            <small className="text-muted d-block">Marriage Certificate</small>
                                                                            <a 
                                                                                href={`${urlWithoutToken}/marriage-files/${dormitory?.filename}`} 
                                                                                target="_blank"
                                                                                className="text-danger text-decoration-none d-flex align-items-center"
                                                                                style={{ fontSize: '14px' }}
                                                                            >
                                                                                <span className="material-icons-outlined text-muted mr-2" style={{ fontSize: '20px' }}>
                                                                                    description
                                                                                </span>
                                                                                <i className="fas fa-file-pdf mr-1"></i> View Document
                                                                            </a>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {room?.room_description && (
                                                                <div className="mt-4 pt-3" style={{ borderTop: '1px solid #f0f0f0' }}>
                                                                    <div className="d-flex align-items-start mb-2">
                                                                        <span className="material-icons-outlined text-muted mr-2" style={{ fontSize: '20px' }}>
                                                                            description
                                                                        </span>
                                                                        <small className="text-muted text-bold">Description</small>
                                                                    </div>
                                                                    <div style={{ fontSize: '14px', lineHeight: '1.6', color: '#555' }}>
                                                                        {String(room?.room_description).length > 200
                                                                            ? <>
                                                                                {String(room?.room_description).substring(0, !showMore ? 197 : room?.room_description.length)}
                                                                                {!showMore && '...'}
                                                                                <Link 
                                                                                    to="" 
                                                                                    onClick={(e) => {
                                                                                        e.preventDefault();
                                                                                        setShowMore(!showMore);
                                                                                    }} 
                                                                                    className="ml-2 text-primary text-decoration-none"
                                                                                    style={{ fontSize: '13px' }}
                                                                                >
                                                                                    {showMore ? 'Read less' : 'Read more'}
                                                                                </Link>
                                                                            </> 
                                                                            : room?.room_description
                                                                        }
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-xl-4 col-md-4 col-12 pt-2">
                                        <div className="d-none d-md-block h-100">
                                            <div className="card border shadow-sm rounded-0 h-100">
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

                                                <div className="card-body pb-0 p-0">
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

                                        {showMobileNotification && (
                                            <div className="d-block d-md-none">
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
                                    </div>
                                </div>

                                <div className="row mt-3">
                                    <div className="col-12">
                                        {tenant_invoices ?
                                            <div className="card border shadow-sm rounded">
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
                                                                : <div className="text-center py-4 text-muted">No dormitory invoices yet.</div>
                                                    }
                                                </div>
                                            </div>
                                            : <div className="text-center py-4 text-muted">--NO INVOICE--</div>}
                                    </div>
                                </div>
                            </>
                    }
                </div >
            </section >
        </>
    )
}

export const AlertBox = ({ type = 'info', icon, title, message, color = '#0078d4', bgColor }) => (
    <div className={`alert alert-${type} border-0 shadow-sm mb-3`} style={{ backgroundColor: bgColor, borderLeft: `3px solid ${color}`, padding: '0.75rem 1rem' }}>
        <div className="row align-items-center">
            <div className="col-auto">
            </div>
            <div className="col" style={{ fontSize: '14px', lineHeight: '1.5', color: 'black' }}>
                <strong className="d-block mb-1" style={{ fontSize: '13px' }}>
                    <span className={`fas fa-${icon} mr-1`} style={{ fontSize: '18px', color }}></span>
                    {title}
                </strong>
                {message}
            </div>
        </div>
    </div>
);

export default TViewDormitory;
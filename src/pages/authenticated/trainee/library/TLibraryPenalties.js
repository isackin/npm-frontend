import axios from "axios";
import { useEffect, useState } from "react";
import { useMediaQuery } from 'react-responsive';
import { Link, useNavigate } from "react-router-dom";
import useDateFormat from "../../../../hooks/useDateFormat";
import useGetToken from "../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import NoDataFound from "../../components/NoDataFound";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
import TablePaginationTemplate from './../../components/TablePaginationTemplate';
import PaymentModal from "./components/PaymentModal";

const TLibraryPenalties = () => {
    const [loading, setLoading] = useState(true);
    const { formatDateToReadable, countDays } = useDateFormat();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedTrainings, setSelectedTrainings] = useState([]);
    const [penalty, setPenalty] = useState([]);

    const [penaltyId, setPenaltyId] = useState();
    const [penaltyData, setPenaltyData] = useState();
    const [selectedPenalty, setSelectedPenalty] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);

    const GetRequests = async (isInitialLoad) => {
        try {
            setLoading(isInitialLoad);
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/invoices/view/penalties`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.status === 200) {
                const penaltyData = response.data.data || [];
                setPenalty(penaltyData);
                setPenaltyData(penaltyData);

                // if (penaltyData.length > 0 && !selectedPenalty) {
                //     setSelectedPenalty(penaltyData[0]);
                // }
            }
        } catch (error) {
            console.log(error);
            setPenalty([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        GetRequests(true);
    }, []);

    const isMobile = useMediaQuery({ maxWidth: 768 });

    const [showMobileInvoice, setShowMobileInvoice] = useState(false);

    const handleSelectPenalty = (penaltyItem) => {
        if (selectedPenalty?.inv_trace_number === penaltyItem.inv_trace_number) {
            if (isMobile) {
                setSelectedPenalty(penaltyItem);
            } else {
                setSelectedPenalty(null);
            }
        } else {
            setSelectedPenalty(penaltyItem);

        }
        if (isMobile) {
            setShowMobileInvoice(true);
        }
    };

    const getStatusBadge = (status) => {
        switch (status?.toUpperCase()) {
            case 'EXPIRED':
                return 'badge-danger';
            default:
                return 'badge-info';
        }
    };

    return (
        <>
            <section className="content border-0">
                <div className="container-fluid border-0">
                    {
                        loading
                            ? <SkeletonLoader onViewMode="update" />
                            : Array.isArray(penalty) && penalty.length > 0
                                ?
                                <>
                                    <div className='pt-3'>
                                        <AlertBox
                                            type="warning"
                                            bgColor="#fff3cd"
                                            icon="exclamation-triangle"
                                            title="Important: Overdue Book Penalties"
                                            message="Failure to return books by the specified due date incurs daily late fees. These penalties accumulate until the book is returned. Multiple overdue incidents may lead to suspension of your borrowing privileges."
                                        />
                                    </div>
                                    <div className="row g-5">
                                        <div

                                            className={`col-md-${selectedPenalty === null ? '12' : '8'} col-xl-${selectedPenalty === null ? '12' : isMobile ? '12' : '8'}  ${isMobile && showMobileInvoice ? 'd-none' : ''}`}>
                                            <div className="row">
                                                {penalty.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((data, index) => (
                                                    <div key={data.inv_trace_number} className={`col-xl-${selectedPenalty === null ? '6' : '12'} pb-3`}
                                                        style={{
                                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                                                        }}
                                                    >
                                                        <div
                                                            className={`border h-100 ${selectedPenalty?.inv_trace_number === data.inv_trace_number ? 'border-primary border-5 bg-light' : 'bg-white'}`}
                                                            style={{
                                                                borderRadius: "4px",
                                                                overflow: "hidden",
                                                                transition: "all 0.3s ease",
                                                                height: "100%",
                                                                display: "flex",
                                                                flexDirection: "column",
                                                                cursor: "pointer",
                                                                boxShadow: selectedPenalty?.inv_trace_number === data.inv_trace_number ? "0 12px 20px rgba(0,0,0,0.12)" : "none"
                                                            }}
                                                            onMouseEnter={(e) => {
                                                                e.currentTarget.style.transform = "translateY(-6px)";
                                                                e.currentTarget.style.boxShadow = "0 12px 20px rgba(0,0,0,0.12)";
                                                            }}
                                                            onMouseLeave={(e) => {
                                                                e.currentTarget.style.transform = "translateY(0)";
                                                                e.currentTarget.style.boxShadow = "none";
                                                            }}

                                                            onClick={() => handleSelectPenalty(data)}
                                                        >
                                                            <Link
                                                                className="text-decoration-none text-dark d-flex flex-column h-100"
                                                            // to={`/welcome/trainee/library/view-penalty/${data?.over_due_book[0]?.book_ui}`}
                                                            >
                                                                <div className="card-body pt-4 pl-4 pr-4 pb-0 flex-grow-1 d-flex flex-column">
                                                                    <div className="d-flex justify-content-between align-items-start mb-1">
                                                                        <div className="d-flex align-items-center">
                                                                            <div>
                                                                                <div className="d-flex align-items-center">
                                                                                    <span className="material-icons-outlined text-primary" style={{ fontSize: '18px' }}>
                                                                                        receipt_long
                                                                                    </span>
                                                                                    <h6 className="fw-bold mb-0">
                                                                                        {data?.request_trace_number || '--'}
                                                                                    </h6>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                        <div>
                                                                            <span
                                                                                className={`badge 
                                                                                ${data?.inv_status === 'PENDING' ? 'badge-danger'
                                                                                        : data?.inv_status === 'VERIFICATION' ? 'badge-info'
                                                                                            : 'badge-success'}`}
                                                                                style={{ fontSize: '12px', padding: '6px 10px' }}>
                                                                                {data?.inv_status || '--'}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                    <div className="mb-3 flex-grow-1">
                                                                        <div className="row ">
                                                                            <div className="col-12">
                                                                                <div className="d-flex align-items-center">
                                                                                    <span className="material-icons-outlined me-2 text-secondary mt-1">
                                                                                        info
                                                                                    </span>
                                                                                    <div className={`small ml-1 ${isMobile ? 'text-truncate' : ''}`}>
                                                                                        {data.inv_details || 'No details provided'}
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </Link>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <TablePaginationTemplate
                                                dataset={penalty}
                                                rowsPerPage={rowsPerPage}
                                                rowsPerPageOptions={[12, 24, 36, 50]}
                                                page={page}
                                                labelRowsPerPage={"Books per page:"}
                                                callbackFunction={(e) => {
                                                    setRowsPerPage(e.rows);
                                                    setPage(e.page);
                                                }}
                                            />
                                        </div>

                                        <div
                                            style={{
                                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            }}
                                            className={`col-xl-4 col-md-4 col-12 ${(isMobile && !showMobileInvoice) ? 'd-none' : (!isMobile && selectedPenalty) === null && 'd-none'} `}
                                        >
                                            <div className="sticky-top" style={{ top: '20px' }}>
                                                <div className="border rounded p-4 bg-white shadow-sm">
                                                    {isMobile && showMobileInvoice && (
                                                        <button
                                                            type="button"
                                                            className="btn btn-link p-0 mb-3 d-inline-flex align-items-center"
                                                            onClick={() => setShowMobileInvoice(false)}
                                                        >
                                                            <i className="fas fa-arrow-left mr-2"></i>
                                                            Back to list
                                                        </button>
                                                    )}

                                                    <h6 className="fw-bold mb-4 pb-2 border-bottom">
                                                        Invoice Details
                                                    </h6>

                                                    {selectedPenalty ? (
                                                        <>
                                                            <div className="mb-4">
                                                                <div className="d-flex justify-content-between align-items-center mb-2">
                                                                    <small className="text-muted">Invoice Status</small>
                                                                    <span className={`badge badge-danger px-3 py-1`}>
                                                                        {selectedPenalty.inv_status || '--'}
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            <div className="mb-4">
                                                                <small className="text-muted d-block mb-1">Trace Number</small>
                                                                <div className="d-flex align-items-center">
                                                                    <span className="material-icons-outlined mr-2 text-secondary">
                                                                        fingerprint
                                                                    </span>
                                                                    <div className="fw-semibold text-truncate">
                                                                        {selectedPenalty.inv_trace_number || '--'}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="col-xl-12 mb-3">
                                                                <small className="text-muted d-block mb-1" style={{ fontSize: '0.8rem' }}>
                                                                    Book Details
                                                                </small>
                                                                {selectedPenalty?.over_due_book.map((data, index) => {
                                                                    return <> <div className="d-flex align-items-center">
                                                                        <span className="material-icons-outlined text-muted mr-1" style={{ fontSize: isMobile ? '12px' : '16px' }}>category</span>
                                                                        <div className="small fw-medium">
                                                                            <span>{data?.book_title}</span>
                                                                        </div>
                                                                    </div>
                                                                        <div className="d-flex align-items-center mb-1 border-bottom">
                                                                            <span className="material-icons-outlined mr-2 text-muted" style={{ fontSize: '18px' }}>
                                                                                calendar_today
                                                                            </span>
                                                                            {formatDateToReadable(data?.book_req_from)} - <span className='text-danger ml-1'>{formatDateToReadable(data?.book_req_to)}</span>
                                                                        </div>
                                                                    </>
                                                                })}
                                                            </div>
                                                            <div className={`mb-3 flex-grow-1 ${!isMobile ? 'd-none' : ''} `}>
                                                                <div className="row ">
                                                                    <div className="col-12">
                                                                        <div className="d-flex align-items-center">
                                                                            <div className="small ml-1">
                                                                                {selectedPenalty.inv_details || 'No details provided'}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>


                                                            <div className="mb-4">
                                                                <small className="text-muted d-block mb-1">Penalty Amount</small>

                                                                <div className="d-flex align-items-center">
                                                                    <span className="material-icons-outlined me-2 text-secondary">
                                                                        payments
                                                                    </span>
                                                                    <div className="fw-bold fs-5 ml-1 text-truncate flex-grow-1" style={{ maxWidth: '100%' }}>
                                                                        ₱{Number(selectedPenalty.inv_amount).toLocaleString('en-US', {
                                                                            minimumFractionDigits: 2,
                                                                            maximumFractionDigits: 2
                                                                        })}
                                                                    </div>
                                                                </div>

                                                                {selectedPenalty.inv_status === 'PENDING' &&
                                                                    <div className="mt-3 d-flex align-items-end justify-content-end">
                                                                        <button
                                                                            data-toggle='modal'
                                                                            data-target={`#payment_modal_${0}`}
                                                                            onClick={() => {
                                                                                setSelectedPenalty(selectedPenalty);
                                                                                setIsModalOpen(true);
                                                                            }}
                                                                            className="btn btn-primary btn-sm">
                                                                            <div className="d-flex align-items-center">
                                                                                <span className="material-icons-outlined mr-1" style={{ fontSize: '16px' }}>
                                                                                    credit_card
                                                                                </span>
                                                                                <span>Pay Now</span>
                                                                            </div>
                                                                        </button>
                                                                    </div>
                                                                }
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <div className="text-center py-5">
                                                            <span className="material-icons-outlined text-muted mb-3" style={{ fontSize: '48px' }}>
                                                                receipt
                                                            </span>
                                                            <p className="text-muted">Select a penalty to view invoice details</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </>
                                : <NoDataFound message="No book request yet." />
                    }
                </div>
                <PaymentModal
                    id={0}
                    penalty={selectedPenalty}
                    callbackFunction={() => { GetRequests(false); setIsModalOpen(false); }}
                />
            </section>
        </>
    )
}

export const AlertBox = ({ type = 'info', icon, title, message, color = '#0078d4', bgColor }) => (
    <div className={`alert alert-${type} border-0 shadow-sm mb-3`} style={{ backgroundColor: bgColor, borderLeft: `3px solid ${color}`, padding: '0.75rem 1rem' }}>
        <div className="row align-items-center">
            <div className="col-auto">
                <span className={`fas fa-${icon}`} style={{ fontSize: '18px', color }}></span>
            </div>
            <div className="col" style={{ fontSize: '14px', lineHeight: '1.5', color: 'black' }}>
                <strong className="d-block mb-1" style={{ fontSize: '13px' }}>{title}</strong>
                {message}
            </div>
        </div>
    </div>
);

export default TLibraryPenalties;

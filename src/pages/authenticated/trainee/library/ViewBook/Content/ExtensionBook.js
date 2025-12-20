import { Button } from "@mui/material";
import axios from "axios";
import { useEffect, useState } from "react";
import { useMediaQuery } from 'react-responsive';
import { Link, useNavigate } from 'react-router-dom';
import useDateFormat from '../../../../../../hooks/useDateFormat';
import useGetToken from '../../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import NoDataFound from '../../../../components/NoDataFound';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import TablePaginationTemplate from '../../../../components/TablePaginationTemplate';
import ModalViewExtensionRequest from "./Modal/ModalViewExtensionRequest";
import RequestForExtensionModal from "./Modal/RequestForExtensionModal";



const ExtensionBook = ({ type, id }) => {
    const [loading, setLoading] = useState(true);
    const [loadingreq, setLoadingreq] = useState(true);
    const navigate = useNavigate();
    const [bookReservation, setBookReservation] = useState([]);
    const [availableBooks, setAvailableBooks] = useState([]);
    const { url, urlWithoutToken } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable } = useDateFormat();

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);


    const GetRequests = async (isInitialLoad) => {
        try {
            setLoadingreq(isInitialLoad);
            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/libraries/requests/extension`, {
                'type': type,
                'trace_number': id
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.status === 200) {
                setBookReservation(response.data.data);
            }
        } catch (error) {
            if (error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            await GetAvailableBooks();
            setLoadingreq(false);
        }
    }

    const GetAvailableBooks = async () => {
        try {
            setLoading(true);
            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/libraries/requests/available_extension`, {
                traceNumber: id
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.status === 200) {
                setAvailableBooks(response.data.data);
            }

        } catch (error) {
            if (error?.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        GetRequests(true);
        return () => { };
    }, []);

    const isMobile = useMediaQuery({ maxWidth: 768 });
    const isLaptop = useMediaQuery({ maxWidth: 1024 });
    const maxVisible = isMobile ? 2 : 4;
    const [modalIndex, setModalIndex] = useState(null);
    const [ids, setIds] = useState([]);


    return (
        <>
            <section className="content border-0">
                <div className="container-fluid border-0">
                    <div className="p-2">



                    </div>
                    {
                        loading
                            ? <SkeletonLoader onViewMode="update" />
                            : <> <Button
                                className="mb-3"
                                size="small"
                                color="primary"
                                variant="contained"
                                data-toggle="modal"
                                disabled={availableBooks.length <= 0}
                                data-target={`#RequestForExtensionModal_${id}`}
                                onClick={(e) => {
                                    setModalIndex(1);
                                    e.preventDefault();
                                }}
                            >
                                {availableBooks.length <= 0 ? 'No Available Books' : 'Request For Extension'}
                            </Button>
                                {modalIndex === 1 &&
                                    <RequestForExtensionModal
                                        id={ids}
                                        callbackFunction={() => {
                                            GetRequests(false);
                                        }}
                                    />
                                }

                                {
                                    Array.isArray(bookReservation) && bookReservation.length > 0
                                        ?
                                        <>
                                            <div className="row g-5">
                                                {bookReservation.slice((page * rowsPerPage), ((page * rowsPerPage) + rowsPerPage)).map((request, index) => {
                                                    const maxVisible = isMobile ? 2 : 4;

                                                    return (
                                                        <div
                                                            data-toggle='modal' data-target={`#ModalViewExtensionRequest_${request?.ext_req_id}`}

                                                            className='col-xl-6' key={request.ext_req_id}>
                                                            <ModalViewExtensionRequest
                                                                id={request?.ext_req_id}
                                                                data={request}
                                                                callbackFunction={() => {
                                                                    GetRequests(false);
                                                                }}
                                                            />
                                                            <div className="h-100 border-0 shadow-sm mb-0">
                                                                <div
                                                                    className="card h-100 mb-0 border-0"
                                                                    style={{
                                                                        borderRadius: '2px',
                                                                        transition: 'all 0.3s',
                                                                        position: 'relative',
                                                                        overflow: 'hidden'
                                                                    }}
                                                                >
                                                                    <div
                                                                        className="card-body pt-4"
                                                                        style={{ cursor: 'pointer' }}
                                                                    >
                                                                        <div className="d-flex align-items-center">
                                                                            <div className="flex-shrink-0">
                                                                                {request.ext_books && request.ext_books.length > 0 ? (
                                                                                    <div className="position-relative"
                                                                                        style={{
                                                                                            width: '65px',
                                                                                            height: '90px',
                                                                                            borderRadius: '6px',
                                                                                            overflow: 'hidden',
                                                                                            backgroundColor: '#f8f9fa'
                                                                                        }}>
                                                                                        <Link target="_blank"
                                                                                            to={`${urlWithoutToken}/book-uploaded-files/image/${request.ext_books[0].book_photo || 'default.png'}`}
                                                                                            onClick={(e) => e.stopPropagation()}
                                                                                        >
                                                                                            <img
                                                                                                src={`${urlWithoutToken}/book-uploaded-files/image/${request.ext_books[0].book_photo || 'default.png'}`}
                                                                                                alt={request.ext_books.book_title || 'Book cover'}
                                                                                                className="w-100 h-100"
                                                                                                style={{
                                                                                                    objectFit: 'cover',
                                                                                                    cursor: 'pointer'
                                                                                                }}
                                                                                            />
                                                                                        </Link>

                                                                                        {request.ext_books.length > maxVisible && (
                                                                                            <div className="position-absolute d-flex align-items-center justify-content-center"
                                                                                                style={{
                                                                                                    top: 0,
                                                                                                    left: 0,
                                                                                                    width: '100%',
                                                                                                    height: '100%',
                                                                                                    backgroundColor: 'rgba(0,0,0,0.7)',
                                                                                                    color: 'white',
                                                                                                    fontSize: '14px',
                                                                                                    fontWeight: '600',
                                                                                                    borderRadius: '4px'
                                                                                                }}>
                                                                                                +{request.ext_books.length - 1} more
                                                                                            </div>
                                                                                        )}

                                                                                        {request.ext_books.length > 1 && request.ext_books.length <= maxVisible && (
                                                                                            <div className="position-absolute d-flex align-items-center justify-content-center"
                                                                                                style={{
                                                                                                    top: '4px',
                                                                                                    right: '4px',
                                                                                                    width: '20px',
                                                                                                    height: '20px',
                                                                                                    backgroundColor: 'rgba(0,0,0,0.8)',
                                                                                                    color: 'white',
                                                                                                    fontSize: '10px',
                                                                                                    fontWeight: '600',
                                                                                                    borderRadius: '50%'
                                                                                                }}>
                                                                                                +{request.ext_books.length - 1}
                                                                                            </div>
                                                                                        )}
                                                                                    </div>
                                                                                ) : (
                                                                                    <div className="position-relative d-flex align-items-center justify-content-center"
                                                                                        style={{
                                                                                            width: '65px',
                                                                                            height: '90px',
                                                                                            borderRadius: '6px',
                                                                                            backgroundColor: '#f8f9fa',
                                                                                            border: '1px dashed #dee2e6'
                                                                                        }}>
                                                                                        <span className="material-icons-outlined text-muted">
                                                                                            book
                                                                                        </span>
                                                                                        <small className="text-muted position-absolute" style={{ bottom: '4px', fontSize: '10px' }}>
                                                                                            No books
                                                                                        </small>
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                            <div className="p-2"></div>
                                                                            <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                                                                <div className="h6 mb-1 fw-semibold text-truncate">
                                                                                    <div className='d-flex align-items-center pt-3'>
                                                                                        <span className="material-icons-outlined mr-2" style={{ fontSize: '20px' }}>
                                                                                            receipt_long
                                                                                        </span>
                                                                                        <span className='text-bold'>
                                                                                            <span className='mr-2'>{request?.book_res_trace_number || '--'}</span>
                                                                                            <span className='material-icons-outlined text-primary' style={{ fontSize: '14px' }}>{request?.book_res_type === "ONLINE" ? 'wifi' : 'directions_walk'}</span>
                                                                                        </span>
                                                                                    </div>
                                                                                </div>
                                                                                <div className="text-muted small text-truncate">
                                                                                    {request?.ext_purpose || 'No description'}
                                                                                </div>
                                                                                <div className="text-muted small text-truncate">
                                                                                    Requested at: <span className='pr-2 text-bold'>{formatDateToReadable(request?.create_at)}</span>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <TablePaginationTemplate
                                                dataset={bookReservation}
                                                rowsPerPage={rowsPerPage}
                                                rowsPerPageOptions={[12, 24, 36, 50]}
                                                page={page}
                                                labelRowsPerPage={"Request per page:"}
                                                callbackFunction={(e) => {
                                                    setRowsPerPage(e.rows);
                                                    setPage(e.page);
                                                }}
                                            />

                                        </>
                                        : <NoDataFound message="No book request yet." />}</>
                    }
                </div >
            </section >
        </>
    )
}

export default ExtensionBook;


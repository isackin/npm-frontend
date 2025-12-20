import SearchIcon from '@mui/icons-material/Search';
import { Menu, MenuItem, TextField } from '@mui/material';
import InputAdornment from '@mui/material/InputAdornment';
import axios from "axios";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useMediaQuery } from 'react-responsive';
import { Link, useNavigate, useParams } from "react-router-dom";
import useDateFormat from "../../../../hooks/useDateFormat";
import useGetToken from "../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import NoDataFound from "../../components/NoDataFound";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
// import CsmModal from './components/CsmModal';
import TablePaginationTemplate from './../../components/TablePaginationTemplate';
import TModalCancelRequest from "./components/TModalCancelRequest";
import TModalExtension from './components/TModalExtend';
import TModalViewRequest from "./components/TModalViewRequest";
import CsmModal from '../component/CsmModal';


const TLibraryExtension = () => {
    const { transaction_number } = useParams();
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    const [bookReservation, setBookReservation] = useState([]);
    const { url, urlWithoutToken } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable } = useDateFormat();
    const [pagination, setPagination] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedTrainings, setSelectedTrainings] = useState([]);

    const [request_id, setRequest_id] = useState();
    const [dataRequest, setDataRequest] = useState();
    const [modalIndex, setModalIndex] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);

    const GetRequests = async (isInitialLoad, page = 1) => {
        try {
            setLoading(isInitialLoad);
            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/libraries/requests/extension`, {
                traceNumber: transaction_number
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.status === 200) {
                setBookReservation(response.data.data || []);
                setPagination(response.data);
                setCurrentPage(response.data.meta?.current_page || page);
            }

        } catch (error) {
            return console.log(error);
            setBookReservation([]);

            if (error?.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            console.log("Pre Entered");
            GetAvailableBooks();
        }
    }

    const GetAvailableBooks = async () => {
        try {
            console.log("Entered");
            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/libraries/requests/available_extension`, {
                traceNumber: transaction_number
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            console.log(response.data);

            // if (response.status === 200) {
            //     setBookReservation(response.data.data || []);
            //     setPagination(response.data);
            //     setCurrentPage(response.data.meta?.current_page || page);
            // }

        } catch (error) {
            return console.log(error);
            setBookReservation([]);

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

    // useEffect(() => {
    //     if (!isModalOpen) {
    //         const interval = setInterval(() => GetRequests(false), 2000);
    //         return () => clearInterval(interval);
    //     }
    // }, [isModalOpen]);

    const filteredBooks = useMemo(() => {
        let result = Array.isArray(bookReservation) ? bookReservation : [];


        if (searchTerm.trim()) {
            result = result.filter(book => {
                const firstBook = book?.requested_books;

                return (
                    firstBook.some((data) => {
                        return (data?.book_author || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (data?.book_genre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (data?.book_isbn || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (data?.book_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (data?.book_publication_year || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (data?.book_bibliography || '').toLowerCase().includes(searchTerm.toLowerCase());
                    }) ||
                    dayjs(book.request_to_date).diff(book.request_from_date, "day").toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (formatDateToReadable(book?.request_from_date) || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (formatDateToReadable(book?.request_to_date) || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (book?.request_purpose || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (book?.request_status || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (book?.request_trace_number || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (book?.request_type || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (String(book?.request_id) || '').toLowerCase().includes(searchTerm.toLowerCase())
                );
            });
        }

        if (selectedCategories.length > 0) {
            result = result.filter(book =>
                selectedCategories.includes(book?.book_genre)
            );
        }

        if (selectedTrainings.length > 0) {
            result = result.filter(book =>
                selectedTrainings.includes(book?.book_author)
            );
        }

        return result;
    }, [bookReservation, searchTerm, selectedCategories, selectedTrainings]);

    const handleSearch = (event) => {
        setSearchTerm(event.target.value);
    };
    const handlePageChange = (event, page) => {
        setCurrentPage(page);
        GetRequests(false, page);
    };



    const isMobile = useMediaQuery({ maxWidth: 768 });
    const isLaptop = useMediaQuery({ maxWidth: 1024 });
    const maxVisible = isMobile ? 2 : 4;

    const [activeMenuId, setActiveMenuId] = useState(null);
    const [anchorEl, setAnchorEl] = useState(null);

    const handleClick = (event, bookId) => {
        setAnchorEl(event.currentTarget);
        setActiveMenuId(bookId);
    };

    const handleClose = () => {
        setAnchorEl(null);
        setActiveMenuId(null);
    };
    return (
        <>

            {modalIndex === 1 &&
                <TModalCancelRequest
                    id={[request_id]}
                    data={dataRequest}
                    dataReference={dataRequest}
                    callbackFunction={(e) => {
                        GetRequests(e);
                        setRequest_id(null);
                        setDataRequest(null);
                        setIsModalOpen(false);
                        setModalIndex(null);
                    }}
                    from="TABLE"
                />
            }
            {modalIndex === 2 &&
                <TModalViewRequest
                    id={request_id}
                    data={dataRequest}
                    dataReference={dataRequest}
                    callbackFunction={(e) => {
                        setRequest_id(null);
                        setDataRequest(null);
                        setIsModalOpen(false);
                        setModalIndex(null);
                    }}
                    from="TABLE"
                />
            }
            {modalIndex === 3 &&
                <CsmModal
                    id={request_id}
                    service="library"
                    callbackFunction={(e) => {
                        GetRequests(false);
                        setRequest_id(null);
                        setDataRequest(null);
                        setIsModalOpen(false);
                        setModalIndex(null);
                    }}
                />
            }
            {modalIndex === 4 &&
                <TModalExtension
                    id={request_id}
                    data={dataRequest}
                    callbackFunction={(e) => {
                        GetRequests(false);
                        setRequest_id(null);
                        setDataRequest(null);
                        setDataRequest(null);
                    }}
                />
            }

            <section className="content border-0">
                <div className="container-fluid border-0">
                    {
                        loading
                            ? <SkeletonLoader onViewMode="update" />
                            : Array.isArray(bookReservation) && bookReservation.length > 0
                                ?
                                <>
                                    <div className="row align-items-center mb-2">
                                        <div className="col-xl-12 mb-1">
                                            <TextField
                                                size="small"
                                                fullWidth
                                                placeholder="Search something"
                                                variant="outlined"
                                                value={searchTerm}
                                                onChange={handleSearch}
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <SearchIcon />
                                                        </InputAdornment>
                                                    ),
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className="row g-5">
                                        {filteredBooks.slice((page * rowsPerPage), ((page * rowsPerPage) + rowsPerPage)).map((request, index) => {

                                            const filteredRequest = {
                                                ...request,
                                                requested_books: (request.requested_books || []).filter((book) =>
                                                    ["RECEIVED"].includes(book.book_status)
                                                )
                                            };
                                            const isMenuOpen = activeMenuId === request.request_id && Boolean(anchorEl);
                                            const maxVisible = isMobile ? 2 : 4;

                                            return (
                                                <div className='col-xl-6 pb-2' key={request.request_id}>
                                                    <div className="card h-100 border-0 shadow-sm mb-0">
                                                        <div
                                                            className="card h-100 mb-0 border-0"
                                                            style={{
                                                                borderRadius: '2px',
                                                                transition: 'all 0.3s',
                                                                position: 'relative',
                                                                overflow: 'hidden'
                                                            }}
                                                        >
                                                            {request?.request_status !== "COMPLETED" &&
                                                                <div className="position-absolute d-flex align-items-center" style={{ top: '10px', right: '10px', zIndex: 10 }}>

                                                                    <button
                                                                        id={request.request_id}
                                                                        className="btn btn-sm btn-light rounded-circle p-1"
                                                                        style={{
                                                                            width: '32px',
                                                                            height: '32px',
                                                                            display: 'flex',
                                                                            alignItems: 'center',
                                                                            justifyContent: 'center'
                                                                        }}
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleClick(e, request.request_id);
                                                                        }}
                                                                        aria-controls={isMenuOpen ? `menu-${request.request_id}` : undefined}
                                                                        aria-haspopup="true"
                                                                        aria-expanded={isMenuOpen ? 'true' : undefined}
                                                                    >
                                                                        <span className="material-icons-outlined" style={{ fontSize: '18px' }}>
                                                                            more_vert
                                                                        </span>
                                                                    </button>

                                                                    <Menu
                                                                        id={`menu-${request?.request_id}`}
                                                                        anchorEl={isMenuOpen ? anchorEl : null}
                                                                        open={isMenuOpen}
                                                                        onClose={handleClose}
                                                                    >
                                                                        {(() => {
                                                                            if (!request || !Array.isArray(request?.requested_books) || request.requested_books.length === 0) {
                                                                                return false;
                                                                            }

                                                                            const isActive = request?.request_status === "ACTIVE";
                                                                            if (!isActive) return false;

                                                                            const receivedBooks = request.requested_books.filter(book =>
                                                                                book?.book_status === "RECEIVED"
                                                                            );

                                                                            if (receivedBooks.length === 0) return false;

                                                                            const today = dayjs();

                                                                            const eligibleBooks = receivedBooks.filter(book => {
                                                                                const bookFrom = dayjs(book?.book_from);
                                                                                const bookTo = dayjs(book?.book_to);

                                                                                if (!bookFrom.isValid() || !bookTo.isValid()) return false;

                                                                                const daysUntilExpiration = bookTo.diff(today, "day");
                                                                                if (daysUntilExpiration < 1) return false;

                                                                                const totalBookDays = bookTo.diff(bookFrom, "day");
                                                                                if (totalBookDays >= 12) return false;

                                                                                return true;
                                                                            });

                                                                            return eligibleBooks.length > 0;

                                                                        })() && (
                                                                                <MenuItem
                                                                                    data-toggle="modal"
                                                                                    data-target={`#extention_${request?.request_id}`}
                                                                                    onClick={() => {
                                                                                        setModalIndex(4);
                                                                                        setRequest_id(request?.request_id);
                                                                                        setDataRequest(filteredRequest);
                                                                                        setIsModalOpen(true);
                                                                                        setAnchorEl(null);
                                                                                        setActiveMenuId(null);
                                                                                    }}
                                                                                >
                                                                                    <span className="material-icons-outlined mr-2" style={{ fontSize: '18px' }}>
                                                                                        schedule
                                                                                    </span>
                                                                                    Extend
                                                                                </MenuItem>
                                                                            )}
                                                                        {request.requested_books.filter(book =>
                                                                            book?.book_status === "RECEIVED") &&
                                                                            <MenuItem
                                                                                color='error'
                                                                                data-toggle="modal"
                                                                                data-target={`#cancel_request_${request.request_id}`}
                                                                                onClick={() => {
                                                                                    setRequest_id(request?.request_id);
                                                                                    setDataRequest(request);
                                                                                    setIsModalOpen(true);
                                                                                    setModalIndex(1);
                                                                                    setAnchorEl(null);
                                                                                    setActiveMenuId(null);
                                                                                }}
                                                                            >
                                                                                <span className="material-icons-outlined mr-2" style={{ fontSize: '18px' }}>
                                                                                    cancel
                                                                                </span>
                                                                                Cancel
                                                                            </MenuItem>
                                                                        }
                                                                        {(request.request_status === "FOR CSM") && (
                                                                            <MenuItem
                                                                                onClick={() => {
                                                                                    setModalIndex(3)
                                                                                    setRequest_id(request?.request_id)
                                                                                }}
                                                                                data-toggle="modal"
                                                                                data-target={`#CSM_${request.request_id}`}
                                                                            >
                                                                                <span className="material-icons-outlined mr-2" style={{ fontSize: '18px' }}>
                                                                                    cancel
                                                                                </span>
                                                                                CSM Form
                                                                            </MenuItem>
                                                                        )}
                                                                    </Menu>
                                                                </div>
                                                            }

                                                            <div
                                                                className="card-body pt-4"
                                                                data-toggle="modal"
                                                                data-target={`#view_book_request_${request.request_id}`}
                                                                onClick={() => {
                                                                    setRequest_id(request.request_id);
                                                                    setDataRequest(request);
                                                                    setIsModalOpen(true);
                                                                    setModalIndex(2);
                                                                }}
                                                                style={{ cursor: 'pointer' }}
                                                            >
                                                                <div className="d-flex align-items-center">
                                                                    <div className="flex-shrink-0 me-3">
                                                                        {request.requested_books && request.requested_books.length > 0 ? (
                                                                            <div className="position-relative"
                                                                                style={{
                                                                                    width: '65px',
                                                                                    height: '90px',
                                                                                    borderRadius: '6px',
                                                                                    overflow: 'hidden',
                                                                                    backgroundColor: '#f8f9fa'
                                                                                }}>
                                                                                <Link target="_blank"
                                                                                    to={`${urlWithoutToken}/book-uploaded-files/image/${request.requested_books[0].book_photo || 'default.png'}`}
                                                                                    onClick={(e) => e.stopPropagation()}
                                                                                >
                                                                                    <img
                                                                                        src={`${urlWithoutToken}/book-uploaded-files/image/${request.requested_books[0].book_photo || 'default.png'}`}
                                                                                        alt={request.requested_books[0].book_name || 'Book cover'}
                                                                                        className="w-100 h-100"
                                                                                        style={{
                                                                                            objectFit: 'cover',
                                                                                            cursor: 'pointer'
                                                                                        }}
                                                                                    />
                                                                                </Link>

                                                                                {request.requested_books.length > maxVisible && (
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
                                                                                        +{request.requested_books.length - 1} more
                                                                                    </div>
                                                                                )}

                                                                                {request.requested_books.length > 1 && request.requested_books.length <= maxVisible && (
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
                                                                                        +{request.requested_books.length - 1}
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
                                                                                    <span className='mr-2'>{request?.request_trace_number || '--'}</span>
                                                                                    <span className='material-icons-outlined text-primary' style={{ fontSize: '14px' }}>{request?.request_type === "ONLINE" ? 'wifi' : 'directions_walk'}</span>
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                        <div className="text-muted small text-truncate">
                                                                            {request?.request_purpose || 'No description'}
                                                                        </div>
                                                                        <small className="text-muted small d-block mt-1">
                                                                            {dayjs().diff(request.request_to_date, "day") > 0 ? (
                                                                                <span className="badge bg-danger ml-2" style={{ fontSize: '10px' }}>
                                                                                    EXPIRED
                                                                                </span>
                                                                            ) : (
                                                                                <span className={`badge pb-1 ${request.request_status === "COMPLETED" ? "bg-success" :
                                                                                    request.request_status === "ACTIVE" ? "bg-primary" :
                                                                                        request.request_status === "PENDING" ? "bg-warning" :
                                                                                            "bg-secondary"
                                                                                    }`} style={{ fontSize: '10px' }}>
                                                                                    {request.request_status}
                                                                                </span>
                                                                            )}
                                                                        </small>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    {/* {pagination?.meta && (
                                        <div className="d-flex align-items-center justify-content-center mt-3">
                                            <Pagination
                                                page={currentPage}
                                                count={pagination.meta.last_page}
                                                onChange={handlePageChange}
                                                variant="outlined"
                                                shape="rounded"
                                            />
                                        </div>
                                    )} */}
                                    <TablePaginationTemplate
                                        dataset={filteredBooks}
                                        rowsPerPage={rowsPerPage}
                                        rowsPerPageOptions={[12, 24, 36, 50]}
                                        page={page}
                                        labelRowsPerPage={"Books per page:"}
                                        callbackFunction={(e) => {
                                            setRowsPerPage(e.rows);
                                            setPage(e.page);
                                        }}
                                    />

                                </>
                                : <NoDataFound message="No book request yet." />
                    }

                </div >
            </section >
        </>
    )
}

export default TLibraryExtension;

/* global $ */
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import QrCodeIcon from '@mui/icons-material/QrCode';
import SearchIcon from '@mui/icons-material/Search';
import { Button, Chip } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { useMediaQuery } from 'react-responsive';
import { Link, useNavigate } from "react-router-dom";
import useEchoBroadcast from "../../../../hooks/useEchoBroadCast";
import useGetToken from "../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import NoDataFound from "../../components/NoDataFound";
import PageName from "../../components/PageName";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
import TablePaginationTemplate from '../../components/TablePaginationTemplate';
import useShowToaster from './../../../../hooks/useShowToaster';
import QRScannerTemplate from './../../components/QRScannerTemplate/QRScannerTemplate';
import './components/library.css';
import TRequestBook from "./components/TRequestBook";
import LRBModalBookPolicies from '../../components/LRBModalBookPolicies';

const TLibraryRequestBook = () => {
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const [loading, setLoading] = useState(true);
    const [load, setLoad] = useState();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [books, setBooks] = useState([]);
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();

    const [isclicked, setIsclicked] = useState();
    const [errorCart, setErrorCart] = useState();
    const [success, setSuccess] = useState();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedTrainings, setSelectedTrainings] = useState([]);
    const { echoInstance } = useEchoBroadcast();
    const [pagination, setPagination] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);

    const [book_id, setBook_id] = useState([]);
    const [flag, setFlag] = useState();
    const [book_count, setBook_count] = useState();
    const [book_data, setBook_data] = useState(null);
    const [modalIndex, setModalIndex] = useState(null);
    const [filter, setFilter] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);

    const GetBooks = async (isInitialLoad, page = 1) => {
        try {
            setLoading(isInitialLoad);
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/libraries/get_all_books`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.status === 200) {
                setBooks(Array.isArray(response.data.data) ? response.data.data : []);
            }
        } catch (error) {
            console.log(error);
            setBooks([]);

            if (error?.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        GetBooks(true, 1);
        $('#book_policies_0').modal('show');
        return () => { };
    }, []);

    useEffect(() => {
        if (echoInstance) {
            const channelName = "initialize-library-updates";
            echoInstance.private(channelName).listen('BELibrary', (_) => !isModalOpen && GetBooks(false, currentPage));
            return () => echoInstance.leave(channelName);
        }
    }, [isModalOpen, currentPage, echoInstance]);

    const AddToCart = async (book_id) => {
        try {
            setLoad(book_id);
            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('book_id', book_id);

            const response = await axios.post(`${url}/libraries/add_book`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

        } catch (error) {
            setErrorCart(book_id);
            // return console.log(error);

            if (error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            setIsclicked(book_id);
            setSuccess(book_id);
            GetBooks(false);
        }
    }


    const handleCategoryFilter = (category) => {
        setSelectedCategories(prev =>
            prev.includes(category)
                ? prev.filter(cat => cat !== category)
                : [category]
        );
    };

    const handleTrainingFilter = (training) => {
        setSelectedTrainings(prev =>
            prev.includes(training)
                ? prev.filter(train => train !== training)
                : [...prev, training]
        );
    };

    const filteredBooks = useMemo(() => {
        let result = Array.isArray(books) ? books : [];

        if (searchTerm.trim()) {
            result = result.filter(book =>
                (book?.book_title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (book?.book_author || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (book?.book_genre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (book?.book_publication_year || '').toString().includes(searchTerm) ||
                book?.book_copies?.some(copy =>
                    copy?.unique_identifier?.toLowerCase().includes(searchTerm.toLowerCase())
                )
            );
        }

        if (selectedCategories.includes('ebook')) {
            result = result.filter(book => book?.book_pdf !== null);
        }

        if (selectedCategories.includes('book')) {
            result = result.filter(book => book?.book_count > 0);
        }

        if (selectedTrainings.includes('recommended')) {
            result = result.filter(book =>
                Array.isArray(book?.book_recommendation) &&
                book.book_recommendation.length > 0
            );
        }

        return result;
    }, [books, searchTerm, selectedCategories, selectedTrainings]);

    const handleSearch = (event) => {
        setSearchTerm(event.target.value);
    };



    const isMobile = useMediaQuery({ maxWidth: 768 });
    return (
        <>
            <PageName pageName={[
                {
                    'name': 'Library',
                    'last': false
                },
                {
                    'name': 'Request Book',
                    'last': true,
                    'url': '/welcome/trainee/library/request-book'
                }
            ]} />
            {modalIndex === 1 &&
                <TRequestBook
                    id={book_id}
                    ids={[book_id]}
                    flag={flag}
                    copies={book_count}
                    data={book_data}
                    callbackFunction={(e) => {
                        GetBooks(false);
                        setBook_count(null);
                        setBook_id(null);
                        setBook_data(null);
                        setIsModalOpen(false);
                    }}
                />
            }

            <LRBModalBookPolicies id={0} callbackFunction={() => { }} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border-0 elevation-0">
                                <div className="card-body p-1">

                                    {loading ?
                                        <SkeletonLoader onViewMode={'update'} />
                                        :
                                        <>
                                            <div className="row align-items-center mb-2">
                                                <div className="col-xl-11 col-lg-10 col-md-10 col-sm-10 col-10">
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
                                                            endAdornment: (
                                                                <InputAdornment position="end">
                                                                    <QrCodeIcon onClick={()=>{setModalIndex(2)}} data-toggle="modal" data-target="#qr_code_scanner_0" />
                                                                </InputAdornment>
                                                            )
                                                        }}
                                                    />
                                                    {modalIndex === 2 &&
                                                    <QRScannerTemplate
                                                        id={0}
                                                        callbackFunction={(e) => { setSearchTerm(e || ''); }}
                                                    />
                                                    }
                                                </div>
                                                <div className="col-xl-1 col-lg-2 col-md-2 col-sm-2 col-2 d-flex align-items-center">
                                                    <Link to="/welcome/trainee/library/request-book/cart">
                                                        <IconButton
                                                            onClick={() => {
                                                                setIsModalOpen(true)
                                                            }}
                                                            className="bg-primary">
                                                            <AddShoppingCartIcon fontSize="small" className="text-white" />
                                                        </IconButton>
                                                    </Link>
                                                </div>
                                            </div>
                                            <div className='p-2'>
                                                <Chip
                                                    label={<><i className="fas fa-solid fa-file-pdf mr-2 text-danger"></i>E-Book</>}
                                                    variant={selectedCategories.includes('ebook') ? "filled" : "outlined"}
                                                    color={selectedCategories.includes('ebook') ? "primary" : "default"}
                                                    className='mr-3'
                                                    onClick={() => handleCategoryFilter('ebook')}
                                                    clickable
                                                    style={{
                                                        backgroundColor: selectedCategories.includes('ebook') ? '#1976d2' : 'transparent',
                                                        color: selectedCategories.includes('ebook') ? 'white' : '#1976d2',
                                                        border: `1px solid ${selectedCategories.includes('ebook') ? '#1976d2' : '#ccc'}`
                                                    }}
                                                />
                                                <Chip
                                                    label={<><i className="fas fa-solid fa-book mr-2" style={{ color: selectedCategories.includes('book') ? 'white' : '#4caf50' }}></i>Book</>}
                                                    variant={selectedCategories.includes('book') ? "filled" : "outlined"}
                                                    color={selectedCategories.includes('book') ? "primary" : "default"}
                                                    className='mr-3'
                                                    onClick={() => handleCategoryFilter('book')}
                                                    clickable
                                                    style={{
                                                        backgroundColor: selectedCategories.includes('book') ? '#1976d2' : 'transparent',
                                                        color: selectedCategories.includes('book') ? 'white' : '#1976d2',
                                                        border: `1px solid ${selectedCategories.includes('book') ? '#1976d2' : '#ccc'}`
                                                    }}
                                                />

                                                <Chip
                                                    label={<><i className="fas fa-solid fa-medal mr-2" style={{ color: selectedTrainings.includes('recommended') ? 'white' : '#ff9800' }}></i>Recommended</>}
                                                    variant={selectedTrainings.includes('recommended') ? "filled" : "outlined"}
                                                    color={selectedTrainings.includes('recommended') ? "primary" : "default"}
                                                    onClick={() => handleTrainingFilter('recommended')}
                                                    clickable
                                                    style={{
                                                        backgroundColor: selectedTrainings.includes('recommended') ? '#1976d2' : 'transparent',
                                                        color: selectedTrainings.includes('recommended') ? 'white' : '#1976d2',
                                                        border: `1px solid ${selectedTrainings.includes('recommended') ? '#1976d2' : '#ccc'}`
                                                    }}
                                                />
                                            </div>
                                            <>
                                                <div className="row g-4 mt-2">
                                                    {Array.isArray(filteredBooks) && filteredBooks.length > 0 ? filteredBooks?.slice((page * rowsPerPage), ((page * rowsPerPage) + rowsPerPage)).map((book) => (
                                                        <div
                                                            data-toggle="tooltip"
                                                            data-placement="top"
                                                            title={`${book?.book_recommendation && book.book_recommendation.length > 0 ? "This Module is Recommended Based on your Training" : ""}`} key={book.book_id}
                                                            className="col-6 col-sm-6 col-md-6 col-lg-4 col-xl-3 mb-3 mt-3">
                                                            <div className="card h-100 border-0 shadow-md" style={{ borderRadius: '4px', overflow: 'hidden', transition: 'transform 0.2s, box-shadow 0.2s' }}
                                                                onMouseEnter={(e) => {
                                                                    e.currentTarget.style.transform = 'translateY(-4px)';
                                                                    e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)';
                                                                }}
                                                                onMouseLeave={(e) => {
                                                                    e.currentTarget.style.transform = 'translateY(0)';
                                                                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.12)';
                                                                }}>

                                                                <div className="position-relative" style={{ height: '280px', backgroundColor: '#f8f9fa' }}>
                                                                    <Link target="_blank" to={`${urlWithoutToken}/book-uploaded-files/image/${book?.book_photo || 'default.png'}`}>
                                                                        <img
                                                                            src={`${urlWithoutToken}/book-uploaded-files/image/${book?.book_photo || 'default.png'}`}
                                                                            alt={book?.book_title || 'Book cover'}
                                                                            className="w-100 h-100"
                                                                            style={{
                                                                                objectFit: 'cover',
                                                                                cursor: 'pointer'
                                                                            }}
                                                                        />
                                                                    </Link>

                                                                    {book?.book_flag === true && (
                                                                        <div className="position-absolute" style={{ bottom: '12px', left: '12px' }}>
                                                                            <Chip
                                                                                icon={<span className="material-icons-outlined" style={{ fontSize: '16px' }}>check_circle</span>}
                                                                                label="Already in Cart/Unavailable"
                                                                                size="small"
                                                                                color="error"
                                                                                style={{
                                                                                    fontWeight: '600',
                                                                                    fontSize: '11px'
                                                                                }}
                                                                            />
                                                                        </div>
                                                                    )}

                                                                    <div className="position-absolute" style={{ top: '12px', left: '12px' }}>
                                                                        <div className="position-relative d-inline-block">
                                                                            <Chip
                                                                                label={
                                                                                    <div className="d-flex align-items-center position-relative">
                                                                                        <span>
                                                                                            {book?.book_pdf !== null && book?.book_count <= 0 ? (
                                                                                                'PDF Only'
                                                                                            ) : book?.book_count > 0 ? (
                                                                                                `${book?.book_count ?? 0} Available`
                                                                                            ) : (
                                                                                                'Out of Stock'
                                                                                            )}
                                                                                        </span>

                                                                                        {book?.book_recommendation && book.book_recommendation.length > 0 && (
                                                                                            <span className="text-warning material-icons-outlined ml-2"
                                                                                                style={{ fontSize: '18px' }}>
                                                                                                workspace_premium
                                                                                            </span>
                                                                                        )}
                                                                                    </div>
                                                                                }
                                                                                size="small"
                                                                                color={
                                                                                    book?.book_count > 0
                                                                                        ? "success"
                                                                                        : book?.book_pdf !== null
                                                                                            ? "info"
                                                                                            : "error"
                                                                                }
                                                                                style={{
                                                                                    fontWeight: '600',
                                                                                    fontSize: '11px',
                                                                                    padding: '4px 8px'
                                                                                }}
                                                                            />
                                                                        </div>
                                                                    </div>


                                                                </div>

                                                                <div className="card-body d-flex flex-column" style={{ backgroundColor: '#ffffff' }}>
                                                                    <h6 className="card-title font-weight-bold mb-2"
                                                                        style={{
                                                                            fontSize: isMobile ? '12px' : '15px',
                                                                            lineHeight: '1.4',
                                                                            // height: '42px',
                                                                            overflow: 'hidden',
                                                                            display: '-webkit-box',
                                                                            WebkitLineClamp: 2,
                                                                            WebkitBoxOrient: 'vertical',
                                                                            color: '#202124'
                                                                        }}
                                                                        title={book?.book_title || '--'}>
                                                                        {book?.book_title || '--'}
                                                                    </h6>

                                                                    <div className="d-flex align-items-center mb-2">
                                                                        <span className="material-icons-outlined text-muted" style={{ fontSize: isMobile ? '12px' : '16px' }}>person_outline</span>
                                                                        <span className="text-truncate ml-2"
                                                                            style={{ fontSize: isMobile ? '12px' : '13px', color: '#5f6368' }}>
                                                                            {book?.book_author || '--'}
                                                                        </span>
                                                                    </div>

                                                                    <div className="d-flex align-items-center mb-2">
                                                                        <span className="material-icons-outlined text-muted" style={{ fontSize: isMobile ? '12px' : '16px' }}>category</span>
                                                                        <span className="text-truncate ml-2"
                                                                            style={{ fontSize: isMobile ? '12px' : '13px', color: '#5f6368' }}>
                                                                            {book?.book_genre || '--'}
                                                                        </span>
                                                                    </div>

                                                                    <p className="text-muted text-truncate mb-1"
                                                                        style={{
                                                                            fontSize: isMobile ? '10px' : '12px',
                                                                            lineHeight: '1.5',
                                                                            height: '20px',
                                                                            overflow: 'hidden',
                                                                            display: '-webkit-box',
                                                                            WebkitLineClamp: 3,
                                                                            WebkitBoxOrient: 'vertical'
                                                                        }}>
                                                                        {book?.book_description || '--'}
                                                                    </p>

                                                                    <div className="mt-auto pt-1" style={{ borderTop: '1px solid #e8eaed' }}>
                                                                        <div className="row no-gutters">
                                                                            <div className="col-auto">
                                                                                <IconButton
                                                                                    color="primary"
                                                                                    disabled={(book?.book_flag === true || load === book?.book_id || (book.book_pdf === null && book?.book_count === 0))}
                                                                                    onClick={() => {
                                                                                        setBook_id([book?.book_id]);
                                                                                        AddToCart(book?.book_id);
                                                                                    }}
                                                                                    style={{
                                                                                        borderRadius: '8px',
                                                                                        border: '1px solid #dadce0',
                                                                                        width: isMobile ? '30px' : '40px',
                                                                                        height: isMobile ? '30px' : '40px'
                                                                                    }}
                                                                                >
                                                                                    {isclicked === book?.book_id ? (
                                                                                        success === book?.book_id ? (
                                                                                            <span className="material-icons-outlined text-success" style={{ fontSize: isMobile ? '12px' : '20px' }}>check_circle</span>
                                                                                        ) : errorCart === book?.book_id ? (
                                                                                            <span className="material-icons-outlined text-danger" style={{ fontSize: isMobile ? '12px' : '20px' }}>error</span>
                                                                                        ) : null
                                                                                    ) : load === book?.book_id ? (
                                                                                        <span className="material-icons-outlined" style={{ fontSize: isMobile ? '12px' : '20px' }}>hourglass_empty</span>
                                                                                    ) : book?.book_flag === false ? (
                                                                                        <span className="material-icons-outlined" style={{ fontSize: isMobile ? '12px' : '20px' }}>add_shopping_cart</span>
                                                                                    ) : (
                                                                                        <span className="material-icons-outlined text-secondary" style={{ fontSize: isMobile ? '12px' : '20px' }}>shopping_cart</span>
                                                                                    )}
                                                                                </IconButton>
                                                                            </div>

                                                                            <div className="col pl-2">
                                                                                <Button
                                                                                    variant="contained"
                                                                                    fullWidth
                                                                                    size="medium"
                                                                                    data-toggle="modal"
                                                                                    data-target={`#request_book_${book?.book_id}`}
                                                                                    onClick={() => {
                                                                                        setBook_id(book?.book_id);
                                                                                        setFlag(book?.book_flag);
                                                                                        setBook_count(book?.book_count);
                                                                                        setBook_data(book);
                                                                                        setIsModalOpen(true);
                                                                                        setModalIndex(1);
                                                                                    }}
                                                                                    style={{
                                                                                        textTransform: 'none',
                                                                                        fontWeight: '600',
                                                                                        borderRadius: '8px',
                                                                                        fontSize: isMobile ? '10px' : '13px',
                                                                                        height: isMobile ? '30px' : '40px',
                                                                                        boxShadow: 'none'
                                                                                    }}
                                                                                >
                                                                                    View Details
                                                                                </Button>

                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                    )) : null}
                                                </div>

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


                                                {(!Array.isArray(books) || books.length === 0) && !loading && (
                                                    <NoDataFound message="No books found matching your search criteria." />
                                                )}
                                            </>
                                        </>
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default TLibraryRequestBook;
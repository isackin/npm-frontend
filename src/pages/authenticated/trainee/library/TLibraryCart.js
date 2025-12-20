/* global $ */
import SearchIcon from '@mui/icons-material/Search';
import { Button, InputAdornment, TextField } from '@mui/material';
import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { Link, useNavigate } from 'react-router-dom';
import useGetToken from '../../../../hooks/useGetToken';
import useShowSubmitLoader from '../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../hooks/useShowToaster';
import useSystemURLCon from '../../../../hooks/useSystemURLCon';
import DropdownMenu from '../../components/DropdowMenu';
import NoDataFound from '../../components/NoDataFound';
import PageName from '../../components/PageName';
import SkeletonLoader from '../../components/SkeletonLoader/SkeletonLoader';
import ConfirmationModal from '../component/ConfirmationModal';
import TRequestBook from './components/TRequestBook';
import TShowBookInfo from './components/TShowBookInfo';


const TLibraryCart = () => {
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [cartData, setCartData] = useState([]);
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const [loading, setLoading] = useState(true);
    const [selectedBooks, setSelectedBooks] = useState([]);
    const [modalOpenId, setModalOpenId] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [book_id, setBook_id] = useState([]);
    const [flag, setFlag] = useState();
    const [book_count, setBook_count] = useState();
    const [book_data, setBook_data] = useState(null);
    const [modalIndex, setModalIndex] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const toggleBookSelection = (bookId) => {
        setSelectedBooks(prev =>
            prev.includes(bookId)
                ? prev.filter(id => id !== bookId)
                : [...prev, bookId]
        );
    };
    const [activeMenuId, setActiveMenuId] = useState(null);
    const [anchorEl, setAnchorEl] = useState(null);

    const handleClick = (event, bookId) => {
        setAnchorEl(event.currentTarget);
        setActiveMenuId(bookId);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    // Check if a book is selected
    const isBookSelected = (bookId) => selectedBooks.includes(bookId);

    //remove to cart
    const RemoveToCart = async (ids) => {
        try {
            if (ids.length <= 0) return;

            setLoading(true);
            const token = getToken('csrf-token');
            const formData = new FormData();
            ids.forEach((data) => formData.append('book_id[]', data));

            const response = await axios.post(`${url}/libraries/remove_book`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

        } catch (error) {
            if (error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
            GetBooks(false);
            setSelectedBooks([]);
        }
    }

    // //get cart
    useEffect(() => {
        GetBooks(true);
    }, []);

    const GetBooks = async (isInitialLoad) => {
        try {

            setLoading(isInitialLoad);
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/libraries/get_cart`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.status === 200) {
                setCartData(response.data.data);
                // console.log("response",response.data.books);

            }
        } catch (error) {
            // return console.log(error);

            if (error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
        }
    }
    const label = { slotProps: { input: { 'aria-label': 'Checkbox demo' } } };
    const isMobile = useMediaQuery({ maxWidth: 768 });

    const filteredBooks = useMemo(() => {
        let result = Array.isArray(cartData) ? cartData : [];
        // console.log("popopo", result);

        if (searchTerm.trim()) {
            result = result.filter(book =>
                (book?.book_title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (book?.book_author || '').toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        return result;
    }, [cartData, searchTerm]);

    const handleSearch = (event) => {
        setSearchTerm(event.target.value);
    };

    return (<>
        <PageName pageName={[
            {
                'name': 'Request Book',
                'last': false,
                'url': '/welcome/trainee/library/request-book'
            },
            {
                'name': 'Library Cart',
                'last': true,
                'url': '/welcome/trainee/library/request-book/cart'
            }
        ]} />
        <Toast />
        <SubmitLoadingAnim cls="loader" />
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

        {
            modalIndex === 2 &&
            <ConfirmationModal
                id={0}
                type={'delete'}
                title="Confirm Removal of Books"
                message={<>Are you sure you want to remove the selected books?<br /><br />You can always request books again from the Request page.
                    <br /><br /><strong>Note:</strong> Some books may be unavailable due to limited copies.</>}
                callbackFunction={() => RemoveToCart(selectedBooks)}
            />
        }

        <section className="content">
            <div className="container-fluid">
                {/* <div className='pt-3'>
                    <AlertBox
                        type="warning"
                        bgColor="#fff7e6"
                        icon="exclamation-triangle"
                        title="Important Borrowing Information"
                        message="Books are available for request. Please note that overdue items accrue daily late fees. Repeated late returns may result in borrowing suspension."
                    />
                </div> */}
                {/* Search */}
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
                <div className='p-2 mb-2 d-flex align-items-center'>
                    <Button
                        variant='contained'
                        size='small'
                        className='mr-2'
                        disabled={selectedBooks.length <= 0 || loading}
                        sx={{
                            backgroundColor: '#11833dff',
                            color: 'white', // Text color
                            '&:hover': {
                                backgroundColor: '#3a5e4dff', // Darker shade for hover
                            },
                        }}
                        onClick={() => {
                            if (selectedBooks.length > 0) {
                                const modalId = `#book_info`;
                                $(modalId).modal('show');
                                setIsModalOpen(true);
                            } else {
                                alert("Please select at least one (1) book");
                            }
                        }}

                    >
                        Batch Request
                    </Button>
                    <TShowBookInfo
                        id={selectedBooks}
                        callbackFunction={(e) => {
                            setIsModalOpen(e);
                            GetBooks(false);
                        }}
                    />
                    <Button
                        variant='contained'
                        size='small'
                        className='h6'
                        disabled={selectedBooks.length <= 0 || loading}
                        sx={{
                            backgroundColor: '#7c190cff',
                            color: 'white',
                            '&:hover': {
                                backgroundColor: '#830000ff',
                            },
                        }}
                        onClick={() => {
                            if (selectedBooks.length > 0) {
                                setIsModalOpen(true);
                                setModalIndex(2);
                            } else {
                                alert("Please select at least one (1) book");
                            }
                        }}
                        data-toggle="modal"
                        data-target={`#ConfirmationModal_${0}`}
                    >
                        Batch Remove
                    </Button>
                </div>
                {
                    loading ? (
                        <SkeletonLoader onViewMode={'update'} />
                    ) : cartData.length > 0 ? (
                        <div className="row">
                            {Array.isArray(filteredBooks) && filteredBooks.length > 0 ? filteredBooks.map((book, index) => {
                                const isMenuOpen = activeMenuId === book.book_id && Boolean(anchorEl);
                                return <div className="col-xl-6 pb-2">
                                    <div className="position-absolute" style={{ top: '10px', right: '2px', zIndex: 10 }}>
                                        <DropdownMenu id={book.book_id} menuItems={[
                                            {
                                                'icon': 'launch',
                                                'url': '#',
                                                'data-toggle': 'modal',
                                                'data-target': `#request_book_${book?.book_id}`,
                                                'id': 'f',
                                                'textColor': '',
                                                'label': 'Request',
                                                'onClick': () => {
                                                    setBook_id(book?.book_id);
                                                    setFlag(book?.book_flag);
                                                    setBook_count(book?.book_count);
                                                    setBook_data(book);
                                                    setIsModalOpen(true);
                                                    setModalIndex(1);
                                                }
                                            }
                                        ]} />
                                    </div>

                                    <div className="card h-100 border-0 shadow-md mb-0">

                                        <div
                                            className="card h-100 mb-0 border-0"
                                            style={{
                                                borderRadius: '8px',
                                                transition: 'all 0.3s',
                                                position: 'relative',
                                                overflow: 'hidden'
                                            }}
                                            onClick={() => { toggleBookSelection(book?.book_id) }} key={book?.book_id}
                                        >

                                            {isBookSelected(book.book_id) && (
                                                <div
                                                    className="position-absolute w-100 h-100"
                                                    style={{
                                                        top: 0,
                                                        left: 0,
                                                        backgroundColor: 'rgba(13, 110, 253, 0.08)',
                                                        zIndex: 1,
                                                        pointerEvents: 'none'
                                                    }}
                                                />
                                            )}

                                            {isBookSelected(book.book_id) && (
                                                <div
                                                    className="position-absolute w-100 h-100"
                                                    style={{
                                                        top: 0,
                                                        left: 0,
                                                        boxShadow: 'inset 0 0 0 2px rgba(13, 110, 253, 0.3), 0 0 20px rgba(13, 110, 253, 0.15)',
                                                        borderRadius: '8px',
                                                        zIndex: 2,
                                                        pointerEvents: 'none'
                                                    }}
                                                />
                                            )}


                                            <div className="card-body pt-4" style={{ cursor: 'pointer' }}>
                                                <div className="d-flex align-items-center">
                                                    <div className="flex-shrink-0 me-3">
                                                        <div className="rounded" style={{ width: '100px', height: '100px', backgroundColor: '#f8f9fa' }}>
                                                            <Link target="_blank" to={`${urlWithoutToken}/book-uploaded-files/image/${book?.book_photo || 'default.png'}`}>
                                                                <img
                                                                    src={`${urlWithoutToken}/book-uploaded-files/image/${book?.book_photo || 'default.png'}`}
                                                                    alt={book?.book_title || 'Book cover'}
                                                                    className="w-100 h-100 rounded"
                                                                    style={{ objectFit: 'cover' }}
                                                                />
                                                            </Link>
                                                        </div>
                                                    </div>
                                                    <div className="p-2"></div>
                                                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                                        <div className="h6 mb-1 fw-semibold text-truncate">
                                                            {book?.book_title || '--'}
                                                            {book?.book_recommendation && book.book_recommendation.length > 0 && (
                                                                <span className="text-warning material-icons-outlined ms-2" style={{ fontSize: '18px' }}>
                                                                    workspace_premium
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="text-muted small text-truncate">
                                                            {book?.book_description || 'No description'}
                                                        </div>
                                                        <small className="text-muted small d-block mt-1">
                                                            {book?.book_count || '0'} Available Copies
                                                        </small>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            })
                                : null}
                        </div>
                    )
                        : (
                            <NoDataFound message="No book request yet." />
                        )
                }
            </div>
        </section >
    </>
    )
}
export const AlertBox = ({ type = 'info', icon, title, message, color = '#0078d4', bgColor }) => (
    <div className={`alert alert-${type} border-0 shadow-sm mb-3 `} style={{ backgroundColor: bgColor, borderLeft: `3px solid ${color}`, padding: '0.75rem 1rem' }}>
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
export default TLibraryCart;
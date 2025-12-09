import { useEffect, useState } from 'react';
import PageName from '../../../../components/PageName';
import useGetCurrentUser from '../../../../../../hooks/useGetCurrentUser';
import useGetToken from '../../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { useNavigate } from 'react-router-dom';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import { FormControl, InputLabel, OutlinedInput, TablePagination } from '@mui/material';
import NoDataFound from '../../../../components/NoDataFound';
import AModalViewBook from '../../requests/view-request/components/AModalViewBook';
import LRBModalRequestBook from './components/LRBModalRequestBook';
import axios from 'axios';
import BookCard from './components/BookCard';

const LRB = () => {
    const { getToken, removeToken } = useGetToken();
    const { url, urlWithoutToken } = useSystemURLCon();
    const navigate = useNavigate();
    const [isFetchingBooks, setIsFetchingBooks] = useState(true);
    const [books, setBooks] = useState([]);
    const [filteredBooks, setFilteredBooks] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [selectedBook, setSelectedBook] = useState([]);
    const { userData, refreshUser } = useGetCurrentUser();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);

    const handleChangePage = (_, newPage) => setPage(newPage);

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(event.target.value);
        setPage(0);
    };

    const handleSearch = (e) => {
        setSearchText(e);
        const value = String(e).trim().toLowerCase();

        const excludedKeys = [
            'pdf_copy',
            'id',
            'book_catalog_id',
            'status',
            'photo',
            'created_at',
            'updated_at',
        ];

        if (String(value).length > 0) {
            const filtered = books.filter((book) => {
                const catalog = book.catalog;
                const bookType = book.pdf_copy !== null ? 'EBOOK' : 'PHYSICAL';
                
                const searchableProperties = {
                    ...catalog, 
                    type: bookType
                };

                for (const key in searchableProperties) {
                    if (!excludedKeys.includes(key) && Object.prototype.hasOwnProperty.call(searchableProperties, key)) {
                        let propertyValue = searchableProperties[key];

                        if (key === 'genre' && propertyValue && propertyValue.name) {
                            propertyValue = propertyValue.name;
                        }

                        if (String(propertyValue).toLowerCase().includes(value)) {
                            return true;
                        }
                    }
                }

                return false;
            });

            setFilteredBooks(filtered);
        } else {
            setFilteredBooks(books);
        }
    };

    useEffect(() => {
        if(userData) {
            GetUserAvailableBook(userData?.id, true);
        } else {
            refreshUser();
        }

        return () => {};
    }, [userData]);

    const GetUserAvailableBook = async (borrowerId, isInitialLoad) => {
        try {
            setIsFetchingBooks(isInitialLoad);

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('userId', borrowerId);

            const response = await axios.post(`${url}/admin/books/get_available_books`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const processedData = response.data.books.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);

            setBooks(processedData);
            setFilteredBooks(processedData);
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetchingBooks(false);
        }
    }

    const handleReset = () => setSelectedBook([]);

    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'Request Book',
                    'last' : true,
                    'address' : '/welcome/admin/library/request-book'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-xl-12">
                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-transparent">
                                {/* {
                                    !isFetchingBooks && */}
                                    <div className="card-header rounded border-0 shadow-sm bg-white py-2">
                                        <div className="mb-2 d-flex align-items-center justify-content-between">
                                            <span>Available Books</span>
                                            <span>
                                                <button onClick={() => {
                                                    if(selectedBook.length > 0) {
                                                        setIsModalOpen('YES');
                                                        !searchText && GetUserAvailableBook(userData?.id, false);
                                                        setModalData(selectedBook);
                                                        setModalIndex(1);
                                                        setModalOpenId(0);
                                                    }
                                                }} data-toggle="modal" data-target={`#request_book_0`} disabled={selectedBook.length <= 0} className='btn btn-sm btn-primary elevation-1'>
                                                    <i className="fas fa-paper-plane mr-1"></i> Request Selected
                                                </button>

                                                <button onClick={() => handleReset()} className='btn btn-sm btn-default ml-1'>
                                                    <i className="fas fa-history text-danger mr-1"></i> Reset Selection
                                                </button>
                                            </span>
                                        </div>

                                        <FormControl fullWidth size='small' margin='dense' variant="outlined">
                                            <InputLabel htmlFor="requestBookSearch">Search</InputLabel>
                                            <OutlinedInput
                                                value={searchText}
                                                onChange={(e) => handleSearch(e.target.value)}
                                                id="requestBookSearch"
                                                type="text"
                                                label={<p>Search</p>}
                                            />
                                        </FormControl>
                                    </div>
                                {/* } */}

                                {
                                    modalIndex === 1 &&
                                    <LRBModalRequestBook 
                                        id={modalOpenId}
                                        data={modalData}
                                        modalTitle={"Request Selected"}
                                        callbackFunction={(e) => {
                                            setIsModalOpen('NO');
                                            !searchText && GetUserAvailableBook(userData?.id, false);
                                            setModalData(null);
                                            setModalIndex(null);

                                            if(e) setSelectedBook([]);
                                        }}
                                    />
                                }
                                
                                <div className="card-body p-0 pt-3">
                                    {
                                        isFetchingBooks 
                                            ? <SkeletonLoader onViewMode="update" />
                                            : books.length > 0
                                                ?  <>
                                                    <div className='row'>
                                                        {
                                                            filteredBooks.slice((page * rowsPerPage), ((page * rowsPerPage) + rowsPerPage)).map((book, index) => (
                                                                <div key={index} className='col-xl-2 mb-3 bookCardContainer'>
                                                                    {/* <div className={`card bookCard tableRow ${selectedBook.some((b) => b.id === book.id) && 'selectedBook'}`} style={{ animationDelay: `0.${book.index}s` }}>
                                                                        { book.availabilityStatus !== "AVAILABLE" && <div className='bookInvalidCover text-center rounded'>
                                                                            { book.availabilityStatus }
                                                                        </div> }

                                                                        <div className='card-body p-0'>
                                                                            <div className="segment">
                                                                                <span className={`ribbon bg-${book.pdf_copy ? 'danger' : 'primary'} px-3`}>{ book.pdf_copy ? 'EBOOK' : 'PHYSICAL' }</span>
                                                                                
                                                                                <div className="middle2">
                                                                                    <div className='bg-white rounded-circle elevation-1'>
                                                                                        <Checkbox 
                                                                                            title="Click to select"
                                                                                            className='p-2' 
                                                                                            disabled={book.availabilityStatus !== "AVAILABLE"}
                                                                                            checked={selectedBook.some((b) => b.id === book.id)}
                                                                                            onChange={(e, value) => {
                                                                                                if(book.availabilityStatus === "AVAILABLE") {
                                                                                                    if(selectedBook.find((b) => b.id === book.id)) {
                                                                                                        setSelectedBook(selectedBook.filter((b) => b.id !== book.id));
                                                                                                    }

                                                                                                    if(value === true) {
                                                                                                        setSelectedBook(b => [...b, book]);
                                                                                                    }
                                                                                                } else {
                                                                                                    return alert(`ALREADY ${book.availabilityStatus}`);
                                                                                                }
                                                                                            }} 
                                                                                        />
                                                                                    </div>
                                                                                </div>

                                                                                <div data-toggle="modal" data-target={`#book_info_${book.id}`} onClick={() => {
                                                                                    setIsModalOpen("YES");
                                                                                    setModalOpenId(book.id);
                                                                                    setModalIndex(0);
                                                                                    setModalData(book);
                                                                                }}>
                                                                                    <div className='text-center'>
                                                                                        <img className='img-fluid rounded-top' src={`${urlWithoutToken}/book-uploaded-files/image/${book.photo}`} />
                                                                                    </div>

                                                                                    <div className='text-truncate my-2 px-3'>
                                                                                        <div className='row'>
                                                                                            <div className="col-6 text-truncate text-bold">{ book.catalog.title }</div>
                                                                                            <div className="col-6 text-right">
                                                                                                <span className='px-2 border text-truncate py-1 genre rounded'>{ book.catalog.genre.name }</span>
                                                                                            </div>
                                                                                            
                                                                                        </div>
                                                                                        { book.catalog.description }
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div> */}

                                                                    <BookCard 
                                                                        selectedBook={selectedBook}
                                                                        book={book}
                                                                        processType={'CHOOSE'}
                                                                        callbackFunction={(e) => setSelectedBook(e)}
                                                                        modalCallbackFunction={() => {
                                                                            setIsModalOpen('NO');
                                                                            !searchText && GetUserAvailableBook(userData?.id, false);
                                                                            setModalData(null);
                                                                            setModalIndex(null);
                                                                        }}                                      
                                                                    />
                                                                </div>
                                                            ))
                                                        }
                                                    </div>

                                                    <TablePagination
                                                        component="div"
                                                        count={filteredBooks.length}
                                                        page={page}
                                                        sx={{
                                                            '& .MuiTablePagination-displayedRows': {
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                margin: '0 0px', 
                                                                userSelect: 'none'
                                                            },
                                                            '& .MuiTablePagination-toolbar': {
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                            },
                                                            '& .MuiTablePagination-selectLabel': {
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                paddingTop: '12px !important',
                                                                marginTop: '0px !important'
                                                            },
                                                            '& .MuiTablePagination-select': {
                                                                marginRight: '10px'
                                                            }
                                                        }}
                                                        className='text-muted small'
                                                        onPageChange={handleChangePage}
                                                        onRowsPerPageChange={handleChangeRowsPerPage}
                                                        rowsPerPage={rowsPerPage}
                                                        rowsPerPageOptions={[12, 24, 36, 60]}
                                                        labelRowsPerPage={"Books per page:"}
                                                    />
                                                </> : <NoDataFound message="No data found." />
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

export default LRB
import { useEffect, useState } from 'react';
import PageName from '../../../../components/PageName';
import useGetCurrentUser from '../../../../../../hooks/useGetCurrentUser';
import useGetToken from '../../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { useNavigate } from 'react-router-dom';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import { FormControl, IconButton, InputLabel, OutlinedInput, Tooltip } from '@mui/material';
import NoDataFound from '../../../../components/NoDataFound';
import LRBModalRequestBook from './components/LRBModalRequestBook';
import axios from 'axios';
import BookCard from './components/BookCard';
import TablePaginationTemplate from '../../../../components/TablePaginationTemplate';
import QRScannerTemplate from '../../../../components/QRScannerTemplate/QRScannerTemplate';
import LRBModalBookPolicies from '../../../../components/LRBModalBookPolicies';

const LibraryOtherUserRequestBook = () => {
    const { getToken, removeToken } = useGetToken();
    const { url } = useSystemURLCon();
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
        }

        return () => {};
    }, [userData]);

    useEffect(() => {
        const handleKeyDown = (event) => {
            const isCtrlOrCmd = event.ctrlKey || event.metaKey;
            const isAKey = event.key === 'a' || event.key === 'A';
            const isRKey = event.key === 'r' || event.key === 'R';

            if (isCtrlOrCmd) {
                event.preventDefault();
                
                (isAKey || isRKey) && handleReset();

                if(isAKey) {
                    filteredBooks.forEach((book, _) => {
                        if(['AVAILABLE', 'RECOMMENDED'].includes(book.availabilityStatus)) {
                            setSelectedBook(prev => [...prev, book]);
                        }
                    });
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [filteredBooks]);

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

            setBooks(response.data.books);
            setFilteredBooks(response.data.books);
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetchingBooks(false);
        }
    }

    useEffect(() => {
        console.log('selectedBook: .... ', selectedBook);
        
    }, [selectedBook]);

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

            <LRBModalBookPolicies id={0} callbackFunction={() => {}} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-xl-12">
                            {
                                modalIndex === 0 &&
                                <QRScannerTemplate 
                                    id={modalOpenId}
                                    callbackFunction={(e) => {
                                        console.log(e);
                                        
                                        setIsModalOpen('NO');
                                        setModalData(null);
                                        setModalIndex(null);

                                        if(e) {
                                            let c = filteredBooks.find((m) => m.copies.some((b) => { return b.unique_identifier === e; }));

                                            if(c) {
                                                if(c.copies.find((b) => { return b.unique_identifier === e; }).status === "AVAILABLE") {
                                                    if(!filteredBooks.some((s) => s.id === c.id)) {
                                                        
                                                        setSelectedBook(prev => [...prev, {
                                                            ...c,
                                                            preferredBookCopy: e
                                                        }]);
                                                    }
                                                } else alert("Book is unavailable. Please try again.");

                                                return;
                                            } else alert(`The QR code data provided does not correspond to an existing book.`);
                                        }
                                    }}
                                />
                            }

                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-transparent">
                                {
                                    !isFetchingBooks &&
                                    <div className="card-header rounded border-0 shadow-sm bg-white py-2">
                                        <div className="mb-2 d-flex align-items-center justify-content-between">
                                            <span>Available Books</span>
                                            <span>
                                                <button onClick={() => {
                                                    if(selectedBook.length > 0) {
                                                        setIsModalOpen('YES');
                                                        setModalData(selectedBook);
                                                        setModalIndex(1);
                                                        setModalOpenId(0);
                                                    }
                                                }} data-toggle="modal" data-target={`#request_book_0`} disabled={selectedBook.length <= 0} className='btn btn-sm btn-primary elevation-1'>
                                                    <i className="fas fa-paper-plane mr-1"></i> Request Selected
                                                </button>

                                                <Tooltip title="CTRL + R">
                                                    <button onClick={() => handleReset()} className='btn btn-sm btn-default ml-1'>
                                                        <i className="fas fa-history text-danger mr-1"></i> Reset Selection
                                                    </button>
                                                </Tooltip>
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
                                                endAdornment={
                                                    <IconButton data-toggle="modal" data-target={`#qr_code_scanner_0`} onClick={() => {
                                                        setIsModalOpen('YES');
                                                        setModalOpenId(0);
                                                        setModalIndex(0);
                                                        setModalData(null);
                                                    }}>
                                                        <span className="material-icons-outlined">qr_code</span>
                                                    </IconButton>
                                                }
                                            />
                                        </FormControl>
                                    </div>
                                }

                                {
                                    modalIndex === 1 &&
                                    <LRBModalRequestBook 
                                        id={modalOpenId}
                                        data={modalData}
                                        modalTitle={"Request Selected"}
                                        callbackFunction={(e) => {
                                            setIsModalOpen('NO');
                                            setModalData(null);
                                            setModalIndex(null);

                                            if(e) {
                                                handleReset();
                                                setSearchText('');
                                                GetUserAvailableBook(userData?.id, false);
                                            }
                                        }}
                                    />
                                }
                                
                                <div className="card-body p-0">
                                    {
                                        isFetchingBooks 
                                            ? <SkeletonLoader onViewMode="update" />
                                            : filteredBooks.length > 0
                                                ?  <div className='pt-3'>
                                                    <div className='row'>
                                                        {
                                                            filteredBooks.slice((page * rowsPerPage), ((page * rowsPerPage) + rowsPerPage)).map((book, index) => (
                                                                <div key={index} className='col-xl-2 mb-1 bookCardContainer'>
                                                                    <BookCard 
                                                                        selectedBook={selectedBook}
                                                                        book={book}
                                                                        processType={'CHOOSE'}
                                                                        callbackFunction={(e) => setSelectedBook(e)}
                                                                        modalCallbackFunction={() => {
                                                                            setIsModalOpen('NO');
                                                                            GetUserAvailableBook(userData?.id, false);
                                                                            setModalData(null);
                                                                            setModalIndex(null);
                                                                        }}          
                                                                        index={index}         
                                                                    />
                                                                </div>
                                                            ))
                                                        }
                                                    </div>

                                                    <TablePaginationTemplate 
                                                        dataset={filteredBooks} 
                                                        rowsPerPage={rowsPerPage}
                                                        rowsPerPageOptions={[12, 24, 36, 60]}
                                                        page={page}
                                                        labelRowsPerPage={"Books per page:"} 
                                                        callbackFunction={(e) => {
                                                            setRowsPerPage(e.rows);
                                                            setPage(e.page);
                                                        }} 
                                                    />
                                                </div> : <NoDataFound message="No data found." />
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

export default LibraryOtherUserRequestBook;
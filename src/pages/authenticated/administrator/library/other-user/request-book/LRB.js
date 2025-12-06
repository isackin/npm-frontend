import { useEffect, useState } from 'react';
import PageName from '../../../../components/PageName';
import useGetCurrentUser from '../../../../../../hooks/useGetCurrentUser';
import useGetToken from '../../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { useNavigate } from 'react-router-dom';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import { Checkbox, FormControl, InputLabel, OutlinedInput, TablePagination, Tooltip } from '@mui/material';
import NoDataFound from '../../../../components/NoDataFound';
import './LRB.css';
import AModalViewBook from '../../requests/view-request/components/AModalViewBook';
import LRBModalRequestBook from './components/LRBModalRequestBook';
import axios from 'axios';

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
            // const processedData = [
            //     {
            //         "id": 6,
            //         "book_catalog_id": 6,
            //         "status": "ACTIVE",
            //         "photo": "cd9bc86a-e887-47d4-ab3c-880cef6679ba.png",
            //         "pdf_copy": null,
            //         "created_at": "2025-11-29T05:06:34.000000Z",
            //         "updated_at": "2025-11-29T05:06:34.000000Z",
            //         "copies_count": 4,
            //         "availabilityStatus": "AVAILABLE",
            //         "catalog": {
            //             "id": 6,
            //             "book_genre_id": 1,
            //             "title": "Ut cupidatat cumque",
            //             "author": "Quo blanditiis beata",
            //             "language": "Aperiam est vitae d",
            //             "isbn": "Dolorem magnam perfe",
            //             "edition": "Quibusdam officiis s",
            //             "bibliography": "2002",
            //             "description": "Quo Nam fuga Sed el.. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
            //             "publication_year": "1985",
            //             "created_at": "2025-11-29T05:06:34.000000Z",
            //             "updated_at": "2025-11-29T05:06:34.000000Z",
            //             "genre": {
            //                 "id": 1,
            //                 "name": "Horror",
            //                 "status": "ACTIVE",
            //                 "created_at": "2025-11-24T03:38:31.000000Z",
            //                 "updated_at": "2025-11-24T03:38:31.000000Z"
            //             }
            //         }
            //     },
            //     {
            //         "id": 7,
            //         "book_catalog_id": 7,
            //         "status": "ACTIVE",
            //         "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
            //         "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
            //         "created_at": "2025-11-29T05:20:47.000000Z",
            //         "updated_at": "2025-11-29T05:20:47.000000Z",
            //         "copies_count": 0,
            //         "availabilityStatus": "AVAILABLE",
            //         "catalog": {
            //             "id": 7,
            //             "book_genre_id": 3,
            //             "title": "Die Ewige Stadt",
            //             "author": "Klaus Richter",
            //             "language": "German",
            //             "isbn": "978-3832194600",
            //             "edition": "Pocket",
            //             "bibliography": "Further Reading",
            //             "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
            //             "publication_year": "2016",
            //             "created_at": "2025-11-29T05:20:47.000000Z",
            //             "updated_at": "2025-11-29T05:20:47.000000Z",
            //             "genre": {
            //                 "id": 3,
            //                 "name": "Novel",
            //                 "status": "ACTIVE",
            //                 "created_at": "2025-11-28T05:24:52.000000Z",
            //                 "updated_at": "2025-11-28T05:24:52.000000Z"
            //             }
            //         }
            //     },
            //     {
            //         "id": 8,
            //         "book_catalog_id": 8,
            //         "status": "ACTIVE",
            //         "photo": "5155b403-adf6-4189-8230-1c0e1cd017e7.png",
            //         "pdf_copy": "796feb71-e0e7-4e0d-a236-e7c1d574194a.pdf",
            //         "created_at": "2025-12-03T05:18:13.000000Z",
            //         "updated_at": "2025-12-05T05:26:17.000000Z",
            //         "copies_count": 0,
            //         "availabilityStatus": "RESERVED",
            //         "catalog": {
            //             "id": 8,
            //             "book_genre_id": 2,
            //             "title": "Officia neque facere",
            //             "author": "Eveniet vel distinc",
            //             "language": "Enim tenetur sed sed",
            //             "isbn": "Distinctio Eos aut",
            //             "edition": "Aut temporibus alias",
            //             "bibliography": "1989",
            //             "description": "Aut vitae cupiditate",
            //             "publication_year": "1994",
            //             "created_at": "2025-12-03T05:18:12.000000Z",
            //             "updated_at": "2025-12-05T05:27:01.000000Z",
            //             "genre": {
            //                 "id": 2,
            //                 "name": "Fiction",
            //                 "status": "ACTIVE",
            //                 "created_at": "2025-11-28T05:24:42.000000Z",
            //                 "updated_at": "2025-11-28T05:24:42.000000Z"
            //             }
            //         }
            //     },
            //     {
            //         "id": 9,
            //         "book_catalog_id": 10,
            //         "status": "ACTIVE",
            //         "photo": "65126050-da33-45af-874e-a8df0dcc5060.png",
            //         "pdf_copy": null,
            //         "created_at": "2025-12-04T07:59:28.000000Z",
            //         "updated_at": "2025-12-04T07:59:28.000000Z",
            //         "copies_count": 1,
            //         "availabilityStatus": "RESERVED",
            //         "catalog": {
            //             "id": 10,
            //             "book_genre_id": 1,
            //             "title": "Aut ex doloribus mag",
            //             "author": "Est enim eveniet re",
            //             "language": "Sunt sunt sit iste",
            //             "isbn": "Consequatur sit pra",
            //             "edition": "Assumenda qui perfer",
            //             "bibliography": "1984",
            //             "description": "Non at quisquam dese",
            //             "publication_year": "2004",
            //             "created_at": "2025-12-04T07:59:27.000000Z",
            //             "updated_at": "2025-12-04T07:59:27.000000Z",
            //             "genre": {
            //                 "id": 1,
            //                 "name": "Horror",
            //                 "status": "ACTIVE",
            //                 "created_at": "2025-11-24T03:38:31.000000Z",
            //                 "updated_at": "2025-11-24T03:38:31.000000Z"
            //             }
            //         }
            //     },
            //     {
            //         "id": 10,
            //         "book_catalog_id": 11,
            //         "status": "ACTIVE",
            //         "photo": "86c4dc19-6eb5-4fe1-a232-52cfa9feebe9.png",
            //         "pdf_copy": "e317adec-8f67-4e1f-bcfe-facbed1b1bc1.pdf",
            //         "created_at": "2025-12-04T08:00:05.000000Z",
            //         "updated_at": "2025-12-04T08:00:05.000000Z",
            //         "copies_count": 0,
            //         "availabilityStatus": "RESERVED",
            //         "catalog": {
            //             "id": 11,
            //             "book_genre_id": 4,
            //             "title": "Nobis necessitatibus",
            //             "author": "Rerum eos rem tempo",
            //             "language": "Odio magna accusamus",
            //             "isbn": "Sit a dolor cupidata",
            //             "edition": "Facilis dolore earum",
            //             "bibliography": "1984",
            //             "description": "Error incididunt lab",
            //             "publication_year": "1992",
            //             "created_at": "2025-12-04T08:00:04.000000Z",
            //             "updated_at": "2025-12-04T08:00:04.000000Z",
            //             "genre": {
            //                 "id": 4,
            //                 "name": "Science Fiction",
            //                 "status": "ACTIVE",
            //                 "created_at": "2025-11-28T05:25:04.000000Z",
            //                 "updated_at": "2025-11-28T05:25:18.000000Z"
            //             }
            //         }
            //     },
            //     {
            //         "id": 11,
            //         "book_catalog_id": 11,
            //         "status": "ACTIVE",
            //         "photo": "cd9bc86a-e887-47d4-ab3c-880cef6679ba.png",
            //         "pdf_copy": "e317adec-8f67-4e1f-bcfe-facbed1b1bc1.pdf",
            //         "created_at": "2025-12-04T07:59:28.000000Z",
            //         "updated_at": "2025-12-04T07:59:28.000000Z",
            //         "copies_count": 0,
            //         "availabilityStatus": "AVAILABLE",
            //         "catalog": {
            //             "id": 11,
            //             "book_genre_id": 4,
            //             "title": "Nobis necessitatibus",
            //             "author": "Rerum eos rem tempo",
            //             "language": "Odio magna accusamus",
            //             "isbn": "Sit a dolor cupidata",
            //             "edition": "Facilis dolore earum",
            //             "bibliography": "1984",
            //             "description": "Error incididunt lab",
            //             "publication_year": "1992",
            //             "created_at": "2025-12-04T08:00:04.000000Z",
            //             "updated_at": "2025-12-04T08:00:04.000000Z",
            //             "genre": {
            //                 "id": 4,
            //                 "name": "Science Fiction",
            //                 "status": "ACTIVE",
            //                 "created_at": "2025-11-28T05:25:04.000000Z",
            //                 "updated_at": "2025-11-28T05:25:18.000000Z"
            //             }
            //         }
            //     },
            //     {
            //         "id": 12,
            //         "book_catalog_id": 11,
            //         "status": "ACTIVE",
            //         "photo": "65126050-da33-45af-874e-a8df0dcc5060.png",
            //         "pdf_copy": "e317adec-8f67-4e1f-bcfe-facbed1b1bc1.pdf",
            //         "created_at": "2025-12-04T07:59:28.000000Z",
            //         "updated_at": "2025-12-04T07:59:28.000000Z",
            //         "copies_count": 0,
            //         "availabilityStatus": "AVAILABLE",
            //         "catalog": {
            //             "id": 11,
            //             "book_genre_id": 4,
            //             "title": "Nobis necessitatibus",
            //             "author": "Rerum eos rem tempo",
            //             "language": "Odio magna accusamus",
            //             "isbn": "Sit a dolor cupidata",
            //             "edition": "Facilis dolore earum",
            //             "bibliography": "1984",
            //             "description": "Error incididunt lab",
            //             "publication_year": "1992",
            //             "created_at": "2025-12-04T08:00:04.000000Z",
            //             "updated_at": "2025-12-04T08:00:04.000000Z",
            //             "genre": {
            //                 "id": 4,
            //                 "name": "Science Fiction",
            //                 "status": "ACTIVE",
            //                 "created_at": "2025-11-28T05:25:04.000000Z",
            //                 "updated_at": "2025-11-28T05:25:18.000000Z"
            //             }
            //         }
            //     },
            //     {
            //         "id": 13,
            //         "book_catalog_id": 10,
            //         "status": "ACTIVE",
            //         "photo": "86c4dc19-6eb5-4fe1-a232-52cfa9feebe9.png",
            //         "pdf_copy": "e317adec-8f67-4e1f-bcfe-facbed1b1bc1.pdf",
            //         "created_at": "2025-12-04T07:59:28.000000Z",
            //         "updated_at": "2025-12-04T07:59:28.000000Z",
            //         "copies_count": 0,
            //         "availabilityStatus": "AVAILABLE",
            //         "catalog": {
            //             "id": 10,
            //             "book_genre_id": 1,
            //             "title": "Aut ex doloribus mag",
            //             "author": "Est enim eveniet re",
            //             "language": "Sunt sunt sit iste",
            //             "isbn": "Consequatur sit pra",
            //             "edition": "Assumenda qui perfer",
            //             "bibliography": "1984",
            //             "description": "Non at quisquam dese",
            //             "publication_year": "2004",
            //             "created_at": "2025-12-04T07:59:27.000000Z",
            //             "updated_at": "2025-12-04T07:59:27.000000Z",
            //             "genre": {
            //                 "id": 1,
            //                 "name": "Horror",
            //                 "status": "ACTIVE",
            //                 "created_at": "2025-11-24T03:38:31.000000Z",
            //                 "updated_at": "2025-11-24T03:38:31.000000Z"
            //             }
            //         }
            //     },
            //     {
            //         "id": 14,
            //         "book_catalog_id": 8,
            //         "status": "ACTIVE",
            //         "photo": "65126050-da33-45af-874e-a8df0dcc5060.png",
            //         "pdf_copy": "e317adec-8f67-4e1f-bcfe-facbed1b1bc1.pdf",
            //         "created_at": "2025-12-04T07:59:28.000000Z",
            //         "updated_at": "2025-12-04T07:59:28.000000Z",
            //         "copies_count": 0,
            //         "availabilityStatus": "AVAILABLE",
            //         "catalog": {
            //             "id": 8,
            //             "book_genre_id": 2,
            //             "title": "Officia neque facere",
            //             "author": "Eveniet vel distinc",
            //             "language": "Enim tenetur sed sed",
            //             "isbn": "Distinctio Eos aut",
            //             "edition": "Aut temporibus alias",
            //             "bibliography": "1989",
            //             "description": "Aut vitae cupiditate",
            //             "publication_year": "1994",
            //             "created_at": "2025-12-03T05:18:12.000000Z",
            //             "updated_at": "2025-12-05T05:27:01.000000Z",
            //             "genre": {
            //                 "id": 2,
            //                 "name": "Fiction",
            //                 "status": "ACTIVE",
            //                 "created_at": "2025-11-28T05:24:42.000000Z",
            //                 "updated_at": "2025-11-28T05:24:42.000000Z"
            //             }
            //         }
            //     },
            //     {
            //         "id": 15,
            //         "book_catalog_id": 10,
            //         "status": "ACTIVE",
            //         "photo": "cd9bc86a-e887-47d4-ab3c-880cef6679ba.png",
            //         "pdf_copy": "e317adec-8f67-4e1f-bcfe-facbed1b1bc1.pdf",
            //         "created_at": "2025-12-04T07:59:28.000000Z",
            //         "updated_at": "2025-12-04T07:59:28.000000Z",
            //         "copies_count": 0,
            //         "availabilityStatus": "AVAILABLE",
            //         "catalog": {
            //             "id": 10,
            //             "book_genre_id": 1,
            //             "title": "Aut ex doloribus mag",
            //             "author": "Est enim eveniet re",
            //             "language": "Sunt sunt sit iste",
            //             "isbn": "Consequatur sit pra",
            //             "edition": "Assumenda qui perfer",
            //             "bibliography": "1984",
            //             "description": "Non at quisquam dese",
            //             "publication_year": "2004",
            //             "created_at": "2025-12-04T07:59:27.000000Z",
            //             "updated_at": "2025-12-04T07:59:27.000000Z",
            //             "genre": {
            //                 "id": 1,
            //                 "name": "Horror",
            //                 "status": "ACTIVE",
            //                 "created_at": "2025-11-24T03:38:31.000000Z",
            //                 "updated_at": "2025-11-24T03:38:31.000000Z"
            //             }
            //         }
            //     },
            //     {
            //         "id": 16,
            //         "book_catalog_id": 7,
            //         "status": "ACTIVE",
            //         "photo": "65126050-da33-45af-874e-a8df0dcc5060.png",
            //         "pdf_copy": "e317adec-8f67-4e1f-bcfe-facbed1b1bc1.pdf",
            //         "created_at": "2025-12-04T07:59:28.000000Z",
            //         "updated_at": "2025-12-04T07:59:28.000000Z",
            //         "copies_count": 0,
            //         "availabilityStatus": "AVAILABLE",
            //         "catalog": {
            //             "id": 7,
            //             "book_genre_id": 3,
            //             "title": "Die Ewige Stadt",
            //             "author": "Klaus Richter",
            //             "language": "German",
            //             "isbn": "978-3832194600",
            //             "edition": "Pocket",
            //             "bibliography": "Further Reading",
            //             "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
            //             "publication_year": "2016",
            //             "created_at": "2025-11-29T05:20:47.000000Z",
            //             "updated_at": "2025-11-29T05:20:47.000000Z",
            //             "genre": {
            //                 "id": 3,
            //                 "name": "Novel",
            //                 "status": "ACTIVE",
            //                 "created_at": "2025-11-28T05:24:52.000000Z",
            //                 "updated_at": "2025-11-28T05:24:52.000000Z"
            //             }
            //         }
            //     },
            //     {
            //         "id": 17,
            //         "book_catalog_id": 7,
            //         "status": "ACTIVE",
            //         "photo": "86c4dc19-6eb5-4fe1-a232-52cfa9feebe9.png",
            //         "pdf_copy": "e317adec-8f67-4e1f-bcfe-facbed1b1bc1.pdf",
            //         "created_at": "2025-12-04T07:59:28.000000Z",
            //         "updated_at": "2025-12-04T07:59:28.000000Z",
            //         "copies_count": 0,
            //         "availabilityStatus": "AVAILABLE",
            //         "catalog": {
            //             "id": 7,
            //             "book_genre_id": 3,
            //             "title": "Die Ewige Stadt",
            //             "author": "Klaus Richter",
            //             "language": "German",
            //             "isbn": "978-3832194600",
            //             "edition": "Pocket",
            //             "bibliography": "Further Reading",
            //             "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
            //             "publication_year": "2016",
            //             "created_at": "2025-11-29T05:20:47.000000Z",
            //             "updated_at": "2025-11-29T05:20:47.000000Z",
            //             "genre": {
            //                 "id": 3,
            //                 "name": "Novel",
            //                 "status": "ACTIVE",
            //                 "created_at": "2025-11-28T05:24:52.000000Z",
            //                 "updated_at": "2025-11-28T05:24:52.000000Z"
            //             }
            //         }
            //     }
            // ];
            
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
                                    modalIndex === 0 &&
                                    <AModalViewBook 
                                        id={modalOpenId}
                                        data={modalData}
                                        modalTitle={"Book Information"}
                                        callbackFunction={() => {
                                            setIsModalOpen('NO');
                                            !searchText && GetUserAvailableBook(userData?.id, false);
                                            setModalData(null);
                                            setModalIndex(null);
                                        }}
                                    />
                                }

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
                                                                <div key={index} className='col-xl-2'>
                                                                    <div className={`card bookCard tableRow border ${selectedBook.some((b) => b.id === book.id) && 'selectedBook'}`} style={{ animationDelay: `0.${book.index}s` }}>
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
                                                                    </div>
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
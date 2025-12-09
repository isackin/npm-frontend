import { Link, useNavigate } from "react-router-dom";
import useGetToken from "../../../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../../../hooks/useSystemURLCon";
import { useEffect, useState } from "react";
import useEchoBroadcast from "../../../../../../hooks/useEchoBroadCast";
import useDateFormat from "../../../../../../hooks/useDateFormat";
import useGetCurrentUser from "../../../../../../hooks/useGetCurrentUser";
import axios from "axios";
import dayjs from 'dayjs';
import { Chip, TablePagination, Tooltip } from "@mui/material";
import SkeletonLoader from "../../../../components/SkeletonLoader/SkeletonLoader";
import NoDataFound from "../../../../components/NoDataFound";
import { FormControl, InputLabel, OutlinedInput } from "@mui/material";

const LMRContent = ({ type }) => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [filteredReservation, setFilteredReservation] = useState([]);
    const [bookReservation, setBookReservation] = useState([]);
    const { formatDateToReadable, countDays } = useDateFormat();
    const { echoInstance } = useEchoBroadcast();
    const { userData, refreshUser } = useGetCurrentUser();
    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        if(userData) {
            GetBookReservations(true);
            return () => {};
        } else {
            refreshUser();
        }
    }, [userData, type]);

    useEffect(() => {
        const channelName = "initialize-library-updates"; 
        echoInstance.private(channelName).listen('BELibrary', (_) => GetBookReservations(false));
        return () => echoInstance.leave(channelName);
    }, [echoInstance]);

    const GetBookReservations = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/books/get_book_reservation`, {
                'type' : type,
                'userId': userData?.id
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const processedData = response.data.reservations.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);

            setBookReservation(processedData);
            setFilteredReservation(processedData);
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);

    const handleChangePage = (_, newPage) => setPage(newPage);

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(event.target.value);
        setPage(0);
    };

    const handleSearch = (e) => {
        // Handle input change: 'e' can be a synthetic event or a direct string value
        const newSearchText = typeof e === 'string' ? e : e.target.value;
        setSearchText(newSearchText);

        const value = String(newSearchText).trim().toLowerCase();

        const excludedKeys = [
            'trainee', 'csm', 'user_id', 'id', 'photo', 'created_at', 'updated_at',
            'book_res_id', 'book_id', 'book_copy_id', 'book', 'books', 'book_catalog_id', 'book_genre_id',
            'reservation_id', 'reservation_trace_number', 'reservation_purpose'
        ];

        if (value.length > 0) {
            const filtered = filteredReservation.filter((bookItem) => {
                const catalog = bookItem.books.catalog;
                const bookType = bookItem.books.pdf_copy !== null ? 'EBOOK' : 'PHYSICAL';

                // Combine all properties we want to search over
                const searchableProperties = {
                    ...catalog,
                    type: bookType,
                    status: bookItem.status,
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

            setFilteredReservation(filtered);
        } else {
            setFilteredReservation(bookReservation);
        }
    };


    return (
        <>
            {
                isFetching 
                    ? <SkeletonLoader onViewMode="update" />
                    : bookReservation.length > 0
                        ? <>
                            <div className="card border-none shadow-0 mt-0 shadow-sm rounded-bottom bg-white">
                                <div className="card-body pt-2 pb-3">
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
                            </div>

                            <div className="row">
                                {
                                    filteredReservation.map((book, index) => (
                                        <div key={index} className="col-xl-3">
                                            <div className="card border-none shadow-0 mt-0 shadow-sm rounded-bottom bg-white">
                                                <div className="card-header border-bottom border-light py-1">
                                                    <div className="d-flex align-items-center justify-content-between">
                                                        <span className="d-flex align-items-center">
                                                            <Tooltip title={book.type === "ONLINE" ? 'Online Request' : 'Walk-in Request'}>
                                                                <span className="material-icons-outlined mr-2" style={{ fontSize: '15px', cursor: 'default' }}>
                                                                    { book.type === "ONLINE" ? 'wifi' : 'directions_walk' }
                                                                </span>
                                                            </Tooltip>
                                                            
                                                            { book.trace_number }
                                                        </span>

                                                        <div className="d-flex align-items-center">
                                                            <div className={`px-2 py-0 mr-2 rounded elevation-1 bg-${['ACTIVE'].includes(book.status) ? 'primary' : ['COMPLETED'].includes(book.status) ? 'success' : ['FOR CSM'].includes(book.status) ? 'warning' : 'danger'}`}>
                                                                { book.status }
                                                            </div>

                                                            <Link className="text-muted" to={`/welcome/admin/library/my-requests/view/${book.trace_number}`}>
                                                                <Tooltip title="View">
                                                                    <span className="material-icons-outlined mt-1">launch</span>
                                                                </Tooltip>
                                                            </Link>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="card-body pb-3">
                                                    <div className="row mb-3">
                                                        {
                                                            book.borrowed_books.slice(0, 3).map((book, index) => (
                                                                <div className="col-3 px-1">
                                                                    <img className="img-fluid rounded" key={index} src={`${urlWithoutToken}/book-uploaded-files/image/${book.books.photo}`} />
                                                                </div>
                                                            ))
                                                        }

                                                        {
                                                            book.borrowed_books.length > 3 &&
                                                            <div className="col-3 d-flex justify-content-center align-items-center bg-light rounded" style={{  userSelect: 'none' }}>
                                                                +{book.borrowed_books.length - 3} more
                                                            </div>
                                                        }
                                                    </div>

                                                    <div className="text-muted">{`${formatDateToReadable(book.from_date)} to ${formatDateToReadable(book.to_date)} ${countDays(book.from_date, book.to_date)}`}</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                }
                            </div>

                            <TablePagination
                                component="div"
                                count={filteredReservation.length}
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
                                labelRowsPerPage={"Requests per page:"}
                            />
                        </> : <NoDataFound message="No data found." />
            }
            
        </>
    )
}

export default LMRContent;
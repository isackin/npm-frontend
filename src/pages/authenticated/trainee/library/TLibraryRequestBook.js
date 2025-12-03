import { useEffect, useState, useMemo  } from "react";
import PageName from "../../components/PageName";
import { Link, useNavigate } from "react-router-dom";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import useGetToken from "../../../../hooks/useGetToken";
import axios from "axios";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
import DropdownMenu from "../../components/DropdowMenu";
import NoDataFound from "../../components/NoDataFound";
import NMPDataTable from "../../components/NMPDataTable/NMPDataTable";
import TShowBookInfo from "./components/TShowBookInfo";
import TRequestBook from "./components/TRequestBook";
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import { Chip, Badge, styled } from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import { badgeClasses } from '@mui/material/Badge';
import useShowToaster from './../../../../hooks/useShowToaster';

const TLibraryRequestBook = () => {
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [books, setBooks] = useState([]);
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const [book_id, setBook_id] = useState([]);
    const [isclicked, setIsclicked] = useState(false);
    const [errorCart, setErrorCart] = useState(false);
    const [success, setSuccess] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedTrainings, setSelectedTrainings] = useState([]);
    const [availableCategories, setAvailableCategories] = useState([]);
    const [availableTrainings, setAvailableTrainings] = useState([]);

    const GetBooks = async (isInitialLoad) => {
        try {
            setLoading(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/libraries/get_all_books`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            
            if(response.status === 200) {
                setBooks(response.data.books);
                console.log("qwe",response.data.books);
                
                // Extract unique categories and trainings for filters
                const categories = [...new Set(response.data.books.data?.map(book => book.books.catalog.category.name) || [])];
                const trainings = [...new Set(response.data.books.data?.map(book => book.training.module.name) || [])];
                
                setAvailableCategories(categories);
                setAvailableTrainings(trainings);
            } 
        } catch (error) {
            return console.log(error);
            
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        GetBooks(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(!isModalOpen) {
            const interval = setInterval(() => GetBooks(false), 2000);
            return () => clearInterval(interval);
        }
    }, [isModalOpen]);

    const AddToCart = async (book_id) =>{
        try {
            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('book_id', book_id);
            const response = await axios.post(`${url}/libraries/add_book`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

        } catch (error){
            setErrorCart(true);
            return console.log(error);
            
            if (error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            setIsclicked(true);
            setSuccess(true);
        }
    }

    // Handle category filter
    const handleCategoryFilter = (category) => {
        setSelectedCategories(prev => 
            prev.includes(category) 
                ? prev.filter(cat => cat !== category)
                : [...prev, category]
        );
    };

    // Handle training filter
    const handleTrainingFilter = (training) => {
        setSelectedTrainings(prev => 
            prev.includes(training) 
                ? prev.filter(train => train !== training)
                : [...prev, training]
        );
    };

    // Clear all filters
    const clearAllFilters = () => {
        setSelectedCategories([]);
        setSelectedTrainings([]);
        setSearchTerm('');
    };

    // Use useMemo to compute filtered books based on search term and filters
    const filteredBooks = useMemo(() => {
        let result = books?.data || [];

        // Apply search filter
        if (searchTerm.trim()) {
            result = result.filter(book => 
                book.books.catalog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                book.books.catalog.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                book.books.catalog.category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                book.training.module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                book.books.catalog.publication_year.includes(searchTerm)
            );
        }

        // Apply category filters
        if (selectedCategories.length > 0) {
            result = result.filter(book => 
                selectedCategories.includes(book.books.catalog.category.name)
            );
        }

        // Apply training filters
        if (selectedTrainings.length > 0) {
            result = result.filter(book => 
                selectedTrainings.includes(book.training.module.name)
            );
        }

        return result;
    }, [books, searchTerm, selectedCategories, selectedTrainings]);

    const handleSearch = (event) => {
        setSearchTerm(event.target.value);
    };

    // Check if any filters are active
    const hasActiveFilters = selectedCategories.length > 0 || selectedTrainings.length > 0 || searchTerm.trim() !== '';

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
                    'url': '/welcome/trainee/library/request-book'
                }
            ]} />
            
            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border-0 elevation-0">
                                <div className="card-body">
                                    {loading ?
                                    <SkeletonLoader onViewMode={'update'} />
                                    :
                                    <>
                                    <div className="row align-items-center mb-2">
                                        <div className="col-xl-11 col-lg-10 col-md-9 col-sm-8 col-9">
                                            <TextField
                                                size="small"
                                                fullWidth
                                                placeholder="Search by title, author, category, training, or year..."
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
                                                            <IconButton size="small">
                                                                <FilterListIcon />
                                                            </IconButton>
                                                        </InputAdornment>
                                                    ),
                                                }}
                                            />
                                        </div>
                                        <div className="col-xl-1 col-lg-2 col-md-3 col-sm-2 col-3 d-flex align-items-center">
                                            <IconButton
                                                data-toggle="modal" data-target={`#book_info`}
                                                onClick={() => {
                                                    setIsModalOpen(true)}}
                                                className="bg-primary">
                                                <AddShoppingCartIcon fontSize="small" className="text-white"/>
                                            </IconButton>

                                            <TShowBookInfo 
                                                isModalOpen={isModalOpen}
                                                callbackFunction={(e) => {
                                                    setIsModalOpen(e);
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-2 mb-3">
                                        {hasActiveFilters && (
                                            <Chip 
                                                label="Clear All Filters" 
                                                variant="outlined" 
                                                onClick={clearAllFilters}
                                                onDelete={clearAllFilters}
                                                className="mr-2 mb-2"
                                                color="primary"
                                                size="small"
                                            />
                                        )}

                                        <div className="mb-2">
                                            <small className="text-muted d-block mb-1">Filter by Category:</small>
                                            {availableCategories.map(category => (
                                                <Chip 
                                                    key={category}
                                                    label={category}
                                                    variant={selectedCategories.includes(category) ? "filled" : "outlined"}
                                                    color={selectedCategories.includes(category) ? "primary" : "default"}
                                                    onClick={() => handleCategoryFilter(category)}
                                                    className="mr-2 mb-2"
                                                    size="small"
                                                    clickable
                                                />
                                            ))}
                                        </div>

                                        <div className="mb-2">
                                            <small className="text-muted d-block mb-1">Filter by Training:</small>
                                            {availableTrainings.map(training => (
                                                <Chip 
                                                    key={training}
                                                    label={training}
                                                    variant={selectedTrainings.includes(training) ? "filled" : "outlined"}
                                                    color={selectedTrainings.includes(training) ? "secondary" : "default"}
                                                    onClick={() => handleTrainingFilter(training)}
                                                    className="mr-2 mb-2"
                                                    size="small"
                                                    clickable
                                                />
                                            ))}
                                        </div>

                                        {(selectedCategories.length > 0 || selectedTrainings.length > 0) && (
                                            <div className="mb-2">
                                                <small className="text-muted d-block mb-1">Active Filters:</small>
                                                {selectedCategories.map(category => (
                                                    <Chip 
                                                        key={`active-${category}`}
                                                        label={`Category: ${category}`}
                                                        variant="filled"
                                                        color="primary"
                                                        onDelete={() => handleCategoryFilter(category)}
                                                        className="mr-2 mb-2"
                                                        size="small"
                                                    />
                                                ))}
                                                {selectedTrainings.map(training => (
                                                    <Chip 
                                                        key={`active-${training}`}
                                                        label={`Training: ${training}`}
                                                        variant="filled"
                                                        color="secondary"
                                                        onDelete={() => handleTrainingFilter(training)}
                                                        className="mr-2 mb-2"
                                                        size="small"
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="mb-3">
                                        <small className="text-muted">
                                            Showing {filteredBooks.length} of {books?.data?.length || 0} books
                                            {hasActiveFilters && " (filtered)"}
                                        </small>
                                    </div>

                                    <>
                                    <div className="row">
                                        {filteredBooks.map((book, index) => (
                                            <div key={book.id} className="col-xl-2 col-lg-4 col-md-6 mb-4">
                                                <div className="card h-100 shadow-sm">
                                                    <div className="card-img-top d-flex align-items-center justify-content-center" 
                                                        style={{ height: '180px', overflow: 'hidden', backgroundColor:"#cee6ff" }}>
                                                        <div className="text-muted">
                                                            <Link target="_blank" to={`${urlWithoutToken}/book-images/${book?.books?.photo}`}>
                                                                <img 
                                                                    src={`${urlWithoutToken}/book-images/${book?.books?.photo}`} 
                                                                    alt={`book_alt_${book?.books?.id}`} 
                                                                    style={{ 
                                                                        maxHeight: '100%', 
                                                                        maxWidth: '100%', 
                                                                        objectFit: 'contain' 
                                                                    }}
                                                                />
                                                            </Link>
                                                        </div>
                                                    </div>

                                                    <div className="card-body d-flex flex-column p-3" style={{backgroundColor:"#f2f8ffff"}}>
                                                        <h6 className="card-title text-truncate mb-2" title={book?.books?.catalog.title}>
                                                            {book?.books?.catalog.title}
                                                        </h6>
                                                    
                                                    <div className="mb-2">
                                                        <span className="badge bg-primary text-truncate" style={{ maxWidth: '100%' }}>
                                                        {book?.books?.catalog.category?.name}
                                                        </span>
                                                    </div>

                                                    <div className="mb-2">
                                                        <span className="badge bg-secondary text-truncate" style={{ maxWidth: '100%' }}>
                                                        {book.training.module.name}
                                                        </span>
                                                    </div>
                                                    
                                                    <div className="d-flex align-items-center justify-content-between mt-auto">
                                                        <div className="d-flex align-items-center text-muted">
                                                            <small>{book?.books?.copies_count} available</small>
                                                        </div>
                                                        <div className="d-flex gap-1">
                                                            <button
                                                                onClick={() => {
                                                                    console.log("try", book?.books?.id);
                                                                    setBook_id([book?.books?.id]);
                                                                    AddToCart(book?.books?.id);
                                                                }}
                                                                className="btn btn-sm btn-outline-primary border-0">
                                                                {isclicked ? (
                                                                    success ? (
                                                                        <div className="d-flex align-items-center text-success">
                                                                            <span className="material-icons-outlined">check_circle</span>
                                                                            Added
                                                                        </div>
                                                                    ) : errorCart ? (
                                                                        <div className="d-flex align-items-center text-danger">
                                                                            <span className="material-icons-outlined">error</span>
                                                                            Error
                                                                        </div>
                                                                    ) : (
                                                                        <div className="d-flex align-items-center">
                                                                            <span className="material-icons-outlined">hourglass_empty</span>
                                                                            Adding...
                                                                        </div>
                                                                    )
                                                                ) : (
                                                                    'Add to Cart'
                                                                )}
                                                            </button>

                                                            <button 
                                                            data-toggle="modal" data-target={`#request_book_${book?.id}`}
                                                            onClick={() => {
                                                                setBook_id([book?.books?.id])
                                                                setIsModalOpen(true)
                                                            }}
                                                            className="btn btn-sm btn-outline-primary border-0">
                                                                view
                                                            </button>
                                                            <TRequestBook 
                                                            id={book?.id}
                                                            ids={book_id}
                                                            data={book}
                                                            callbackFunction={(e) => {
                                                                setIsModalOpen(e);
                                                            }}
                                                        />
                                                        </div>
                                                    </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    
                                    {filteredBooks.length === 0 && !loading && (
                                        <NoDataFound message="No books found matching your search criteria." />
                                    )}

                                    {/* <Stack spacing={2} className="d-flex align-items-center justify-content-end mt-4">
                                        <Pagination count={5} variant="outlined" shape="rounded" />
                                    </Stack> */}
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
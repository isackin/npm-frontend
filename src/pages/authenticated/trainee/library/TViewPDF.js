
import SearchIcon from '@mui/icons-material/Search';
import { Button, Chip, InputAdornment, TextField } from '@mui/material';
import axios from 'axios';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { Link, useNavigate } from 'react-router-dom';
import useGetToken from '../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../hooks/useSystemURLCon';
import NoDataFound from '../../components/NoDataFound';
import TablePaginationTemplate from '../../components/TablePaginationTemplate';
import PageName from './../../components/PageName';
import TPDFVIew from './TPDFView';

const TViewPDF = () => {

    const { url, urlWithoutToken } = useSystemURLCon();
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const [pagination, setPagination] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalIndex, setModalIndex] = useState(null);
    const [loading, setLoading] = useState(false);
    const [pdf, setPdf] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedTrainings, setSelectedTrainings] = useState([]);
    const [PDF_id, setPDF_id] = useState(null);
    const [PDF_data, setPDF_data] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);


    useEffect(() => {
        GetRequests(true, 1);
        return () => { };
    }, []);

    const GetRequests = async (isInitialLoad, page = 1) => {
        try {
            setLoading(isInitialLoad);
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/libraries/pdfs`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.status === 200) {
                setPdf(response.data.data || []);
                setPagination(response.data);
                setCurrentPage(response.data.meta?.current_page || page);
            }
        } catch (error) {
            return console.log(error);
            setPdf([]);

            if (error?.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
        }
    };
    const pdf_filter = useMemo(() => {
        let result = Array.isArray(pdf) ? pdf : [];


        if (searchTerm.trim()) {
            result = result.filter(book => {
                return (
                    (book?.book_author || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (book?.book_genre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (book?.book_isbn || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (book?.book_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (book?.book_publication_year || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (book?.book_bibliography || '').toLowerCase().includes(searchTerm.toLowerCase())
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
    }, [pdf, searchTerm, selectedCategories, selectedTrainings]);

    const handleSearch = (event) => {
        setSearchTerm(event.target.value);
    };
    const handlePageChange = (event, page) => {
        setCurrentPage(page);
        GetRequests(false, page);
    };
    const isMobile = useMediaQuery({ maxWidth: 768 });
    return (
        <>
            <PageName pageName={[
                {
                    'name': 'Trainee',
                    'last': false
                },
                {
                    'name': 'Enrolled',
                    'last': true,
                    'address': '/welcome/admin/trainee/Library'
                }
            ]} />
            {isModalOpen && modalIndex === 1 && (
                <TPDFVIew
                    PDF_id={PDF_id}
                    PDF_data={PDF_data}
                    callbackFunction={() => {
                        setIsModalOpen(false)
                        setModalIndex(null);
                        setPDF_data(null);
                        setPDF_id(null);
                    }}
                />
            )
            }
            <section className="content border-0">
                <div className="container-fluid border-0">
                    <div className="row fade-up border-0">
                        <div className="col-xl-12 border-0">
                            <div className="card border-0">
                                <div className="card-body border-0">
                                    <div className="col-xl-12">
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
                                    <div className="row g-4 mt-2">
                                        {pdf_filter.slice((page * rowsPerPage), ((page * rowsPerPage) + rowsPerPage)).map((pdf, index) => {
                                            return <div key={index} className="col-6 col-sm-6 col-md-6 col-lg-4 col-xl-3 mb-3 mt-3">
                                                <div
                                                    className="card h-100 border-0 shadow-md"
                                                    style={{
                                                        borderRadius: "4px",
                                                        overflow: "hidden",
                                                        transition: "transform 0.2s, box-shadow 0.2s",
                                                    }}
                                                >
                                                    <div
                                                        className="position-relative"
                                                        style={{ height: isMobile ? "100px" : "180px", backgroundColor: "#f8f9fa" }}
                                                    >
                                                        <Link target="_blank" to={`/welcome/trainee/library/view/${pdf.book_id}/${pdf.isbn}`} >
                                                            <img
                                                                src={`${urlWithoutToken}/book-uploaded-files/image/${pdf?.book_photo || 'default.png'}`}
                                                                alt={pdf?.book_title || 'Book cover'}
                                                                className="w-100 h-100"
                                                                style={{
                                                                    objectFit: 'cover',
                                                                    cursor: 'pointer'
                                                                }}
                                                            />
                                                        </Link>
                                                        {dayjs().diff(pdf?.book_to_date, "day") > 0 && (
                                                            <div className="position-absolute" style={{ bottom: 'px', left: '12px' }}>
                                                                <Chip
                                                                    icon={<span className="material-icons-outlined" style={{ fontSize: '16px' }}>check_circle</span>}
                                                                    label="EXPIRE"
                                                                    size="small"
                                                                    color="error"
                                                                    style={{
                                                                        fontWeight: '600',
                                                                        fontSize: '11px'
                                                                    }}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="card-body d-flex flex-column pb-0" style={{ backgroundColor: "#ffffff" }}>
                                                        <h6
                                                            className="card-title font-weight-bold"
                                                            style={{
                                                                fontSize: isMobile ? '12px' : "15px",
                                                                lineHeight: "1.4",
                                                                height: isMobile ? '20px' : "42px",
                                                                overflow: "hidden",
                                                                display: "-webkit-box",
                                                                WebkitLineClamp: 2,
                                                                WebkitBoxOrient: "vertical",
                                                                color: "#202124",
                                                            }}
                                                        >
                                                            {pdf?.book_title}
                                                        </h6>

                                                        <div className={`d-flex align-items-center ${isMobile ? '' : 'mb-1'}`}>
                                                            <span className="material-icons-outlined text-muted" style={{ fontSize: isMobile ? '12px' : "16px" }}>
                                                                person_outline
                                                            </span>
                                                            <span className="text-truncate ml-2" style={{ fontSize: isMobile ? '12px' : "13px", color: "#5f6368" }}>
                                                                {pdf?.book_author}
                                                            </span>
                                                        </div>

                                                        <div className={`d-flex align-items-center ${isMobile ? '' : 'mb-1'}`}>
                                                            <span className="material-icons-outlined text-muted" style={{ fontSize: isMobile ? '12px' : "16px" }}>
                                                                category
                                                            </span>
                                                            <span className="text-truncate ml-2" style={{ fontSize: isMobile ? '12px' : "13px", color: "#5f6368" }}>
                                                                {pdf?.book_genre}
                                                            </span>
                                                        </div>

                                                        <p
                                                            className="text-muted mb-2 text-truncate"
                                                            style={{
                                                                fontSize: isMobile ? '10px' : "12px",
                                                                lineHeight: "1.5",
                                                                overflow: "hidden",
                                                                display: "-webkit-box",
                                                                WebkitLineClamp: 3,
                                                                WebkitBoxOrient: "vertical",
                                                            }}
                                                        >
                                                            {pdf?.book_description}
                                                        </p>

                                                        <div className="" >
                                                            <div className="row no-gutters">

                                                                <div className="col pl-2">
                                                                    <Button
                                                                        variant="outlined"
                                                                        fullWidth
                                                                        size="small"
                                                                        style={{
                                                                            textTransform: "none",
                                                                            fontWeight: "600",
                                                                            borderRadius: "4px",
                                                                            fontSize: isMobile ? '12px' : "13px",
                                                                            height: isMobile ? '30px' : "40px",
                                                                            boxShadow: "none",
                                                                        }}
                                                                        data-toggle="modal"
                                                                        data-target={`#PDF_${pdf?.book_id}`}
                                                                        target="_blank"
                                                                        onClick={() => {
                                                                            navigate(`/welcome/trainee/library/view/${pdf.book_id}`);
                                                                            setPDF_id(pdf?.book_id);
                                                                            setPDF_data(pdf);
                                                                            setIsModalOpen(true);
                                                                            setModalIndex(1);
                                                                        }}
                                                                    >
                                                                        View PDF
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        })}
                                    </div>
                                </div>
                                    {/* {pdf?.length > 0 ? pdf?.length < 0 && ( */}
                                            <TablePaginationTemplate
                                                dataset={pdf}
                                                rowsPerPage={rowsPerPage}
                                                rowsPerPageOptions={[4, 8, 12, 40]}
                                                page={page}
                                                labelRowsPerPage={"Books per page:"}
                                                callbackFunction={(e) => {
                                                    setRowsPerPage(e.rows);
                                                    setPage(e.page);
                                                }}
                                            />
                                    {/* ) : <NoDataFound message="No books found matching your search criteria." />} */}
                              
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default TViewPDF;
/* global $ */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from 'react-router-dom';
import useGetToken from './../../../../../hooks/useGetToken';
import axios from 'axios';
import useSystemURLCon from './../../../../../hooks/useSystemURLCon';
import useShowToaster from './../../../../../hooks/useShowToaster';
import SkeletonLoader from './../../../components/SkeletonLoader/SkeletonLoader';
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { Accordion, AccordionDetails, AccordionSummary, FormControl, InputLabel, MenuItem, Select, TextField, Typography } from "@mui/material";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import useShowSubmitLoader from './../../../../../hooks/useShowSubmitLoader';
import NoDataFound from './../../../components/NoDataFound';

const TShowBookInfo = ({ id, callbackFunction, isModalOpen }) => {
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [cartData, setCartData] = useState([]);
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const [loading, setLoading] = useState(true);
    
    const [showMore, setShowMore] = useState([]);
    const [expanded, setExpanded] = useState(`panel1_${id}`);

    const [toDate, setToDate] = useState(null);
    const [fromDate, setFromDate] = useState(dayjs().add(1, 'day'));
    const [purpose, setPurpose] = useState('');
    const [otherPurpose, setOtherPurpose] = useState('');
    const [isClicked, setIsClicked] = useState(false);
    const [errorCart, setErrorCart] = useState(false);
    const [success, setSucess] = useState(false);


    
    const handleClose = () => {
        callbackFunction(false);
            setCartData([]);
            setLoading(false);
        // setShowMore(false);
        $(`#book_info`).modal('hide');
    }


    useEffect(()=>{
        if(isModalOpen === true){
            GetBooks(true);
        }
    },[isModalOpen])


    useEffect(() => {
        cartData.forEach((d, _) => {
            setShowMore(s => [...s, {
                'bookId' : d.id,
                'show' : true
            }]);
        });
    }, [cartData]);

    const handleChange = (panel) => (_, isExpanded) => {
        setExpanded(isExpanded ? panel : false);
    };

        //remove to cart
    const RemoveToCart = async (book_id) =>{
        try {
            setIsClicked(true);
            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('book_id[]', [book_id]);
            const response = await axios.post(`${url}/libraries/remove_book`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

        } catch (error){
            setErrorCart(true);
            // return console.log(error);
            if (error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            GetBooks(false);
            setSucess(true);

        }
    }
        //get cart
    const GetBooks = async (isInitialLoad) => {
        try {

            setLoading(isInitialLoad);
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/libraries/get_cart`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            
            if(response.status === 200) {
                setCartData(response.data.books);
                console.log("response",response.data.books);
                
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
        //batch request
    const ProcessRequest = async () =>{
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`request_book_toast_${id}`);
            
            const token = getToken('csrf-token');
            const formData = new FormData();
            cartData.forEach((i) => formData.append('book_id[]', i.book.id));
            formData.append('from', fromDate);
            formData.append('to', toDate);
            formData.append('purpose', purpose === "reason13" ? otherPurpose : purposeList.find((p) => p.id === purpose)?.text);
            const response = await axios.post(`${url}/libraries/request_books`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch (error){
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
            $(`#book_info`).modal('hide');        
            setShowLoader(false);
        }
    }
    const purposeList = [
        { id: "reason1", text : "Access required training materials that aren't online" },
        { id: "reason2", text : "Dive deeper into topics covered in class" },
        { id: "reason3", text : "Prepare for exams or certification tests" },
        { id: "reason4", text : "Read case studies and real-world examples" },
        { id: "reason5", text : "Build research and critical-thinking skills" },
        { id: "reason6", text : "Stay current with industry trends and best practices" },
        { id: "reason7", text : "Explore supplementary subjects that broaden skill sets" },
        { id: "reason8", text : "Have a quiet, focused environment for reading" },
        { id: "reason9", text : "Reference specific chapters while working on projects" },
        { id: "reason10", text : "Develop a habit of continuous, self-directed learning" },
        { id: "reason11", text : "Improve vocabulary and professional communication" },
        { id: "reason12", text : "Gain diverse perspectives from authors worldwide" },
        { id: "reason13", text : "Other" }
    ];
    return (
        
        <><Toast callbackFunction={()=> GetBooks(false)}/><SubmitLoadingAnim cls="loader" />
            <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`book_info`}>
                <div className="modal-dialog modal-lg modal-dialog-scrollable">
                    <div className="modal-content shadow rounded-0">
                        <div className="modal-header text-bold">
                            <div className="modal-title">
                                Book Details
                            </div>
                        </div>
                {loading ?
                    <SkeletonLoader onViewMode={'update'} />
                    : cartData.length > 0
                                                ? 
                    <>
                        <div className="modal-body bg-light px-4 pt-2">
                            <div className="row">
                                <div className="col-xl-6">
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DemoContainer components={['DatePicker']}>
                                            <DatePicker 
                                                minDate={dayjs()}
                                                value={fromDate} 
                                                onChange={(e) => setFromDate(e)} 
                                                label={<p>From Date <span className='text-danger'>*</span></p>} 
                                                sx={{ width: '100%' }} 
                                            />
                                        </DemoContainer>
                                    </LocalizationProvider>
                                </div>

                                <div className="col-xl-6">
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DemoContainer components={['DatePicker']}>
                                            <DatePicker 
                                                minDate={fromDate}
                                                value={toDate} 
                                                onChange={(e) => setToDate(e)} 
                                                label={<p>To Date <span className='text-danger'>*</span></p>} 
                                                sx={{ width: '100%' }} 
                                            />
                                        </DemoContainer>
                                    </LocalizationProvider>
                                </div>

                                <div className={`col-xl-12 ${purpose !== "reason13" && 'mb-2'}`}>
                                    <FormControl fullWidth margin="dense">
                                        <InputLabel id={`demo-simple-purpose-${id}`}>Purpose <span className='text-danger'>*</span></InputLabel>
                                        <Select
                                            labelId={`demo-simple-purpose-${id}`}
                                            id={`demo-simple-purpose-${id}`}
                                            value={purpose}
                                            label={<><span>Purpose <span className='text-danger'>*</span></span></>}
                                            onChange={(e) => setPurpose(e.target.value)}
                                        >
                                            {
                                                purposeList.map((purpose, index) => (
                                                    <MenuItem key={index} value={purpose.id}>{ purpose.text }</MenuItem>
                                                ))
                                            }
                                        </Select>
                                    </FormControl>
                                </div>

                                {
                                    purpose === "reason13" &&
                                    <div className="col-xl-12 mb-2">
                                        <TextField
                                            margin='dense'
                                            fullWidth
                                            id="outlined-multiline-static-header-1"
                                            label={<><span>Other Purpose <span className='text-danger'>*</span></span></>}
                                            multiline
                                            value={otherPurpose}
                                            onChange={(e) => setOtherPurpose(e.target.value)}
                                            rows={3}
                                            slotProps={{ htmlInput: { maxLength: 200 } }}
                                        />
                                    </div>
                                }
                            </div>

                            <Accordion defaultExpanded disableGutters={true} expanded={expanded === `panel1_${id}`} onChange={handleChange(`panel1_${id}`)}>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel1bh-content" id={`panel1bh-header_${id}`}>
                                    <Typography component="span" sx={{ width: '50%', flexShrink: 0 }}>
                                        <i className='fas fa-book mr-2'></i> Requesting
                                    </Typography>
                                </AccordionSummary>

                                <AccordionDetails className="pt-0">
                                    
                                    {
                                        loading 
                                        ? <SkeletonLoader onViewMode={'update'} />
                                        : cartData.map((book, index) => (
                                            <div className={`row pt-2 ${index !== cartData.length - 1 && 'mb-2'}`}>
                                                <div className="col-xl-4 mb-2 text-center">
                                                    <img 
                                                        src={`${urlWithoutToken}/book-images/${book.book?.photo}`} 
                                                        className="img-fluid rounded shadow" 
                                                        alt={`book_alt_${book.book?.id}`} 
                                                        style={{ height: '300px', objectFit: 'cover', width: '100%' }}
                                                    />
                                                </div>

                                                <div className="col-xl-8">
                                                    <div className="row" style={{ marginBottom: '10px' }}>
                                                        <div className="col-xl-4">
                                                            <div className="d-flex text-bold align-items-center justify-content-between">
                                                                Title <span>:</span>
                                                            </div>
                                                        </div>
                                                        <div className="col-xl-8">{book.book_catalog?.title}</div>
                                                    </div>

                                                    <div className="row" style={{ marginBottom: '10px' }}>
                                                        <div className="col-xl-4">
                                                            <div className="d-flex text-bold align-items-center justify-content-between">
                                                                Category <span>:</span>
                                                            </div>
                                                        </div>
                                                        <div className="col-xl-8">{book.book_category?.name}</div>
                                                    </div>

                                                    <div className="row" style={{ marginBottom: '10px' }}>
                                                        <div className="col-xl-4">
                                                            <div className="d-flex text-bold align-items-center justify-content-between">
                                                                Author <span>:</span>
                                                            </div>
                                                        </div>
                                                        <div className="col-xl-8">{book.book_catalog?.author || 'N/A'}</div>
                                                    </div>

                                                    <div className="row" style={{ marginBottom: '10px' }}>
                                                        <div className="col-xl-4">
                                                            <div className="d-flex text-bold align-items-center justify-content-between">
                                                                Language <span>:</span>
                                                            </div>
                                                        </div>
                                                        <div className="col-xl-8">{book.book_catalog?.language || 'N/A'}</div>
                                                    </div>

                                                    <div className="row" style={{ marginBottom: '10px' }}>
                                                        <div className="col-xl-4">
                                                            <div className="d-flex text-bold align-items-center justify-content-between">
                                                                Edition <span>:</span>
                                                            </div>
                                                        </div>
                                                        <div className="col-xl-8">{book.books_catalog?.edition || 'N/A'}</div>
                                                    </div>

                                                    <div className="row" style={{ marginBottom: '10px' }}>
                                                        <div className="col-xl-4">
                                                            <div className="d-flex text-bold align-items-center justify-content-between">
                                                                Bibliography <span>:</span>
                                                            </div>
                                                        </div>
                                                        <div className="col-xl-8">{book.book_catalog?.bibliography || 'N/A'}</div>
                                                    </div>

                                                    <div className="row" style={{ marginBottom: '10px' }}>
                                                        <div className="col-xl-4">
                                                            <div className="d-flex text-bold align-items-center justify-content-between">
                                                                Publication Year <span>:</span>
                                                            </div>
                                                        </div>
                                                        <div className="col-xl-8">{book.book_catalog?.publication_year || 'N/A'}</div>
                                                    </div>

                                                    <div className="row" style={{ marginBottom: '10px' }}>
                                                        <div className="col-xl-4">
                                                            <div className="d-flex text-bold align-items-center justify-content-between">
                                                                Available Copies <span>:</span>
                                                            </div>
                                                        </div>
                                                        <div className="col-xl-4">
                                                            {book.book?.copies_count}
                                                        </div>
                                                        <div className='col-xl-4'>
                                                            <button type='button' className='btn btn-default elevation-1 bg-danger text-white' 
                                                                onClick={() => {
                                                                    setIsClicked(true);
                                                                    RemoveToCart(book.book_details.id);
                                                                }}>
                                                                {isClicked ? (
                                                                    <>
                                                                        <i className='fas fa-spinner text-danger mr-1 text-white'></i>
                                                                        Loading
                                                                    </>
                                                                ): success ? (
                                                                    <>
                                                                        <i className='fas fa-check text-danger mr-1 text-white'></i>
                                                                        success
                                                                    </>
                                                                ) : errorCart ? (
                                                                    <>
                                                                        <i className='fas fa-circle-exclamation text-danger mr-1 text-white'></i>
                                                                        Error
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <i className='fas fa-trash text-danger mr-1 text-white'></i>
                                                                        Remove
                                                                    </>
                                                                )}
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div className="alert alert-light mt-3" style={{ lineHeight: '1.30' }}>
                                                        <strong>Description: </strong>
                                                        {  
                                                            String(book.book_catalog?.description).length > 300  
                                                                ? <>
                                                                    { String(book.book_catalog?.description).substring(0, showMore.find((s, _) => 
                                                                        s.bookId === book.book.id && !s.show) ? book.book_catalog?.description.length : 297) } 
                                                                    <Link to="" onClick={() => {
                                                                        const data = showMore.find((s, _) => s.bookId === book.book.book_id);
                                                                        setShowMore(prevItems => prevItems.map(item => 
                                                                            item.bookId === book.book_id ? { 
                                                                                ...item, 
                                                                                show: !data.show 
                                                                            } : item
                                                                        ));
                                                                    }} className="ml-2 text-primary">
                                                                        { showMore.find((s, _) => s.bookId === book.book_id && !s.show) ? 'Read less' : ' ... Read more' }
                                                                    </Link>
                                                                </> : book.book_catalog?.description
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                </AccordionDetails>
                            </Accordion>
                        </div>
                        </>
                         : <NoDataFound message="No book request yet." />
}

                        <div className='modal-footer py-1'>
                            <buton type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-1'></i> Close
                            </buton>
                            <buton
                                disabled={!fromDate || !toDate || !purpose || (purpose === "reason13" && !otherPurpose)}
                                type='button' className='btn btn-primary elevation-1 mr-1' onClick={() => ProcessRequest()}>
                                <i className='fas fa-paper-plane text-white mr-1'></i> Batch Request
                            </buton>
                            
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default TShowBookInfo;
/* global $ */
import { useEffect, useState } from "react";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import { Link, useNavigate } from "react-router-dom";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Accordion, AccordionDetails, AccordionSummary, Typography } from "@mui/material";
import useGetToken from "../../../../../hooks/useGetToken";
import useShowSubmitLoader from "../../../../../hooks/useShowSubmitLoader";
import useShowToaster from "../../../../../hooks/useShowToaster";
import axios from "axios";
import ModalTemplate from './../../../components/ModalTemplate';

const TModalCancelRequest = ({ id, data, callbackFunction, from, dataReference }) => {
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [showMore, setShowMore] = useState([]);
    const [expanded, setExpanded] = useState(`panel1_${id}`);
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();

    const handleChange = (panel) => (_, isExpanded) => {
        setExpanded(isExpanded ? panel : false);
    };

    useEffect(() => {
        data.borrowedBooks.forEach((d, _) => {
            setShowMore(s => [...s, {
                'bookId' : d.id,
                'show' : true
            }]);
        });
    }, [data]);

    const handleClose = () => {
        callbackFunction(false);
        setShowMore([]);
        $(`#cancel_request_${id}`).modal('hide');
    }

    const ProcessCancel = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`cancel_request_toast_${id}`);
            
            const token = getToken('csrf-token');
            const formData = new FormData();
            data.borrowedBooks.forEach((item) => formData.append('book_id[]', item.book.id));
            
            const response = await axios.post(`${url}/libraries/cancel_book`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);   
        } catch (error) {
            if (error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
                       
            setShowLoader(false);
            $(`#cancel_request_${id}`).modal('hide');
        }
    }

    return (
        <>
            <Toast callbackFunction={handleClose}/>
            <SubmitLoadingAnim cls="loader" />
            <ModalTemplate
                id={`cancel_request_${id}`}
                size={'lg'}
                bodyClassName={'bg-light px-4 pt-4'}
                header={
                    <div className="modal-title">
                        Cancel Book Request
                    </div>
                }
                body={
                    <>
                    <p>Are you sure you want to cancel this request?</p>

                            <Accordion defaultExpanded disableGutters={true} expanded={expanded === `panel1_${id}`} onChange={handleChange(`panel1_${id}`)}>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel1bh-content" id={`panel1bh-header_${id}`}>
                                    <Typography component="span" sx={{ width: '50%', flexShrink: 0 }}>
                                        <i className='fas fa-book mr-2'></i> Cancellable Books
                                    </Typography>
                                </AccordionSummary>

                                <AccordionDetails className="pt-0">
                                    {
                                        data.borrowedBooks.filter((d) => !["CANCELLED", "RECEIVED", "LOST", "RETURNED", "REJECTED"].includes(d.status)).map((book, index) => (
                                            <>
                                                <div key={index} className={`row pt-2 ${index !== data.length - 1 && 'mb-2'}`}>
                                                    <div className="col-xl-4 mb-2 text-center">
                                                        <img src={`${urlWithoutToken}/book-images/${book.book.photo}`} className="img-fluid" alt={`book_alt_${book.book.id}`} />
                                                    </div>

                                                    <div className="col-xl-8">
                                                        <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                            <div className="col-xl-4">
                                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                                    Title <span>:</span>
                                                                </div>
                                                            </div>
                                                            <div className="col-xl-8">{ book.book_catalog.title }</div>
                                                        </div>

                                                        <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                            <div className="col-xl-4">
                                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                                    Category <span>:</span>
                                                                </div>
                                                            </div>
                                                            <div className="col-xl-8">{ book.book_category.name }</div>
                                                        </div>

                                                        <div className="row" style={{ marginBottom: '0.1px' }}>
                                                            <div className="col-xl-4">
                                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                                    Status <span>:</span>
                                                                </div>
                                                            </div>
                                                            <div className="col-xl-8">
                                                                <span className={`
                                                                    text-bold text-${['PENDING', 'DECLINED', 'LOST', "CANCELLED"].includes(dataReference.mainRequestDetails.status) 
                                                                    ? 'danger' : ['APPROVED'].includes(dataReference.mainRequestDetails.status) 
                                                                    ?  'warning' : ['RECEIVED', 'RETURNED'].includes(dataReference.mainRequestDetails.status) 
                                                                    ? 'success' : 'primary'}`}>
                                                                        {dataReference.mainRequestDetails.status}</span>
                                                            </div>
                                                        </div>

                                                        <div className="alert alert-light mt-3" style={{ lineHeight: '1.30' }}>
                                                            {  
                                                                String(book.book_catalog.description).length > 300  
                                                                    ? <>
                                                                        { String(book.book_catalog.description).substring(0, showMore.find((s, _) => s.bookId === book.id && !s.show) ? book.book_catalog.description.length : 297) } 
                                                                        <Link to="" onClick={() => {
                                                                            const data = showMore.find((s, _) => s.bookId === book.id);
                                                                            setShowMore(prevItems => prevItems.map(item => 
                                                                                item.bookId === book.id ? { 
                                                                                    ...item, 
                                                                                    show: !data.show 
                                                                                } : item
                                                                            ));
                                                                        }} className="ml-2 text-primary">
                                                                            { showMore.find((s, _) => s.bookId === book.id && !s.show) ? 'Read less' : ' ... Read more' }
                                                                        </Link>
                                                                    </> : book.book_catalog.description
                                                            }
                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                        ))
                                    }
                                </AccordionDetails>
                            </Accordion>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-1'></i> Close
                        </button>

                        <button type="submit" className="btn btn-primary elevation-1" disabled={["CANCELLED", "RECEIVED", "LOST", "RETURNED", "REJECTED"].includes(data.mainRequestDetails.status)} onClick={() => ProcessCancel()}>
                            <i className='fas fa-check mr-1'></i> Yes, Proceed
                        </button>
                    </>
                }
            />







            {/* <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`cancel_request_${id}`}>
                <div className="modal-dialog modal-lg modal-dialog-scrollable">
                    <div className="modal-content shadow rounded-0">
                        <div className="modal-header text-bold">
                            <div className="modal-title">
                                Cancel Book Request
                            </div>
                        </div>

                        <div className="modal-body bg-light px-4 pt-4">
                            <p>Are you sure you want to cancel this request?</p>

                            <Accordion defaultExpanded disableGutters={true} expanded={expanded === `panel1_${id}`} onChange={handleChange(`panel1_${id}`)}>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel1bh-content" id={`panel1bh-header_${id}`}>
                                    <Typography component="span" sx={{ width: '50%', flexShrink: 0 }}>
                                        <i className='fas fa-book mr-2'></i> Cancellable Books
                                    </Typography>
                                </AccordionSummary>

                                <AccordionDetails className="pt-0">
                                    {
                                        data.borrowedBooks.filter((d) => !["CANCELLED", "RECEIVED", "LOST", "RETURNED", "REJECTED"].includes(d.status)).map((book, index) => (
                                            <>
                                                <div key={index} className={`row pt-2 ${index !== data.length - 1 && 'mb-2'}`}>
                                                    <div className="col-xl-4 mb-2 text-center">
                                                        <img src={`${urlWithoutToken}/book-images/${book.book.photo}`} className="img-fluid" alt={`book_alt_${book.book.id}`} />
                                                    </div>

                                                    <div className="col-xl-8">
                                                        <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                            <div className="col-xl-4">
                                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                                    Title <span>:</span>
                                                                </div>
                                                            </div>
                                                            <div className="col-xl-8">{ book.book_catalog.title }</div>
                                                        </div>

                                                        <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                            <div className="col-xl-4">
                                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                                    Category <span>:</span>
                                                                </div>
                                                            </div>
                                                            <div className="col-xl-8">{ book.book_category.name }</div>
                                                        </div>

                                                        <div className="row" style={{ marginBottom: '0.1px' }}>
                                                            <div className="col-xl-4">
                                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                                    Status <span>:</span>
                                                                </div>
                                                            </div>
                                                            <div className="col-xl-8">
                                                                <span className={`
                                                                    text-bold text-${['PENDING', 'DECLINED', 'LOST', "CANCELLED"].includes(dataReference.mainRequestDetails.status) 
                                                                    ? 'danger' : ['APPROVED'].includes(dataReference.mainRequestDetails.status) 
                                                                    ?  'warning' : ['RECEIVED', 'RETURNED'].includes(dataReference.mainRequestDetails.status) 
                                                                    ? 'success' : 'primary'}`}>
                                                                        {dataReference.mainRequestDetails.status}</span>
                                                            </div>
                                                        </div>

                                                        <div className="alert alert-light mt-3" style={{ lineHeight: '1.30' }}>
                                                            {  
                                                                String(book.book_catalog.description).length > 300  
                                                                    ? <>
                                                                        { String(book.book_catalog.description).substring(0, showMore.find((s, _) => s.bookId === book.id && !s.show) ? book.book_catalog.description.length : 297) } 
                                                                        <Link to="" onClick={() => {
                                                                            const data = showMore.find((s, _) => s.bookId === book.id);
                                                                            setShowMore(prevItems => prevItems.map(item => 
                                                                                item.bookId === book.id ? { 
                                                                                    ...item, 
                                                                                    show: !data.show 
                                                                                } : item
                                                                            ));
                                                                        }} className="ml-2 text-primary">
                                                                            { showMore.find((s, _) => s.bookId === book.id && !s.show) ? 'Read less' : ' ... Read more' }
                                                                        </Link>
                                                                    </> : book.book_catalog.description
                                                            }
                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                        ))
                                    }
                                </AccordionDetails>
                            </Accordion>
                        </div>

                        <div className='modal-footer py-1'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-1'></i> Close
                            </button>

                            <button type="submit" className="btn btn-primary elevation-1" disabled={["CANCELLED", "RECEIVED", "LOST", "RETURNED", "REJECTED"].includes(data.mainRequestDetails.status)} onClick={() => ProcessCancel()}>
                                <i className='fas fa-check mr-1'></i> Yes, Proceed
                            </button>
                        </div>
                    </div>
                </div>
            </div> */}
        </>
    )
}

export default TModalCancelRequest;
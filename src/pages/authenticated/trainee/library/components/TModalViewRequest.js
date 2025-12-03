/* global $ */
import { useEffect, useState } from "react";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import { Link } from "react-router-dom";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Accordion, AccordionDetails, AccordionSummary, Typography } from "@mui/material";
import useDateFormat from "../../../../../hooks/useDateFormat";
import dayjs from "dayjs";
import ModalTemplate from './../../../components/ModalTemplate';

const TModalViewRequest = ({ id, data, callbackFunction, from, dataReference }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const [showMore, setShowMore] = useState([]);
    const [expanded, setExpanded] = useState(`panel1_${id}`);
    const { formatDateToReadable } = useDateFormat();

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
        $(`#view_book_request_${id}`).modal('hide');
    }

    return (
        <>
            <ModalTemplate
                id={`view_book_request_${id}`}
                size={'lg'}
                bodyClassName={'bg-light px-4 pt-4'}
                header={
                    <div className="modal-title">
                        Book Request Details
                    </div>
                }
                body={
                    <>
                    <div className='row mb-1'>
                                <div className='col-xl-2 text-bold'>Date Range</div>
                                <div className='col-xl-10'>{formatDateToReadable(data.mainRequestDetails.from_date)} - {formatDateToReadable(data.mainRequestDetails.to_date)} ({dayjs(data.mainRequestDetails.to_date).diff(data.mainRequestDetails.from_date, 'day')} days)</div>
                            </div>

                            <div className='row mb-1'>
                                <div className='col-xl-2 text-bold'>Purpose</div>
                                <div className='col-xl-10'>{ data.mainRequestDetails.purpose }</div>
                            </div>

                            <div className='row mb-3'>
                                <div className='col-xl-2 text-bold'>Requested on</div>
                                <div className='col-xl-10'>{ formatDateToReadable(data.mainRequestDetails.created_at) }</div>
                            </div>

                            <Accordion defaultExpanded disableGutters={true} expanded={expanded === `panel1_${id}`} onChange={handleChange(`panel1_${id}`)}>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel1bh-content" id={`panel1bh-header_${id}`}>
                                    <Typography component="span" sx={{ width: '50%', flexShrink: 0 }}>
                                        <i className='fas fa-book mr-2'></i> Requested Books
                                    </Typography>
                                </AccordionSummary>

                                <AccordionDetails className="pt-0">
                                    {
                                        data.borrowedBooks.map((book, index) => (
                                            <>
                                                <div key={index} className={`row pt-2 ${index !== data.length - 1 && 'mb-2'}`}>
                                                    <div className="col-xl-4 mb-2 text-center">
                                                        <Link to={`${urlWithoutToken}/book-images/${book.book.photo}`} target="_blank">
                                                            <img src={`${urlWithoutToken}/book-images/${book.book.photo}`} className="img-fluid" alt={`book_alt_${book.book.id}`} />
                                                        </Link>
                                                    </div>

                                                    <div className="col-xl-8">
                                                        <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                            <div className="col-xl-4">
                                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                                    Name <span>:</span>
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
                    </>
                }
            />

            {/* <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`view_book_request_${id}`}>
                <div className="modal-dialog modal-lg modal-dialog-scrollable">
                    <div className="modal-content text-dark shadow rounded-0">
                        <div className="modal-header text-bold">
                            <div className="modal-title">
                                Book Request Details
                            </div>
                        </div>

                        <div className="modal-body bg-light px-4 pt-4">
                            <div className='row mb-1'>
                                <div className='col-xl-2 text-bold'>Date Range</div>
                                <div className='col-xl-10'>{formatDateToReadable(data.mainRequestDetails.from_date)} - {formatDateToReadable(data.mainRequestDetails.to_date)} ({dayjs(data.mainRequestDetails.to_date).diff(data.mainRequestDetails.from_date, 'day')} days)</div>
                            </div>

                            <div className='row mb-1'>
                                <div className='col-xl-2 text-bold'>Purpose</div>
                                <div className='col-xl-10'>{ data.mainRequestDetails.purpose }</div>
                            </div>

                            <div className='row mb-3'>
                                <div className='col-xl-2 text-bold'>Requested on</div>
                                <div className='col-xl-10'>{ formatDateToReadable(data.mainRequestDetails.created_at) }</div>
                            </div>

                            <Accordion defaultExpanded disableGutters={true} expanded={expanded === `panel1_${id}`} onChange={handleChange(`panel1_${id}`)}>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel1bh-content" id={`panel1bh-header_${id}`}>
                                    <Typography component="span" sx={{ width: '50%', flexShrink: 0 }}>
                                        <i className='fas fa-book mr-2'></i> Requested Books
                                    </Typography>
                                </AccordionSummary>

                                <AccordionDetails className="pt-0">
                                    {
                                        data.borrowedBooks.map((book, index) => (
                                            <>
                                                <div key={index} className={`row pt-2 ${index !== data.length - 1 && 'mb-2'}`}>
                                                    <div className="col-xl-4 mb-2 text-center">
                                                        <Link to={`${urlWithoutToken}/book-images/${book.book.photo}`} target="_blank">
                                                            <img src={`${urlWithoutToken}/book-images/${book.book.photo}`} className="img-fluid" alt={`book_alt_${book.book.id}`} />
                                                        </Link>
                                                    </div>

                                                    <div className="col-xl-8">
                                                        <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                            <div className="col-xl-4">
                                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                                    Name <span>:</span>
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
                        </div>
                    </div>
                </div>
            </div> */}
        </>
    )
}

export default TModalViewRequest;
/* global $ */
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Accordion, AccordionDetails, AccordionSummary, Typography } from "@mui/material";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { useMediaQuery } from 'react-responsive';
import { Link } from "react-router-dom";
import useDateFormat from "../../../../../hooks/useDateFormat";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import ModalTemplate from './../../../components/ModalTemplate';



const TModalViewRequest = ({ id, data, callbackFunction, from }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const { formatDateToReadable } = useDateFormat();
    const [showMore, setShowMore] = useState([]);
    const [expanded, setExpanded] = useState(`panel1_${id}`);

    const handleChange = (panel) => (_, isExpanded) => {
        setExpanded(isExpanded ? panel : false);
    };

    useEffect(() => {
        (data.requested_books || []).forEach((d) => {
            setShowMore(s => [...s, {
                'bookId': d.book_id,
                'show': true
            }]);
        });
    }, [data]);

    const handleClose = () => {
        callbackFunction(false);
        setShowMore([]);
        $(`#view_book_request_${id}`).modal('hide');
    }
    const isMobile = useMediaQuery({ maxWidth: 768 });
    return (
        <>
            <ModalTemplate
                id={`view_book_request_${id}`}
                size={'lg'}
                bodyClassName={'bg-light px-4 pt-4'}
                header={
                    <div className="modal-title">
                        Book Details
                    </div>
                }
                body={
                    <>
                        <div className='row mb-1'>
                            <div className='col-xl-4 text-bold'>Primary Date Range</div>
                            <div className='col-xl-6'>
                                {formatDateToReadable(data?.requested_books[0].book_from)} - {formatDateToReadable(data?.requested_books[0].book_to)}
                                ({dayjs(data?.requested_books[0].book_to).diff(data?.requested_books[0].book_from, 'day')} days)
                            </div>
                        </div>

                        <div className='row mb-1'>
                            <div className='col-xl-4 text-bold'>Purpose</div>
                            <div className='col-xl-6'>{data.request_purpose}</div>
                        </div>

                        <div className='row mb-3'>
                            <div className='col-xl-4 text-bold'>Requested on</div>
                            <div className='col-xl-6'>
                                {data.created_at ? formatDateToReadable(data.created_at) : formatDateToReadable(data?.requested_books[0].book_from)}
                            </div>
                        </div>

                        {(data.requested_books || []).map((book, index) => (
                            <Accordion defaultExpanded disableGutters={true} expanded={expanded === `panel1_${index}`} onChange={handleChange(`panel1_${index}`)}>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel1bh-content" id={`panel1bh-header_${index}`}>
                                    <Typography component="span" className='text-primary' sx={{ width: '100%', flexShrink: 1 }} style={{ fontSize: '12px', }}>
                                        <div className='d-flex align-items-center'>
                                            <span className='text-bold'> <i className='fas fa-book mr-2'></i> {book.book_name}</span>
                                            <small className="text-muted small d-block mt-1 ml-3">
                                                {dayjs().diff(book.book_to, "day") > 0 ? (
                                                    <span className="badge bg-danger ml-2" style={{ fontSize: '10px' }}>
                                                        EXPIRED
                                                    </span>
                                                ) : (
                                                    <span className={`badge pb-1 ${book.book_status === "COMPLETED" ? "bg-success" :
                                                        book.book_status === "ACTIVE" ? "bg-primary" :
                                                            book.book_status === "CANCELLED" ? "bg-danger" :
                                                                book.book_status === "RECEIVED" ? "bg-success" :
                                                                    "bg-secondary"
                                                        }`} style={{ fontSize: '10px' }}>
                                                        {book.book_status}
                                                    </span>
                                                )}
                                            </small>
                                        </div>
                                    </Typography>
                                </AccordionSummary>

                                <AccordionDetails className="pt-0">
                                    <div key={index} className={`row pt-2 ${index !== (data.requested_books.length - 1) && 'mb-2'}`}>
                                        <div className="col-xl-4 mb-2 text-center">
                                            <Link to={`${urlWithoutToken}/book-uploaded-files/image/${book.book_photo}`} target="_blank">
                                                <img
                                                    src={`${urlWithoutToken}/book-uploaded-files/image/${book.book_photo}`}
                                                    className="img-fluid rounded"
                                                    alt={`book_alt_${book.book_id}`}
                                                    style={{ height: 'auto', objectFit: 'cover', width: '100%' }}
                                                />
                                            </Link>
                                        </div>

                                        <div className="col-xl-8">
                                            <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                <div className="col-xl-4 col-md-4 col-sm-4 col-4">
                                                    <div className="d-flex text-bold align-items-center justify-content-between">
                                                        Title <span>:</span>
                                                    </div>
                                                </div>
                                                <div className="col-xl-8 col-md-8 col-sm-8 col-8">{book.book_name}</div>
                                            </div>

                                            <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                <div className="col-xl-4 col-md-4 col-sm-4 col-4">
                                                    <div className="d-flex text-bold align-items-center justify-content-between">
                                                        Category <span>:</span>
                                                    </div>
                                                </div>
                                                <div className="col-xl-8 col-md-8 col-sm-8 col-8">{book.book_genre}</div>
                                            </div>

                                            <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                <div className="col-xl-4 col-md-4 col-sm-4 col-4">
                                                    <div className="d-flex text-bold align-items-center justify-content-between">
                                                        Author <span>:</span>
                                                    </div>
                                                </div>
                                                <div className="col-xl-8 col-md-8 col-sm-8 col-8">{book.book_author || 'N/A'}</div>
                                            </div>

                                            <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                <div className="col-xl-4 col-md-4 col-sm-4 col-4">
                                                    <div className="d-flex text-bold align-items-center justify-content-between">
                                                        ISBN <span>:</span>
                                                    </div>
                                                </div>
                                                <div className="col-xl-8 col-md-8 col-sm-8 col-8">{book.book_isbn || 'N/A'}</div>
                                            </div>
                                            <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                <div className="col-xl-4 col-md-4 col-sm-4 col-4">
                                                    <div className="d-flex text-bold align-items-center justify-content-between">
                                                        Bibliography <span>:</span>
                                                    </div>
                                                </div>
                                                <div className="col-xl-8 col-md-8 col-sm-8 col-8">{book.book_bibliography || 'N/A'}</div>
                                            </div>
                                            <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                <div className="col-xl-4 col-md-4 col-sm-4 col-4">
                                                    <div className="d-flex text-bold align-items-center justify-content-between">
                                                        Type <span>:</span>
                                                    </div>
                                                </div>
                                                <div className="col-xl-8 col-md-8 col-sm-8 col-8">{book.book_pdf === null ? 'Hard Copy' : 'PDF' || 'N/A'}</div>
                                            </div>
                                            <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                <div className="col-xl-4 col-md-4 col-sm-4 col-4">
                                                    <div className="d-flex text-bold align-items-center justify-content-between">
                                                        Date Range <span>:</span>
                                                    </div>
                                                </div>
                                                <div className="col-xl-8 col-md-8 col-sm-8 col-8">
                                                    <span className='mr-2'>{formatDateToReadable(book?.book_from)} - {formatDateToReadable(book?.book_to)}</span>

                                                    {dayjs(book?.book_to).diff(book?.book_from, 'day')} day(s)
                                                </div>
                                            </div>
                                            <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                <div className="col-xl-4 col-md-4 col-sm-4 col-4">
                                                    <div className="d-flex text-bold align-items-center justify-content-between">
                                                        Unique Identifier <span>:</span>
                                                    </div>
                                                </div>
                                                <div className="col-xl-8 col-md-8 col-sm-8 col-8">
                                                    {book?.book_ui || 'N/A'}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="alert alert-light mt-3" style={{ lineHeight: '1.30' }}>
                                            {String(book.book_description || '').length > 300 ? (
                                                <>
                                                    {String(book.book_description).substring(
                                                        0,
                                                        showMore.find((s) => s.bookId === book.book_id && !s.show)
                                                            ? book.book_description.length
                                                            : 97
                                                    )}
                                                    <Link
                                                        to=""
                                                        onClick={() => {
                                                            const dataShow = showMore.find((s) => s.bookId === book.book_id);
                                                            setShowMore((prevItems) =>
                                                                prevItems.map((item) =>
                                                                    item.bookId === book.book_id
                                                                        ? { ...item, show: !dataShow.show }
                                                                        : item
                                                                )
                                                            );
                                                        }}
                                                        className="ml-2 text-primary"
                                                    >
                                                        {showMore.find((s) => s.bookId === book.book_id && !s.show)
                                                            ? 'Read less'
                                                            : ' ... Read more'}
                                                    </Link>
                                                </>
                                            ) : (
                                                book.book_description
                                            )}
                                        </div>
                                    </div>
                                </AccordionDetails>
                            </Accordion>
                        ))}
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
        </>
    )
}

export default TModalViewRequest;
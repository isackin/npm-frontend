/* global $ */
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Accordion, AccordionDetails, AccordionSummary, Button, Typography } from "@mui/material";
import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useGetToken from "../../../../../hooks/useGetToken";
import useShowSubmitLoader from "../../../../../hooks/useShowSubmitLoader";
import useShowToaster from "../../../../../hooks/useShowToaster";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import NoDataFound from '../../../components/NoDataFound';
import ModalTemplate from './../../../components/ModalTemplate';
import ConfirmationModal from './../../component/ConfirmationModal';
import "./cart.css";

const TModalCancelRequest = ({ id, data, callbackFunction, from, dataReference }) => {
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [showMore, setShowMore] = useState([]);
    const [indicator, setIndicator] = useState([]);
    const [expanded, setExpanded] = useState(`panel1_${id}`);
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();

    const [isClicked, setIsClicked] = useState();
    const [errorCart, setErrorCart] = useState();
    const [success, setSuccess] = useState();
    console.log(data);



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
        setIndicator(data?.requested_books.filter((d) => !["CANCELLED", "RECEIVED", "LOST", "RETURNED", "REJECTED"].includes(d.book_status)));
    }, [data]);

    const handleClose = () => {
        callbackFunction(false);
        setShowMore([]);
        $(`#cancel_request_${id}`).modal('hide');
    }

    const ProcessCancel = async (idd) => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`cancel_request_toast_${id}`);
            const token = getToken('csrf-token');
            const formData = new FormData();
            if (!idd) {
                (data.requested_books || [])
                    .filter((book) => ["APPROVED", "PENDING", "RECEIVED"].includes(book.book_status))
                    .forEach((book) => formData.append('book_id[]', book.book_res_id));
            } else {
                formData.append('book_id[]', idd);
            }
            formData.append('request_id', data.request_id);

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
                setShowLoader(false);
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response?.data?.message || "An error occurred");
            }
        } finally {
            $(`#cancel_request_${id}`).modal('hide');
            setShowLoader(false);
            // callbackFunction(false);
        }
    }
    console.log("indicator", indicator);

    return (
        <>
            <Toast callbackFunction={() => { handleClose(); callbackFunction(false); }} />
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
                        {indicator.length < 0 ? <><p>Are you sure you want to cancel this request?</p></> : ''}
                        {
                            indicator.length > 0 ? indicator.map((book, index) => {

                                return <Accordion defaultExpanded disableGutters={true} expanded={expanded === `panel1_${index}`} onChange={handleChange(`panel1_${index}`)}>
                                    <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel1bh-content" id={`panel1bh-header_${index}`}>
                                        <Typography component="span" sx={{ width: '100%', flexShrink: 0 }}>
                                            <i className='fas fa-book mr-2'></i> {book.book_name}
                                        </Typography>
                                    </AccordionSummary>

                                    <AccordionDetails className="pt-0">
                                        <div key={index} className={`row pt-2 ${index !== (data.requested_books.length - 1) && 'mb-2'}`}>
                                            <div className="col-xl-4 mb-2 text-center">
                                                <img
                                                    src={`${urlWithoutToken}/book-uploaded-files/image/${book.book_photo}`}
                                                    className="img-fluid rounded"
                                                    alt={`book_alt_${book.book_id}`}
                                                />
                                            </div>

                                            <div className="col-xl-8">
                                                <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                    <div className="col-xl-4">
                                                        <div className="d-flex text-bold align-items-center justify-content-between">
                                                            Title <span>:</span>
                                                        </div>
                                                    </div>
                                                    <div className="col-xl-8">{book.book_name}</div>
                                                </div>

                                                <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                    <div className="col-xl-4">
                                                        <div className="d-flex text-bold align-items-center justify-content-between">
                                                            Category <span>:</span>
                                                        </div>
                                                    </div>
                                                    <div className="col-xl-8">{book.book_genre}</div>
                                                </div>

                                                <div className="row" style={{ marginBottom: '0.1px' }}>
                                                    <div className="col-xl-4">
                                                        <div className="d-flex text-bold align-items-center justify-content-between">
                                                            Status <span>:</span>
                                                        </div>
                                                    </div>
                                                    <div className="col-xl-8">
                                                        <span className={`text-bold text-${['PENDING', 'DECLINED', 'LOST', 'CANCELLED'].includes(book.book_status)
                                                            ? 'danger'
                                                            : ['APPROVED'].includes(book.book_status)
                                                                ? 'warning'
                                                                : ['RECEIVED', 'RETURNED'].includes(book.book_status)
                                                                    ? 'success'
                                                                    : 'primary'
                                                            }`}>
                                                            {book.book_status}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="row" style={{ marginBottom: from === "PAGE" ? '0.1px' : '5px' }}>
                                                    <div className="col-xl-4">
                                                        <div className="d-flex text-bold align-items-center justify-content-between">
                                                            Action <span>:</span>
                                                        </div>
                                                    </div>
                                                    <div className="col-xl-8">
                                                        <Button
                                                            variant="contained"
                                                            color={success === book.book_res_id ? 'success' : 'error'}
                                                            size="small"
                                                            type='button'
                                                            className={`${isClicked === book.book_res_id ||
                                                                errorCart === book.book_res_id ||
                                                                success === book.book_res_id && 'text-black elevation-1'
                                                                }`}
                                                            onClick={() => {
                                                                setIsClicked(book.book_res_id);
                                                                ProcessCancel(book.book_res_id);

                                                            }}
                                                            disabled={
                                                                isClicked === book.book_res_id ||
                                                                errorCart === book.book_res_id ||
                                                                success === book.book_res_id
                                                            }
                                                        >
                                                            {isClicked === book.book_res_id ? (
                                                                <>
                                                                    <i className='fas fa-spinner text-danger mr-1 text-black'></i>
                                                                    Loading
                                                                </>
                                                            ) : success === book.book_res_id ? (
                                                                <>
                                                                    <i className='fas fa-check text-success mr-1 text-black'></i>
                                                                    success
                                                                </>
                                                            ) : errorCart === book.book_res_id ? (
                                                                <>
                                                                    <i className='fas fa-circle-exclamation text-danger mr-1 text-black'></i>
                                                                    Error
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <i className='fas fa-trash text-danger mr-1 text-white'></i>
                                                                    Delete
                                                                </>
                                                            )}
                                                        </Button>
                                                    </div>
                                                </div>

                                                <div className="alert alert-light mt-3" style={{ lineHeight: '1.30' }}>
                                                    {String(book.book_description || '').length > 300 ? (
                                                        <>
                                                            {String(book.book_description).substring(
                                                                0,
                                                                showMore.find((s) => s.bookId === book.book_id && !s.show)
                                                                    ? book.book_description.length
                                                                    : 297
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
                                        </div>

                                    </AccordionDetails>
                                </Accordion>
                            }) : <NoDataFound message="No Cancellable Books" />}

                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-1'></i> Close
                        </button>
                        {indicator.length < 0 && (
                            <>
                                <button
                                    type="submit"
                                    className="btn btn-primary elevation-1"
                                    disabled={["CANCELLED", "RECEIVED", "LOST", "RETURNED", "REJECTED"].includes(data?.book_status)}
                                    data-toggle='modal'
                                    data-target={`#ConfirmationModal_${1}`}
                                >
                                    <i className='fas fa-check mr-1'></i> Cancel All
                                </button>
                                <ConfirmationModal
                                    type={'delete'}
                                    id={1}
                                    title="Confirm Cancellation"
                                    message={`Are you sure you want to CANCEL all the book you Requested? This action cannot be undone.`}
                                    callbackFunction={() =>
                                        ProcessCancel()
                                    }
                                />
                            </>)}
                    </>
                }
            />






        </>
    )
}

export default TModalCancelRequest;
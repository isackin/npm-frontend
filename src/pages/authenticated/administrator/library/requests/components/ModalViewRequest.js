/* global $ */
import { useEffect, useState } from 'react';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { Accordion, AccordionDetails, AccordionSummary, Box, FormControl, InputLabel, MenuItem, Select, Typography } from '@mui/material';
import axios from 'axios';
import useGetToken from '../../../../../../hooks/useGetToken';
import { Link, useNavigate } from 'react-router-dom';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import useDateFormat from '../../../../../../hooks/useDateFormat';
import dayjs from 'dayjs';
import ModalTemplate from '../../../../components/ModalTemplate';

const ModalViewRequest = ({ data, id, callbackFunction }) => {
    const [isDisplaying, setIsDisplaying] = useState(true);
    const [statuses, setStatuses] = useState('');
    const { url, urlWithoutToken } = useSystemURLCon();
    const [expanded, setExpanded] = useState('panel1');
    const { formatDateToReadable } = useDateFormat();
    const [showMore, setShowMore] = useState([]);
    const [statusChanged, setStatusChanged] = useState(false);

    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    
    useEffect(() => {
        setStatusChanged(false);

        if(data && isDisplaying) {
            data.borrowed_books.map((b, i) => {
                setStatuses(status => [...status, {
                    'id' : b?.id,
                    'index' : i,
                    'value' : b?.status
                }]);

                setShowMore(s => [...s, {
                    'bookId' : b?.id,
                    'show' : true
                }]);
            });

            setIsDisplaying(false);   
        }
        return () => {};
    }, [data, isDisplaying]);

    const SaveChanges = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`book_request_toast_${id}`);

            const token = getToken('csrf-token');
            const formData = new FormData();
            statuses.forEach((status, index) => {
                formData.append(`statuses[${index}][book_id]`, status.id);
                formData.append(`statuses[${index}][value]`, status.value);
            });
            formData.append('user_email', data.trainee.email);
            formData.append('documentId', data.trace_number);

            const response = await axios.post(`${url}/admin/books/update_reservation`, formData, {
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setProgress(percent);
                    }
                },
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch(error) {
            return console.log(error);
            
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            setShowLoader(false);
            $(`#book_request_${id}`).modal('hide');
        }
    }

    const handleClose = () => {
        setStatusChanged(false);
        setStatuses([]);    
        setIsDisplaying(true);
        callbackFunction(false);
        $(`#book_request_${id}`).modal('hide');
    }

    return (
        <> 
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate 
                id={`book_request_${id}`}
                size={'xl'}
                header={
                    <span className="modal-title">
                        <strong>Book Request Details</strong>
                    </span>
                }
                bodyClassName={'bg-light px-4 pt-4'}
                body={
                    <>
                        {
                            isDisplaying 
                                ? <SkeletonLoader onViewMode="update" />
                                : <>
                                    <div className='row mb-1'>
                                        <div className='col-xl-2 text-bold'>Date Range</div>
                                        <div className='col-xl-10'>{formatDateToReadable(data.from_date)} - {formatDateToReadable(data.to_date)} ({dayjs(data.to_date).diff(data.from_date, 'day')} days)</div>
                                    </div>

                                    <div className='row mb-1'>
                                        <div className='col-xl-2 text-bold'>Purpose</div>
                                        <div className='col-xl-10'>{ data.purpose }</div>
                                    </div>

                                    <div className='row mb-3'>
                                        <div className='col-xl-2 text-bold'>Requested on</div>
                                        <div className='col-xl-10'>{ formatDateToReadable(data.created_at) }</div>
                                    </div>

                                    <Accordion disableGutters={true} defaultExpanded expanded={expanded === 'panel1'}>
                                        <AccordionSummary aria-controls="panel1bh-content" id={`panel1bh-header_${id}`}>
                                            <Typography component="span" sx={{ width: '33%', flexShrink: 0 }}>
                                                <i className='fas fa-book mr-2 text-muted'></i> Requested Books
                                            </Typography>
                                        </AccordionSummary>

                                        <AccordionDetails>
                                            {
                                                data.borrowed_books.map((b, i) => {
                                                    return b.book !== null &&
                                                    <div className={`row ${ i < data.borrowed_books.length - 1 && 'mb-3'}`} key={i}>
                                                        <div className="col-xl-4 text-center mb-2">
                                                            <Link to={`${urlWithoutToken}/book-images/${b.book.book.photo}`}>
                                                                <img src={`${urlWithoutToken}/book-images/${b.book.book.photo}`} className="img-fluid" alt="" loading='lazy' />
                                                            </Link>
                                                        </div>

                                                        <div className="col-xl-8 px-3 text-left">
                                                            <div className="row border-bottom pb-2">
                                                                <div className="col-xl-4 text-bold">Reserved Book #:</div>
                                                                <div className="col-xl-8">{b.book.unique_identifier}</div>
                                                            </div>

                                                            <div className="row border-bottom py-2">
                                                                <div className="col-xl-4 text-bold">Title:</div>
                                                                <div className="col-xl-8">{b.book.book.catalog.title}</div>
                                                            </div>

                                                            <div className="row border-bottom py-2">
                                                                <div className="col-xl-4 text-bold">Description:</div>
                                                                <div className="col-xl-8">
                                                                    {  
                                                                        String(b.book.book.catalog.description).length > 300  
                                                                            ? <>
                                                                                { String(b.book.book.catalog.description).substring(0, showMore.find((s, _) => s.bookId === b.id && !s.show) ? b.book.book.catalog.description.length : 297) } 
                                                                                <Link to="" onClick={() => {
                                                                                    const data = showMore.find((s, _) => s.bookId === b.id);
                                                                                    setShowMore(prevItems => prevItems.map(item => 
                                                                                        item.bookId === b.id ? { 
                                                                                            ...item, 
                                                                                            show: !data.show 
                                                                                        } : item
                                                                                    ));
                                                                                }} className="ml-2 text-primary">
                                                                                    { showMore.find((s, _) => s.bookId === b.id && !s.show) ? 'Read less' : ' ... Read more' }
                                                                                </Link>
                                                                            </> : b.book.book.catalog.description
                                                                    }
                                                                </div>
                                                            </div>

                                                            <div className='row py-2'>
                                                                <div className="col-xl-4 text-bold">Genre:</div>
                                                                <div className="col-xl-8">{b.book.book.catalog.genre.name}</div>
                                                            </div>

                                                            <FormControl className='w-50 mt-3' margin='dense' variant="outlined">
                                                                <InputLabel id={`demo-simple-status-${id}`}>Status</InputLabel>
                                                                <Select
                                                                    labelId={`demo-simple-status-${id}`}
                                                                    id={`demo-simple-select-${id}`}
                                                                    value={statuses.find((s) => s.index === i).value}
                                                                    label="Status"
                                                                    onChange={(e) => {
                                                                        setStatusChanged(true);
                                                                        setStatuses(statuses.filter((s, _) => s.index !== i));
                                                                        setStatuses(status => [...status, {
                                                                            'id' : b.id,
                                                                            'index' : i,
                                                                            'value' : e.target.value
                                                                        }]);
                                                                    }}
                                                                >
                                                                    <MenuItem disabled={["PENDING", "REJECTED", "RETURNED", "LOST", "APPROVED", "CANCELLED", "RECEIVED", "DAMAGED"].includes(statuses.find((s) => s.index === i).value)} value="PENDING">PENDING</MenuItem>
                                                                    <MenuItem disabled={["APPROVED", "RETURNED", "LOST", "CANCELLED", "CANCELLED", "RECEIVED", "DAMAGED"].includes(statuses.find((s) => s.index === i).value)} value="APPROVED">APPROVED</MenuItem>
                                                                    <MenuItem disabled={["RECEIVED", "RETURNED", "LOST", "CANCELLED", "PENDING", "DAMAGED", "REJECTED"].includes(statuses.find((s) => s.index === i).value)} value="RECEIVED">RECEIVED</MenuItem>
                                                                    <MenuItem disabled={["REJECTED", "RETURNED", "LOST", "APPROVED", "CANCELLED", "RECEIVED", "DAMAGED"].includes(statuses.find((s) => s.index === i).value)} value="REJECTED">REJECTED</MenuItem>
                                                                    <MenuItem disabled={["RETURNED", "REJECTED", "PENDING", "CANCELLED", "APPROVED", "DAMAGED"].includes(statuses.find((s) => s.index === i).value)} value="RETURNED">RETURNED</MenuItem>
                                                                    <MenuItem disabled={["DAMAGED", "REJECTED", "PENDING", "CANCELLED", "APPROVED", "RETURNED"].includes(statuses.find((s) => s.index === i).value)} value="DAMAGED">RETURNED DAMAGED</MenuItem>
                                                                    <MenuItem disabled={true} value="CANCELLED">CANCELLED</MenuItem>
                                                                    <MenuItem disabled={["LOST", "REJECTED", "RETURNED", "LOST", "PENDING", "CANCELLED", "APPROVED", "DAMAGED"].includes(statuses.find((s) => s.index === i).value)} value="LOST">
                                                                        <span className='text-danger'>LOST</span>
                                                                    </MenuItem>
                                                                </Select>
                                                            </FormControl>        
                                                        </div>
                                                    </div>
                                                })
                                            }
                                        </AccordionDetails>
                                    </Accordion>
                                </>
                        }
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>
                        
                        {
                            data.borrowed_books.find((dd) => !["CANCELLED", "LOST", "RETURNED", "REJECTED"].includes(dd.status)) &&
                            <button disabled={!statusChanged} className='btn btn-primary elevation-1' onClick={() => SaveChanges()} >
                                <i className='fas fa-save mr-2'></i> Save Changes
                            </button>
                        }
                    </>
                }
            />
        </>
    )
}

export default ModalViewRequest;
import React, { useEffect, useState } from 'react'
import PageName from '../../../../../components/PageName';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useGetToken from '../../../../../../../hooks/useGetToken';
import useDateFormat from '../../../../../../../hooks/useDateFormat';
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import axios from 'axios';
import SkeletonLoader from '../../../../../components/SkeletonLoader/SkeletonLoader';
import BookCard from '../../request-book/components/BookCard';
import { Tooltip } from '@mui/material';
import useShowSubmitLoader from '../../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../../hooks/useShowToaster';
import AModalSubmitCSM from '../../../../components/AModalSubmitCSM';
import AModalViewCSM from '../../../../components/AModalViewCSM';

const LibraryViewMyRequest = () => {
    const [reservation, setReservation] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable, countDays } = useDateFormat();
    const { url, urlWithoutToken } = useSystemURLCon();
    const navigate = useNavigate();
    const { trace_number } = useParams();

    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    const GetRequestInfo = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/books/get_book_reservation`, {
                'traceNumber': trace_number
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const processedReservationData = {
                ...response.data.reservations,
                borrowed_books: response.data.reservations.borrowed_books.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item)
            };
            setReservation(processedReservationData);
        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        } finally {
            setIsFetching(false);
        }
    }

    const CancelBook = async (bookId) => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`book_request_toast_${bookId}`);
            setMethod('UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('status', "CANCELLED");
            formData.append('documentId', bookId);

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
            console.log(error);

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
        }
    }

    useEffect(() => {
        GetRequestInfo(true);
        return () => {};
    }, []);

    return (
        <>
            <Toast callbackFunction={() => GetRequestInfo(false)} />
            <SubmitLoadingAnim cls='loader' place='IN' />

            <PageName pageName={[
                {
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'My Requests',
                    'last' : false,
                    'address': '/welcome/admin/library/my-requests/'
                },
                {
                    'name' : 'View',
                    'last' : false
                },
                {
                    'name' : `Trace# ${trace_number}`,
                    'last' : true,
                    'address': `/welcome/admin/library/my-requests/view/${trace_number}`
                },
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        {
                            modalIndex === 0 &&
                            <AModalSubmitCSM 
                                data={modalData} 
                                id={modalOpenId}
                                callbackFunction={() => {
                                    setIsModalOpen('NO');
                                    GetRequestInfo(false);
                                    setModalData(null);
                                    setModalIndex(null);
                                }}
                            />
                        }

                        {
                            modalIndex === 1 &&
                            <AModalViewCSM
                                data={modalData} 
                                id={modalOpenId}
                                callbackFunction={() => {
                                    setIsModalOpen('NO');
                                    GetRequestInfo(false);
                                    setModalData(null);
                                    setModalIndex(null);
                                }}
                            />
                        }

                        <div className="col-xl-12">
                            <div className="card border-0 shadow-none">
                                <div className="card-body">
                                    {
                                        isFetching
                                            ? <SkeletonLoader onViewMode="update" />
                                            : <>
                                                <div className='border mb-3'>
                                                    <div className='row w-100 mx-0'> 
                                                        <div className='py-1 col-xl-2 text-bold bg-light border-right border-bottom'>Transaction#</div>
                                                        <div className='py-1 col-xl-4 pl-3 border-right border-bottom'>
                                                            {reservation.trace_number} 
                                                        </div>
                                                        
                                                        <div className='py-1 col-xl-1 text-bold bg-light border-right border-bottom'>Type</div>
                                                        <div className='py-1 col-xl-2 pl-3 border-right border-bottom'>
                                                            {reservation.type} 
                                                        </div>

                                                        <div className='py-1 col-xl-1 text-bold bg-light border-right border-bottom'>Status</div>
                                                        <div className='py-1 col-xl-2 pl-3 border-bottom'>
                                                            {reservation.status ?? '--'} 
                                                        </div>
                                                    </div>
                                                    <div className='row w-100 mx-0'> 
                                                        <div className='py-1 col-xl-2 text-bold bg-light border-right border-bottom'>Date Range</div>
                                                        <div className='py-1 col-xl-4 pl-3 border-right border-bottom'>
                                                            {`${formatDateToReadable(reservation.from_date)} to ${formatDateToReadable(reservation.to_date)} ${countDays(reservation.from_date, reservation.to_date)}`}
                                                        </div>
                                                        
                                                        <div className='py-1 col-xl-1 text-bold bg-light border-right border-bottom'>Requested on</div>
                                                        <div className='py-1 col-xl-2 pl-3 border-right border-bottom'>
                                                            { formatDateToReadable(reservation.created_at, true) }
                                                        </div>

                                                        <div className='py-1 col-xl-1 text-bold bg-light border-right border-bottom'>CSM</div>
                                                        <div className={`py-1 col-xl-2 pl-3 border-bottom`}>
                                                            {
                                                                reservation.csm 
                                                                ? <Tooltip title="View Client Satisfactory Measurement">
                                                                    <Link to="#" data-toggle="modal" data-target="#view_csm_1" onClick={() => {
                                                                        setIsModalOpen("YES");
                                                                        setModalOpenId(1);
                                                                        setModalIndex(1);
                                                                        setModalData(reservation.csm);
                                                                    }} className='text-underline'>
                                                                        <i className='fas fa-eye mr-2'></i>View Now
                                                                    </Link>
                                                                </Tooltip> : ['FOR CSM'].includes(reservation.status) && !reservation.csm ? <Link to="#" data-toggle="modal" data-target={`#submit_csm_0`} onClick={() => {
                                                                    setIsModalOpen("YES");
                                                                    setModalOpenId(0);
                                                                    setModalIndex(0);
                                                                    setModalData({
                                                                        service: 'LIBRARY',
                                                                        refNumber: reservation.id
                                                                    });
                                                                }}>Answer Now</Link>: <i className='text-muted'>-- Complete request first to answer --</i>
                                                            } 
                                                        </div>
                                                    </div>
                                                    
                                                    <div className='row w-100 mx-0'>
                                                        <div className='py-1 col-xl-2 text-bold bg-light border-right'>Purpose</div>
                                                        <div className='py-1 col-xl-10 pl-3'>
                                                            { reservation.purpose }
                                                        </div>
                                                    </div>
                                                </div>

                                                <label className='text-muted'>Requested Book{reservation.borrowed_books.length > 1 ? 's' : ''}:</label>

                                                <div className="row">
                                                    {
                                                        reservation.borrowed_books.map((book, index) => (
                                                            <div className="col-xl-2" key={index}>
                                                                <BookCard 
                                                                    selectedBook={[book]}
                                                                    book={book}
                                                                    processType={"REMOVE"}
                                                                    callbackFunction={() => {
                                                                        const ask = window.confirm("Are you sure you want to cancel this book?");
                                                                        if(ask === true) {
                                                                            CancelBook(book.id);
                                                                        }
                                                                    }}
                                                                    modalCallbackFunction={() => {}}
                                                                    traceNumber={trace_number}
                                                                />
                                                            </div>
                                                        ))
                                                    }
                                                </div>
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

export default LibraryViewMyRequest;
/* global $ */
import useDateFormat from '../../../../../../../../hooks/useDateFormat';
import ModalTemplate from '../../../../../../components/ModalTemplate';
import { FormControl, InputLabel, MenuItem, Select, TextField } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import BookCard from '../../../request-book/components/BookCard';
import useShowSubmitLoader from '../../../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../../../hooks/useShowToaster';
import useGetToken from '../../../../../../../../hooks/useGetToken';
import axios from 'axios';
import useSystemURLCon from '../../../../../../../../hooks/useSystemURLCon';

const AModalViewExtensionRequest = ({ data, id, callbackFunction }) => {
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable, countDays } = useDateFormat();
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const handleClose = () => {
        callbackFunction(false);
        $(`#view_library_extension_${id}`).modal('hide');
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
            formData.append('extensionReqId', data.id);

            const response = await axios.post(`${url}/admin/books/get_book_reservation/update_extension_request`, formData, {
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

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' place='IN' />

            <ModalTemplate 
                id={`view_library_extension_${id}`}
                size={'lg'}
                header={
                    <span className="modal-title text-bold">Reservation Extension Request</span>
                }
                bodyClassName={'px-4 pt-2 bg-light'}
                body={
                    <div className='row'>
                        <div className='col-xl-12 mt-2'>
                            <label className='form-label'>Extending Books:</label>

                            <div className="row mt-1">
                                {
                                    data.extending_books.map((books, index) => (
                                        <>
                                            <div className="col-xl-6 mb-1 bookCardContainer" key={index}>
                                                <div className='mb-2'>
                                                    <div className='text-bold text-muted' style={{ lineHeight: '10px' }}>Before Date</div>
                                                    <span style={{ fontSize: '12px' }}>{`${formatDateToReadable(books.book_reservation.from_date)} to ${formatDateToReadable(books.current_to_date)} ${countDays(books.book_reservation.from_date, books.current_to_date)}`}</span>                  
                                                </div>

                                                <div>
                                                    <BookCard 
                                                        selectedBook={Array(books)}
                                                        book={books.book_reservation.books}
                                                        processType={'VIEW'}
                                                        callbackFunction={(e) => {}}
                                                        modalCallbackFunction={() => null}  
                                                        index={index}   
                                                        status={books.status}                                 
                                                    />

                                                    {
                                                        books.status === "PENDING" &&
                                                        <div className='middle' style={{ 
                                                            marginTop: '30px'
                                                        }}>
                                                            <div className='bg-white rounded-circle elevation-1'>
                                                                <Link className='d-flex align-items-center p-1' onClick={() => {
                                                                    let c = window.confirm("Are you sure you want to cancel this book reservation request? This cannot be undone.");
                                                                    if(c === true) CancelBook(books.id);
                                                                }}>
                                                                    <span title='Cancel Book' className="material-icons-outlined text-danger">cancel</span>
                                                                </Link>
                                                            </div>
                                                        </div>
                                                    }
                                                </div>
                                            </div>
                                        </>
                                    ))
                                }
                            </div>
                        </div>
                    </div>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>
                    </>
                }
            />
        </>
    )
}

export default AModalViewExtensionRequest;
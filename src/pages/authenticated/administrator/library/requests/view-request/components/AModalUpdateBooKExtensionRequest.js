/* global $ */
import { useEffect, useState } from 'react';
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import ModalTemplate from '../../../../../components/ModalTemplate';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import useGetToken from '../../../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useShowSubmitLoader from '../../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../../hooks/useShowToaster';
import axios from 'axios';
import BookCard from '../../../other-user/request-book/components/BookCard';
import useDateFormat from '../../../../../../../hooks/useDateFormat';

const AModalUpdateBooKExtensionRequest = ({ data, id, modalTitle, callbackFunction }) => {
    const { formatDateToReadable, countDays } = useDateFormat();
    const { url } = useSystemURLCon();
    const [status, setStatus] = useState([]);

    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    useEffect(() => {
        data.extending_books.forEach((d, i) => setStatus(prev => [...prev, d.status]));
    }, [data]);

    const SaveChanges = async (status, documentId) => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`book_request_toast_${0}`);
            setMethod('UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('status', status);
            formData.append('documentId', documentId);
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
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        setStatus('');
        $(`#update_book_reservation_request_${id}`).modal('hide');
    }

    return (
        <>
            <SubmitLoadingAnim cls='loader' place='IN' />

            <ModalTemplate 
                id={`update_book_reservation_request_${id}`}
                size={'lg'}
                header={
                    <span className="modal-title">
                        <strong>Update Reservation</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-3'}
                body={
                    <>
                        <Toast callbackFunction={() => {}} />

                        <div className='row'>  
                            {
                                status.length === data.extending_books.length && data.extending_books.map((books, index) => (
                                    <div className='col-xl-6'>
                                        <div className='text-bold text-muted' style={{ lineHeight: '10px' }}>Before Date</div>
                                        <span style={{ fontSize: '12px' }}>{`${formatDateToReadable(books.book_reservation.from_date)} to ${formatDateToReadable(books.current_to_date)} ${countDays(books.book_reservation.from_date, books.current_to_date)}`}</span>

                                        <div className='text-bold text-muted mt-2' style={{ lineHeight: '10px' }}>Target Date</div>
                                        <div className='mb-2' style={{ fontSize: '12px' }}>{`${formatDateToReadable(books.date_of_extension)} ${countDays( books.current_to_date, books.date_of_extension, ' additional')}`}</div>

                                        <FormControl className='mb-2' fullWidth margin='dense' variant="outlined">
                                            <InputLabel id="demo-simple-status">Status <span className='text-danger'>*</span> </InputLabel>
                                            <Select
                                                required
                                                labelId="demo-simple-status"
                                                id="demo-simple-select"
                                                value={status[index]}
                                                label="Status"
                                                onChange={(e) => {
                                                    let c = window.confirm(`Are you sure you want to set this as ${e.target.value}?`);
                                                    
                                                    if(c === true) {
                                                        setStatus(status.map((s, i) => i === index ? e.target.value : s));
                                                        SaveChanges(e.target.value, books.id);
                                                    } else return;
                                                }}
                                            >
                                                {
                                                    ['PENDING'].includes(status[index]) &&
                                                    [
                                                        <MenuItem disabled={ status[index] === "PENDING" } value="PENDING">PENDING</MenuItem>,
                                                        <MenuItem disabled={ status[index] === "APPROVED" } value="APPROVED">APPROVE</MenuItem>,
                                                        <MenuItem disabled={ status[index] === "REJECTED" } value="REJECTED">REJECT</MenuItem>,
                                                        <MenuItem disabled={ status[index] === "CANCELLED" } value="CANCELLED">CANCEL</MenuItem>
                                                    ]
                                                }

                                                {
                                                    ['APPROVED'].includes(status[index]) &&
                                                    [ <MenuItem disabled={true} value="APPROVED">APPROVED</MenuItem> ]
                                                }

                                                {
                                                    ['REJECTED'].includes(status[index]) &&
                                                    [ <MenuItem disabled={true} value="REJECTED">REJECTED</MenuItem> ]
                                                }

                                                {
                                                    ['CANCELLED'].includes(status[index]) &&
                                                    [ <MenuItem disabled={true} value="CANCELLED">CANCELLED</MenuItem> ]
                                                }
                                            </Select>
                                        </FormControl> 

                                        <BookCard 
                                            selectedBook={Array(books)}
                                            book={books.book_reservation.books} 
                                            processType={'VIEW'}
                                            callbackFunction={(e) => {}}
                                            modalCallbackFunction={() => null}  
                                            index={index}                                    
                                        />
                                    </div>
                                ))
                            } 
                        </div>
                    </>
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

export default AModalUpdateBooKExtensionRequest;
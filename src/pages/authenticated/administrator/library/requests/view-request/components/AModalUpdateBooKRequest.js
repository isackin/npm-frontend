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

const AModalUpdateBookRequest = ({ data, id, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const [status, setStatus] = useState('');

    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    useEffect(() => {
        console.log(data);
        setStatus(data.status);
    }, [data]);

    const SaveChanges = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`book_request_toast_${id}`);
            setMethod('UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('status', status);
            formData.append('documentId', id);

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
            $(`#update_book_request_${id}`).modal('hide');
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        setStatus('');
        $(`#update_book_request_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' place='IN' />

            <ModalTemplate 
                id={`update_book_request_${id}`}
                size={'md'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-3'}
                body={
                    <>  
                        { data.book && <div className='mb-2 text-muted'><strong>Book Copy ID#:</strong> { data.book.unique_identifier }</div> }

                        <FormControl fullWidth margin='dense' variant="outlined">
                            <InputLabel id="demo-simple-status">Status <span className='text-danger'>*</span> </InputLabel>
                            <Select
                                required
                                labelId="demo-simple-status"
                                id="demo-simple-select"
                                value={status}
                                label="Status"
                                onChange={(e) => setStatus(e.target.value)}
                            >
                                {
                                    ['PENDING'].includes(data.status) &&
                                    [
                                        <MenuItem disabled={ status === "PENDING" } value="PENDING">PENDING</MenuItem>,
                                        <MenuItem disabled={ status === "APPROVED" } value="APPROVED">APPROVE</MenuItem>,
                                        <MenuItem disabled={ status === "REJECTED" } value="REJECTED">REJECT</MenuItem>
                                    ]
                                }

                                {
                                    ['APPROVED'].includes(data.status) &&
                                    [
                                        <MenuItem disabled={ status === "APPROVED" } value="APPROVED">APPROVE</MenuItem>,
                                        <MenuItem disabled={ status === "RECEIVED" } value="RECEIVED">RECEIVED</MenuItem>,
                                        <MenuItem disabled={ status === "CANCELLED" } value="CANCELLED">CANCEL</MenuItem>
                                    ]
                                }

                                {
                                    ['RECEIVED', 'EXPIRED'].includes(data.status) &&
                                    [
                                        data.status === "EXPIRED" 
                                            ? <MenuItem disabled={ status === "EXPIRED" } value="EXPIRED">EXPIRED</MenuItem>
                                            : <MenuItem disabled={ status === "RECEIVED" } value="RECEIVED">RECEIVED</MenuItem>,

                                        <MenuItem disabled={ status === "RETURNED" } value="RETURNED">RETURNED</MenuItem>,
                                        
                                        !data.books.pdf_copy && [
                                            <MenuItem disabled={ status === "RETURNED" } value="RETURNED">RETURNED</MenuItem>,
                                            <MenuItem disabled={ status === "DAMAGED" } value="DAMAGED">RETURN WITH DAMAGE</MenuItem>,
                                            <MenuItem disabled={ status === "LOST" } value="LOST">LOST</MenuItem>
                                        ]
                                    ]
                                }
                            </Select>
                        </FormControl>        
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>

                        {
                            !["CANCELLED", "RETURNED", "REJECTED"].includes(data.status) &&
                            <button disabled={status === data.status} className='btn btn-primary elevation-1' onClick={() => SaveChanges()} >
                                <i className='fas fa-save mr-2'></i> Save Changes
                            </button>
                        }
                    </>
                }
            />
        </>
    )
}

export default AModalUpdateBookRequest;
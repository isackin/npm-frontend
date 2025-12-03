/* global $ */
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import useGetToken from '../../../../../../hooks/useGetToken';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import ModalTemplate from '../../../../components/ModalTemplate';

const ModalTrainingRequestStatus = ({ id, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const { SubmitLoadingAnim, setShowLoader, setProgress } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const [status, setStatus] = useState('');
    const [reason, setReason] = useState('');

    const ProcessModalFunc = async (e) => {
        e.preventDefault();
        
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`training_decline_toast_${id}`);

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('status', status !== 'FOR-PAYMENT' ? reason : status);
            formData.append('documentId', id);

            const response = await axios.post(`${url}/admin/enrollment/get_applications/set_training_status`, formData, {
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
            handleClose();
            setShowLoader(false);
        }
    }

    const handleClose = () => {
        setStatus('');
        setReason('');
        $(`#training_decline_${id}`).modal('hide');
    }
    
    return (
        <>
            <Toast callbackFunction={callbackFunction} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate 
                id={`training_decline_${id}`}
                header={
                    <span className="modal-title">
                        <div style={{ lineHeight: '20px' }} className='text-left'>
                            <strong>{ modalTitle }</strong>
                            { id > 0 && 
                                <><br />ID#: { id }</> 
                            }
                        </div>
                    </span>
                }
                bodyClassName={'px-4 pt-2'}
                body={
                    <form method="POST" onSubmit={ProcessModalFunc}>
                        <FormControl fullWidth margin='dense' variant="outlined">
                            <InputLabel id="demo-simple-status">Status <span className='text-danger'>*</span></InputLabel>
                            <Select
                                required
                                labelId="demo-simple-status"
                                id="demo-simple-select"
                                value={status}
                                label="Status"
                                onChange={(e) => setStatus(e.target.value)}
                            >
                                <MenuItem value="FOR-PAYMENT">FOR PAYMENT</MenuItem>
                                <MenuItem value="DECLINE">DECLINE</MenuItem>
                            </Select>
                        </FormControl>
                        
                        {
                            status === 'DECLINE' && 
                            <FormControl fullWidth margin='dense' variant="outlined">
                                <InputLabel id="demo-simple-reason">Reason <span className='text-danger'>*</span></InputLabel>
                                <Select
                                    required
                                    labelId="demo-simple-reason"
                                    id="demo-simple-select"
                                    value={reason}
                                    label="Reason"
                                    onChange={(e) => setReason(e.target.value)}
                                >
                                    <MenuItem value="IR">INCOMPLETE REQUIREMENTS</MenuItem>
                                    <MenuItem value="CSFB">COURSE SCHEDULE IS FULLY BOOKED</MenuItem>
                                </Select>
                            </FormControl>
                        }

                        <div className='text-right mt-3'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times mr-2'></i> Close
                            </button>
                                    
                            <button type="submit" disabled={ !status || (status === 'DECLINE' && !reason) } className={`btn btn-primary elevation-1`}>
                                <i className='fas fa-save mr-2'></i> Proceed
                            </button>
                        </div>
                    </form> 
                }
            />
        </>
    )
}

export default ModalTrainingRequestStatus;
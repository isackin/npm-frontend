/* global $ */
import { useState } from "react";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import { useNavigate } from "react-router-dom";
import useGetToken from "../../../../../hooks/useGetToken";
import useShowSubmitLoader from "../../../../../hooks/useShowSubmitLoader";
import useShowToaster from "../../../../../hooks/useShowToaster";
import { FormControl, InputLabel, MenuItem, Select } from "@mui/material";
import axios from "axios";
import ModalTemplate from "../../../components/ModalTemplate";

const ModalUpdatePaymentStatus = ({ id, data, modalTitle, callbackFunction }) => {
    const [status, setStatus] = useState('');

    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const { SubmitLoadingAnim, setShowLoader, setProgress } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const handleClose = () => {
        $(`#payment_status_${id}`).modal('hide');
    }

    const ProcessModalFunc = async (e) => {
        e.preventDefault();

        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`payment_status_toast_${id}`);

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('status', status);
            formData.append('documentId', data.refNumber);
            formData.append('for', data.for);

            const response = await axios.post(`${url}/admin/invoice/update_payment_status`, formData, {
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
            setStatus('');
            handleClose();
            setShowLoader(false);
        }
    }
    
    return (
        <>
            <Toast callbackFunction={() => callbackFunction(false)} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate 
                id={`payment_status_${id}`}
                header={
                    <div style={{ lineHeight: '20px' }} className='text-left'>
                        <strong>{ modalTitle }</strong>
                        <br />Transaction #: { data.traceNumber }
                    </div>
                }
                size={'md'}
                bodyClassName={'px-4 pt-2'}
                body={
                    <form onSubmit={ProcessModalFunc}>
                        <FormControl fullWidth margin='dense' variant="outlined">
                            <InputLabel id="demo-simple-status">Status <span className='text-danger'>*</span></InputLabel>
                            <Select
                                required
                                labelId="demo-simple-status"
                                id="demo-simple-status"
                                value={status}
                                label="Status"
                                onChange={(e) => setStatus(e.target.value)}
                            >
                                <MenuItem value="PENDING">PENDING</MenuItem>
                                <MenuItem value="PAID">PAID</MenuItem>
                            </Select>
                        </FormControl>

                        <div className='text-right mt-3'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-1'></i> Close
                            </button>

                            <button type="submit" disabled={!status} className='btn btn-primary elevation-1'>
                                Proceed
                            </button>
                        </div>
                    </form>
                }
            />
        </>
    )
}

export default ModalUpdatePaymentStatus;
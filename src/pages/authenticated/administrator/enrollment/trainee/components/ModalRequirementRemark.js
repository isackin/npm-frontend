/* global $ */
import { useEffect, useState } from 'react';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { TextField } from '@mui/material';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import useGetToken from '../../../../../../hooks/useGetToken';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import ModalTemplate from '../../../../components/ModalTemplate';

const ModalRequirementRemark = ({ id, data, modalTitle, callbackFunction }) => {
    const [remark, setRemark] = useState('');
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    useEffect(() => {
        setRemark(data.remarks ?? '');
    }, [data]);

    const ProcessModalFunc = async (e) => {
        e.preventDefault();

        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`trainee_application_requirement_remark_toast_${id}`);
            setMethod(!data ? 'POSTING...' : 'UPDATING');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('remark', remark);
            formData.append('documentId', id);
            formData.append('isBasic', data.isBasic);

            const response = await axios.post(`${url}/admin/enrollment/get_applications/requirement_remark`, formData, {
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
        $(`#trainee_application_requirement_remark_${id}`).modal('hide');
    }
    
    return (
        <>
            <Toast callbackFunction={() => callbackFunction({
                id: id, 
                withValue: remark.trim() !== '' ? remark : null 
            })} />
            
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate 
                id={`trainee_application_requirement_remark_${id}`}
                isModalCentered={true}
                modalParentStyle={'bg-stack'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-2'}
                body={
                    <form onSubmit={ProcessModalFunc}>
                        <TextField
                            margin='dense'
                            fullWidth
                            id="remark"
                            label={<><span>Aa.. <span className='text-danger'>*</span></span></>}
                            multiline
                            value={remark}
                            onChange={(e) => setRemark(e.target.value)}
                            rows={5}
                        />

                        <div className='text-right mt-3'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-1'></i> Close
                            </button>

                            <button type="submit" className='btn btn-primary elevation-1'>
                                Save Remarks
                            </button>
                        </div>
                    </form>
                }
            />
        </>
    )
}

export default ModalRequirementRemark;
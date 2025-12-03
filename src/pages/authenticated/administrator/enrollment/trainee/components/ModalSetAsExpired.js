/* global $ */
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import useGetToken from '../../../../../../hooks/useGetToken';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import ModalTemplate from '../../../../components/ModalTemplate';

const ModalSetAsExpired = ({ id, isExpired, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`training_expiration_status_toast_${id}`);
            setMethod('UPDATING');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('isExpired', isExpired ? 'YES' : 'NO');
            formData.append('documentId', id);

            const response = await axios.post(`${url}/admin/enrollment/get_applications/set_expired_status`, formData, {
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
            handleClose();
            setShowLoader(false);
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        $(`#training_expiration_status_${id}`).modal('hide');
    }
    
    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate 
                id={`training_expiration_status_${id}`}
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
                body={<>Are you sure you want to set this training request as <strong>{ isExpired ? 'Expired' : 'Unexpired' }</strong>?</>}
                footer={
                    <>
                        <button type='button' className='btn btn-default mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times mr-1 text-danger'></i> Close
                        </button>

                        <button type="submit" onClick={() => ProcessModalFunc()} className={`btn btn-${ isExpired ? 'danger' : 'warning' } elevation-1`}>
                            Proceed
                        </button>
                    </>
                }
            />
        </>
    )
}

export default ModalSetAsExpired;
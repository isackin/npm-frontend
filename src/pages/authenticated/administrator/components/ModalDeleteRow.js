/* global $ */
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import useShowToaster from '../../../../hooks/useShowToaster';
import useGetToken from '../../../../hooks/useGetToken';
import useShowSubmitLoader from '../../../../hooks/useShowSubmitLoader';
import ModalTemplate from '../../components/ModalTemplate';

const ModalDeleteRow = ({ id, url, message, modalTitle, callbackFunction }) => {
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const ProcessModalFunc = async (e) => {
        e.preventDefault();

        try {
            setProgress(0);
            setShowLoader(true);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`data_row_toast_${id}`);
            setMethod('DELETING...');

            const token = getToken('csrf-token');
            const response = await axios.delete(`${url}/${id}`, {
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

            if(response.status === 200) {
                setOpenToast(true);
                setToastStatus('success');
                setToastMessage(response.data.message);
            }
        } catch (error) {
            return console.log(error);
            
            if(error.response.status === 500) {
                removeToken();
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            $(`#data_row_${id}`).modal('hide');
            setShowLoader(false);
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        $(`#data_row_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => callbackFunction(false)} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate 
                id={`data_row_${id}`}
                header={
                    <span className="modal-title">
                        <div style={{ lineHeight: '20px' }} className='text-left'>
                            <strong>{ modalTitle }</strong><br />
                            ID#: { id }
                        </div>
                    </span>
                }
                bodyClassName={'pt-3 px-4'}
                body={
                    <form method="POST" onSubmit={ProcessModalFunc}>
                        <input type="hidden" name="documentId" value={id} />

                        <p className='text-left'>{ message }</p>

                        <div className='row mt-3'>
                            <div className='col-6 pr-0'>
                                <button type="button" className="btn btn-default btn-block" onClick={() => handleClose()}>Cancel</button>
                            </div>

                            <div className='col-6 pl-0'>
                                <button type="submit" className={`btn btn-danger elevation-1 btn-block ml-2`}>
                                    OK
                                </button>
                            </div>
                        </div>
                    </form> 
                }
            />
        </>
    )
}

export default ModalDeleteRow;
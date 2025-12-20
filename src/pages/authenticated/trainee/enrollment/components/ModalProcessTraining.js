/* global $ */
import axios from 'axios';
import useGetToken from '../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import { useNavigate } from 'react-router-dom';
import useShowToaster from '../../../../../hooks/useShowToaster';
import { useEffect } from 'react';

const ModalProcessTraining = ({ data, dataReference, callbackFunction, id, status }) => {
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();

    const Process = async () => {
        try {
            setProgress(0);
            setShowLoader(true);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`process_training_toast_${id}`);

            const token = getToken('csrf-token');
            const formData = new FormData();
            data.forEach(e => formData.append(`reserve[]`, e));
            formData.append('status', status);

            const response = await axios.post(`${url}/enrollment/update_enrollment_request`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            $(`#process_training_${id}`).modal('hide');
            setShowLoader(false);
        }
    }

    const handleClose = () => {
        callbackFunction();
        $(`#process_training_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => callbackFunction()} />
            <SubmitLoadingAnim cls='loader'/>

            <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`process_training_${id}`}>
                <div className="modal-dialog modal-dialog-scrollable">
                    <div className="modal-content rounded-0">
                        <div className="modal-header text-bold">
                            Set Training Request 
                        </div>

                        <div className='modal-body'>
                            Are you sure you want to set this training as <strong>{ status }</strong>?
                            <div className='text-bold my-2'>Training:</div>

                            <ul>
                                {
                                    data.map((d, _) => {
                                        const trainingName = dataReference.find((dr) => dr.id === d);
                                        return trainingName ? <>
                                            <li>{trainingName.training.module.name}</li>
                                        </> : <></>
                                    })
                                }
                            </ul>
                        </div>

                        <div className='modal-footer py-1'>
                            <button type='button' className='btn btn-default border mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-2'></i> Close
                            </button>

                            <button type="button" onClick={() => Process()} className={`btn btn-primary elevation-1`}>
                                <i className='fas fa-save mr-2'></i> Proceed
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ModalProcessTraining;

/* global $ */
import Lottie from 'lottie-react';
import { useEffect, useState } from 'react';
import Success from '../lottie/Success.json';
import Error from '../lottie/Error.json';

const useShowToaster = () => {
    const [openToast, setOpenToast] = useState(false);
    const [toastMessage, setToastMessage] = useState("");
    const [toastStatus, setToastStatus] = useState("");
    const [toastId, setToastId] = useState('message_toast');

    useEffect(() => {
        if(openToast) {
            $(`#${toastId}`).modal('show');
        }
    }, [openToast]);

    const handleCloseModal = (callbackFunction = () => {}) => {
        callbackFunction();
        $(`#${toastId}`).modal('hide');
    }

    const Toast = ({ callbackFunction }) => {
        return ( 
            <>
                <div className='modal fade' data-backdrop="static" data-keyboard="false" id={toastId}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content">
                            <div className="modal-body pt-2 pb-2 text-center">
                                <Lottie 
                                    animationData={toastStatus === 'danger' ? Error : Success} 
                                    style={{
                                        height: '200px',
                                        width: '200px'
                                    }}
                                    className='m-auto'
                                />
                                <p className='w-100' style={{ fontWeight: 'normal' }}>{ toastMessage }</p>
                            </div>

                            <div className='modal-footer py-2'>
                                <button className={`btn btn-block btn-${toastStatus} elevation-1`} onClick={() => handleCloseModal(callbackFunction)} type='button'>
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    return { setOpenToast, Toast, setToastMessage, setToastStatus, toastStatus, setToastId };
}

export default useShowToaster;

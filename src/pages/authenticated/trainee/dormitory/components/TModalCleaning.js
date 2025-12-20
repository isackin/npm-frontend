/* global $ */
import { useState } from 'react';
import useShowToaster from '../../../../../hooks/useShowToaster';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import ModalTemplate from './../../../components/ModalTemplate';

const TModalCleaning = ({ id, data, tenantID, onSuccess }) => {
    const { setOpenToast, Toast, setToastMessage, setToastStatus } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const [remarks, setRemarks] = useState('');

    const handleClose = () => {
        setRemarks('');
        $(`#request_cleaning_modal_${id}`).modal('hide');
    };

    const SubmitRequest = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage('');

            // TODO: connect to real API endpoint for cleaning request
            // For now, just simulate success UI
            setOpenToast(true);
            setToastStatus('success');
            setToastMessage('Cleaning request submitted successfully.');

            if (onSuccess && typeof onSuccess === 'function') {
                onSuccess();
            }
        } finally {
            setShowLoader(false);
            handleClose();
        }
    };

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls="loader" />
            <ModalTemplate
                id={`request_cleaning_modal_${id}`}
                size={'md'}
                bodyClassName={''}
                header={
                    <div className="text-bold">Request Cleaning</div>
                }
                body={
                    <>
                        <p className="mb-2" style={{ fontSize: '14px' }}>
                            You are requesting room cleaning for <span className="text-bold">{data.dormitory_room?.room_name}</span>.
                        </p>
                        <div className="form-group mb-0">
                            <label className="text-bold" style={{ fontSize: '13px' }}>Remarks (optional)</label>
                            <textarea
                                className="form-control"
                                rows="3"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                placeholder="e.g. General cleaning, focus on bathroom"
                            />
                        </div>
                    </>
                }
                footer={
                    <>
                        <button
                            type='button'
                            className='btn btn-default elevation-1 mr-1'
                            onClick={handleClose}
                        >
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>

                        <button
                            type="button"
                            onClick={SubmitRequest}
                            className="btn btn-primary elevation-1"
                        >
                            <i className='fas fa-save mr-2'></i> Confirm Request
                        </button>
                    </>
                }
            />
        </>
    );
};

export default TModalCleaning;

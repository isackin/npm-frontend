/* global $ */
import { useState } from 'react';
import axios from 'axios';
import useShowToaster from '../../../../../hooks/useShowToaster';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import useGetToken from '../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import ModalTemplate from './../../../components/ModalTemplate';

const TModalServiceRequest = ({ id, service, data, tenantID, onSuccess }) => {
    const { setOpenToast, Toast, setToastMessage, setToastStatus } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { getToken } = useGetToken();
    const { url } = useSystemURLCon();
    const [remarks, setRemarks] = useState('');

    const handleClose = () => {
        setRemarks('');
        $(`#request_service_modal_${id}`).modal('hide');
    };

    const SubmitRequest = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage('');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('service_id', service.id);
            formData.append('tenant_id', tenantID);
            formData.append('remarks', remarks);

            const response = await axios.post(`${url}/dormitories/services/request`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message || `${service?.name || 'Service'} request submitted successfully.`);

            if (onSuccess && typeof onSuccess === 'function') {
                onSuccess();
            }
        } catch (error) {
            setOpenToast(true);
            setToastStatus('danger');
            setToastMessage(error.response?.data?.message || 'Failed to submit service request. Please try again.');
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
                id={`request_service_modal_${id}`}
                size={'md'}
                bodyClassName={''}
                header={
                    <div className="text-bold">Request {service?.name || 'Service'}</div>
                }
                body={
                    <>
                        {service?.description && (
                            <p className="mb-2" style={{ fontSize: '14px' }}>
                                {service.description}
                            </p>
                        )}
                        <p className="mb-2" style={{ fontSize: '14px' }}>
                            You are requesting <span className="text-bold">{service?.name || 'this service'}</span> for room <span className="text-bold">{data?.dormitory_room?.room_name || data?.room_name || 'your room'}</span>.
                        </p>
                        <div className="form-group mb-0">
                            <label className="text-bold" style={{ fontSize: '13px' }}>Remarks (optional)</label>
                            <textarea
                                className="form-control"
                                rows="3"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                placeholder={service?.remarks_placeholder || "Please provide any additional details or special requests..."}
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

export default TModalServiceRequest;


/* global $ */
import { Chip } from '@mui/material';
import useGetCurrentUser from '../../../../../hooks/useGetCurrentUser';
import useShowToaster from '../../../../../hooks/useShowToaster';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import axios from 'axios';
import useDateFormat from '../../../../../hooks/useDateFormat';
import ModalTemplate from './../../../components/ModalTemplate';

const TModalCancelExtension = ({ callbackFunction, tenantID, id, data }) => {
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { userData } = useGetCurrentUser();
    const { setOpenToast, Toast, setToastMessage, setToastStatus } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { formatDateToReadable } = useDateFormat();

    const SendDormitoryRequest = async () => {
        
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('type', 'DormitoryExtendRequest');
            const response = await axios.post(`${url}/dormitories/cancel_request/${data.extend_request?.id}`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch(error) {
            if(error.response.status === 500) {
                // removeToken('csrf-token');
                // navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally{
            $(`#TModalCancelExtension`).modal('hide');
            setShowLoader(false);
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        $(`#TModalCancelExtension`).modal('hide');
    }


    return (
        <>
            <Toast callbackFunction={() => handleClose()}/>
            <SubmitLoadingAnim cls='loader'/>


            <ModalTemplate
                id={`TModalCancelExtension`}
                size={'md'}
                bodyClassName={'px-4'}
                header={
                    <div className="text-bold py-2">View Dormitory Extension Request</div>
                }
                body={
                    <>
                    <div className=''>
                                <h6 className='text-bold mb-3'>{data?.dormitory_room?.room_name}</h6>
                                <div className='space-y-2 ml-4'>
                                    <div className='flex justify-between'>
                                        <span className='text-muted'>Extension Date:</span>
                                        <span className='font-medium pl-2'>
                                            {data?.extend_request?.date_of_extension}
                                        </span>
                                    </div>
                                    <div className='flex justify-between'>
                                        <span className='text-muted'>Status:</span>
                                        <span className='font-medium pl-2'> 
                                            <Chip variant='outlined' size='small' label={data?.extend_request?.status} color="warning" />
                                        </span>
                                    </div>
                                    <div className='flex justify-between'>
                                        <span className='text-muted'>Processed by:</span>
                                        <span className='font-medium pl-2'>{data?.extend_request?.processed_by === null ? ' ' : data?.extend_request?.processed_by}</span>
                                    </div>
                                    <div className='flex justify-between'>
                                        <span className='text-muted'>Latest date Update:</span>
                                        <span className='font-medium pl-2'> {formatDateToReadable(data?.extend_request?.updated_at)}</span>
                                    </div>
                                </div>
                    </div>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-2'></i> Close
                            </button>
                                    
                            <button type="button" onClick={() => SendDormitoryRequest()} className="btn btn-danger elevation-1">
                                <div className='d-flex align-item-center'>
                                    <span className='material-icons-outlined' >cancel</span> Cancel Request
                                </div>                            
                            </button>
                    </>
                }
            />
            {/* <div className="modal fade" data-backdrop="static" data-keyboard="false" id='TModalCancelExtension'>
                <div className="modal-dialog modal-md">
                    <div className="modal-content rounded-0">
                        <div className="modal-header text-bold py-2">View Dormitory Extension Request</div>
                        <div className="modal-body px-4">
                            <div className=''>
                                <h6 className='text-bold mb-3'>{data?.dormitory_room?.room_name}</h6>
                                <div className='space-y-2 ml-4'>
                                    <div className='flex justify-between'>
                                        <span className='text-muted'>Extension Date:</span>
                                        <span className='font-medium pl-2'>
                                            {data?.extend_request?.date_of_extension}
                                        </span>
                                    </div>
                                    <div className='flex justify-between'>
                                        <span className='text-muted'>Status:</span>
                                        <span className='font-medium pl-2'> 
                                            <Chip variant='outlined' size='small' label={data?.extend_request?.status} color="warning" />
                                        </span>
                                    </div>
                                    <div className='flex justify-between'>
                                        <span className='text-muted'>Processed by:</span>
                                        <span className='font-medium pl-2'>{data?.extend_request?.processed_by === null ? ' ' : data?.extend_request?.processed_by}</span>
                                    </div>
                                    <div className='flex justify-between'>
                                        <span className='text-muted'>Latest date Update:</span>
                                        <span className='font-medium pl-2'> {formatDateToReadable(data?.extend_request?.updated_at)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className='modal-footer py-1'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-2'></i> Close
                            </button>
                                    
                            <button type="button" onClick={() => SendDormitoryRequest()} className="btn btn-danger elevation-1">
                                <div className='d-flex align-item-center'>
                                    <span className='material-icons-outlined' >cancel</span> Cancel Request
                                </div>                            
                            </button>
                        </div>
                    </div>
                </div>
            </div> */}
        </>
    )
}

export default TModalCancelExtension;
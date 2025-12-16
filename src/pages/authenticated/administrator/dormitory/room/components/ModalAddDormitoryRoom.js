/* global $ */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FormControl, InputLabel, OutlinedInput } from '@mui/material';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../../hooks/useGetToken';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import ModalTemplate from '../../../../components/ModalTemplate';

const ModalAddDormitoryRoom = ({ data, modalTitle, id, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const [roomCount, setRoomCount] = useState('');

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`add_dormitory_room_toastt_${id}`);
            setMethod('POSTING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('room_count', roomCount);
            formData.append('room_slot', 2);
            formData.append('room_count', roomCount);
            if(data) formData.append('dormitoryId', data);

            const response = await axios.post(`${url}/admin/dormitory/create_dormitory_rooms`, formData, {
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
            setShowLoader(false);
            $(`#add_dorm_room_${id}`).modal('hide');
        }
    }


    const handleClose = () => {
        callbackFunction();
        $(`#add_dorm_room_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' isLoading={true} />

            <ModalTemplate 
                id={`add_dorm_room_${id}`}
                size={'md'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pb-2 pt-2'}
                body={
                    <>
                        <FormControl fullWidth margin='dense' variant="outlined">
                            <InputLabel htmlFor="name">Room Count <span className='text-danger'>*</span></InputLabel>
                            <OutlinedInput
                                required
                                value={roomCount}
                                onChange={(e) => setRoomCount(e.target.value)}
                                id="name"
                                type="number"
                                label="Room Count"
                            />
                        </FormControl>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>       
                        
                        <button type="button" disabled={ !roomCount } className={`btn btn-primary elevation-1`} onClick={() => ProcessModalFunc()}>
                            <i className='fas fa-save mr-2'></i> Save
                        </button>
                    </>
                }
            />
        </>
    )
}

export default ModalAddDormitoryRoom;
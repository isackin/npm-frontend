/* global $ */
import { useState } from 'react';
import DragDropFileInput from '../../../components/DragDropFileInput';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import useGetCurrentUser from '../../../../../hooks/useGetCurrentUser';
import useShowToaster from '../../../../../hooks/useShowToaster';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import axios from 'axios';
import ModalTemplate from '../../../components/ModalTemplate';

const TModalRequestNewDorm = ({ callbackFunction }) => {
    const [forType, setForType] = useState('');
    const [roomType, setRoomType] = useState('');
    const [mc, setMC] = useState(null);
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { userData } = useGetCurrentUser();
    const { setOpenToast, Toast, setToastMessage, setToastStatus } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();

    const SendDormitoryRequest = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('forType', forType);
            formData.append('roomType', roomType);
            if (forType === 'COUPLE') formData.append('file', mc);

            const response = await axios.post(`${url}/dormitories/request_tenant_room`, formData, {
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
        } finally{
            $(`#request_new_dorm`).modal('hide');
            setShowLoader(false);
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        setForType('');
        setRoomType('');
        setMC(null);
        $(`#request_new_dorm`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()}/>
            <SubmitLoadingAnim cls='loader'/>

            <ModalTemplate 
                id={'request_new_dorm'}
                size={'md'}
                header={<b>Request New Dormitory</b>}
                body={
                    <>
                        <FormControl fullWidth margin='dense' variant="outlined">
                            <InputLabel id="demo-simple-forType">For <span className='text-danger'>*</span></InputLabel>
                            <Select
                                labelId="demo-simple-forType"
                                id="demo-simple-select-forType"
                                value={forType}
                                label="For"
                                required
                                onChange={(e) => {
                                    setForType(e.target.value);
                                    setMC(null);
                                }}
                            >
                                <MenuItem value={userData?.gender}>{ userData?.gender }</MenuItem>
                                <MenuItem value="COUPLE">COUPLE</MenuItem>
                            </Select>
                        </FormControl>

                        {  
                            forType === 'COUPLE' && 
                                <div className='my-2'>
                                    <DragDropFileInput
                                        label={<div className='mb-2'>Attach Marriage Certificate <span className='text-danger'>*</span></div>}
                                        onChange={(file) => setMC(file)} 
                                        required
                                    />
                                </div>
                        }
                                    
                        <FormControl fullWidth margin='dense' variant="outlined">
                            <InputLabel id="demo-simple-roomType">Room Type <span className='text-danger'>*</span></InputLabel>
                            <Select    
                                labelId="demo-simple-roomType"
                                id="demo-simple-select-roomType"
                                required
                                value={roomType}
                                label="Room Type"
                                onChange={(e) => setRoomType(e.target.value)}
                            >
                                <MenuItem value="AIR-CONDITIONED">AIR-CONDITIONED</MenuItem>
                                <MenuItem value="NON-AIRCON">NON-AIRCON</MenuItem>
                            </Select>
                        </FormControl>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>
                                
                        <button type="button" disabled={ !forType || !roomType || (forType === "COUPLE" && mc === null) } onClick={() => SendDormitoryRequest()} className="btn btn-primary elevation-1">
                            <i className='fas fa-save mr-2'></i> Submit Request
                        </button>
                    </>
                }
            />
        </>
    )
}

export default TModalRequestNewDorm;
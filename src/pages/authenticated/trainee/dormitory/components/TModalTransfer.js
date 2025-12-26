/* global $ */
import { useState } from 'react';
import DragDropFileInput from '../../../components/DragDropFileInput';
import { FormControl, InputLabel, MenuItem, Select, TextareaAutosize } from '@mui/material';
import useGetCurrentUser from '../../../../../hooks/useGetCurrentUser';
import useShowToaster from '../../../../../hooks/useShowToaster';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import axios from 'axios';
import { TextField } from '@mui/material';
import ModalTemplate from './../../../components/ModalTemplate';

const TModalTransfer = ({ callbackFunction, tenantID, id, onSuccess }) => {
    const [TransferType, setTransferType] = useState('');
    const [reason, setReason] = useState('');
    const [otherReason, setOtherReason] = useState('');
    const [roomType, setRoomType] = useState('');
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
            formData.append('document_id', tenantID);
            formData.append('transfer_type', TransferType);
            formData.append('type', roomType);
            formData.append('reason', reason === "reason13" ? otherReason : ReasonList.find((p) => p.id === reason)?.text);
            const response = await axios.post(`${url}/dormitories/dormitory_transfer_request`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
            
            if (onSuccess && typeof onSuccess === 'function') {
                onSuccess();
            }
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
            $(`#request_transfer_modal`).modal('hide');
            setShowLoader(false);
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        setTransferType('');
        setRoomType('');
        setReason('');
        $(`#request_transfer_modal`).modal('hide');
    }



const ReasonList = [
    { id: "reason1", text: "Roommate conflict" },
    { id: "reason2", text: "Too noisy in the current room" },
    { id: "reason3", text: "Maintenance issues (leaks, ventilation, pests)" },
    { id: "reason4", text: "Safety or security concerns" },
    { id: "reason5", text: "Needs to transfer to a lower floor" },
    { id: "reason6", text: "Medical or health-related concerns" },
    { id: "reason7", text: "Wants to stay closer to friends or classmates" },
    { id: "reason8", text: "Financial reasons – needs a cheaper room" },
    { id: "reason9", text: "Prefers a quieter environment" },
    { id: "reason10", text: "Overcrowded room – lacks personal space" },
    { id: "reason11", text: "Upgrade to a better room type" },
    { id: "reason12", text: "Uncomfortable with neighbors’ behavior" },
    { id: "reason13", text: "Other" }
];








    return (
        <>
            <Toast callbackFunction={() => handleClose()}/>
            <SubmitLoadingAnim cls='loader'/>
            <ModalTemplate
                id={`request_transfer_modal`}
                size={'md'}
                bodyClassName={'px-4'}
                header={
                        <div className="text-bold py-2">Request Transfer</div>
                }
                body={
                    <>
                    <div className='row'>
                                    <div className='col-xl-6 '>
                                        <FormControl fullWidth margin='dense' variant="outlined" size='small' >
                                            <InputLabel id="demo-simple-forType">Transfer Type <span className='text-danger'>*</span></InputLabel>
                                            <Select
                                                labelId="demo-simple-forType"
                                                id="demo-simple-select-forType"
                                                value={TransferType}
                                                label="Transfer Type"
                                                required
                                                onChange={(e) => {
                                                    setTransferType(e.target.value);
                                                }}
                                            >
                                                <MenuItem value="CLASS">
                                                    <div className='d-flex align-items-center'>
                                                        <span className='material-icons-outlined mr-2 text-primary'>school</span>
                                                        Class
                                                    </div>
                                                </MenuItem>
                                                <MenuItem value="ROOM">
                                                    <div className='d-flex align-items-center'>
                                                        <span className='material-icons-outlined mr-2 text-primary'>account_balance</span>
                                                        Room
                                                    </div>
                                                </MenuItem>
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className='col-xl-6 '>
                                        <FormControl fullWidth margin='dense' variant="outlined" size='small'>
                                            <InputLabel id="demo-simple-roomType">Room Type <span className='text-danger'>*</span></InputLabel>
                                            <Select    
                                                labelId="demo-simple-roomType"
                                                id="demo-simple-select-roomType"
                                                required
                                                value={roomType}
                                                label="Room Type"
                                                onChange={(e) => setRoomType(e.target.value)}
                                            >
                                                <MenuItem value="AIR-CONDITIONED">
                                                    <div className='d-flex align-items-center'>
                                                        <span className='material-icons-outlined mr-2 text-info'>ac_unit</span> AIR-CONDITIONED
                                                    </div>
                                                </MenuItem>
                                                <MenuItem value="NON-AIRCON">
                                                    <div className='d-flex align-items-center'>
                                                        <span className='material-icons-outlined mr-2 text-danger'>mode_fan_off</span>NON-AIRCON
                                                    </div>
                                                </MenuItem>
                                            </Select>
                                        </FormControl>
                                    </div>
                    </div> 
                    <div className='row'>
                                <div className={`col-xl-12 ${reason !== "reason13" && 'mb-2'}`}>
                                    <FormControl fullWidth margin="dense" size='small'>
                                        <InputLabel id={`demo-simple-purpose-${id}`}>Reason <span className='text-danger'>*</span></InputLabel>
                                        <Select
                                            labelId={`demo-simple-purpose-${id}`}
                                            id={`demo-simple-purpose-${id}`}
                                            value={reason}
                                            label={<><span>Reason <span className='text-danger'>*</span></span></>}
                                            onChange={(e) => setReason(e.target.value)}
                                        >
                                            {
                                                ReasonList.map((Reason, index) => (
                                                    <MenuItem key={index} value={Reason.id}>{ Reason.text }</MenuItem>
                                                ))
                                            }
                                        </Select>
                                    </FormControl>
                                </div>

                                {
                                    reason === "reason13" &&
                                    <div className="col-xl-12 mb-2">
                                        <TextField
                                            margin='dense'
                                            fullWidth
                                            id="outlined-multiline-static-header-1"
                                            label={<><span>Other Reason <span className='text-danger'>*</span></span></>}
                                            multiline
                                            value={otherReason}
                                            onChange={(e) => setOtherReason(e.target.value)}
                                            rows={3}
                                            slotProps={{ htmlInput: { maxLength: 200 } }}
                                        />
                                    </div>
                                }
                    </div>
                    </>
                }
                footer={
                    <>
                    <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                        <i className='fas fa-times text-danger mr-2'></i> Close
                    </button>
                            
                    <button type="button" onClick={() => SendDormitoryRequest()} className="btn btn-primary elevation-1">
                        <i className='fas fa-save mr-2'></i> Submit Request
                    </button>
                    </>
                }
            />
            {/* <div className="modal fade" data-backdrop="static" data-keyboard="false" id='request_transfer_modal'>
                <div className="modal-dialog modal-md">
                    <div className="modal-content rounded-0">
                        <div className="modal-header text-bold py-2">Request Transfer</div>
                            <div className="modal-body px-4">
                                <div className='row'>
                                    <div className='col-xl-6 '>
                                        <FormControl fullWidth margin='dense' variant="outlined" size='small' >
                                            <InputLabel id="demo-simple-forType">Transfer Type <span className='text-danger'>*</span></InputLabel>
                                            <Select
                                                labelId="demo-simple-forType"
                                                id="demo-simple-select-forType"
                                                value={TransferType}
                                                label="Transfer Type"
                                                required
                                                onChange={(e) => {
                                                    setTransferType(e.target.value);
                                                }}
                                            >
                                                <MenuItem value="CLASS">
                                                    <div className='d-flex align-items-center'>
                                                        <span className='material-icons-outlined mr-2 text-primary'>school</span>
                                                        Class
                                                    </div>
                                                </MenuItem>
                                                <MenuItem value="ROOM">
                                                    <div className='d-flex align-items-center'>
                                                        <span className='material-icons-outlined mr-2 text-primary'>account_balance</span>
                                                        Room
                                                    </div>
                                                </MenuItem>
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className='col-xl-6 '>
                                        <FormControl fullWidth margin='dense' variant="outlined" size='small'>
                                            <InputLabel id="demo-simple-roomType">Room Type <span className='text-danger'>*</span></InputLabel>
                                            <Select    
                                                labelId="demo-simple-roomType"
                                                id="demo-simple-select-roomType"
                                                required
                                                value={roomType}
                                                label="Room Type"
                                                onChange={(e) => setRoomType(e.target.value)}
                                            >
                                                <MenuItem value="AIR-CONDITIONED">
                                                    <div className='d-flex align-items-center'>
                                                        <span className='material-icons-outlined mr-2 text-info'>ac_unit</span> AIR-CONDITIONED
                                                    </div>
                                                </MenuItem>
                                                <MenuItem value="NON-AIRCON">
                                                    <div className='d-flex align-items-center'>
                                                        <span className='material-icons-outlined mr-2 text-danger'>mode_fan_off</span>NON-AIRCON
                                                    </div>
                                                </MenuItem>
                                            </Select>
                                        </FormControl>
                                    </div>
                                </div> 
                            <div className='row'>
                                <div className={`col-xl-12 ${reason !== "reason13" && 'mb-2'}`}>
                                    <FormControl fullWidth margin="dense" size='small'>
                                        <InputLabel id={`demo-simple-purpose-${id}`}>Reason <span className='text-danger'>*</span></InputLabel>
                                        <Select
                                            labelId={`demo-simple-purpose-${id}`}
                                            id={`demo-simple-purpose-${id}`}
                                            value={reason}
                                            label={<><span>Reason <span className='text-danger'>*</span></span></>}
                                            onChange={(e) => setReason(e.target.value)}
                                        >
                                            {
                                                ReasonList.map((Reason, index) => (
                                                    <MenuItem key={index} value={Reason.id}>{ Reason.text }</MenuItem>
                                                ))
                                            }
                                        </Select>
                                    </FormControl>
                                </div>

                                {
                                    reason === "reason13" &&
                                    <div className="col-xl-12 mb-2">
                                        <TextField
                                            margin='dense'
                                            fullWidth
                                            id="outlined-multiline-static-header-1"
                                            label={<><span>Other Reason <span className='text-danger'>*</span></span></>}
                                            multiline
                                            value={otherReason}
                                            onChange={(e) => setOtherReason(e.target.value)}
                                            rows={3}
                                            slotProps={{ htmlInput: { maxLength: 200 } }}
                                        />
                                    </div>
                                }
                                </div>
                            </div>

                        <div className='modal-footer py-1'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-2'></i> Close
                            </button>
                                    
                            <button type="button" onClick={() => SendDormitoryRequest()} className="btn btn-primary elevation-1">
                                <i className='fas fa-save mr-2'></i> Submit Request
                            </button>
                        </div>
                    </div>
                </div>
            </div> */}
        </>
    )
}

export default TModalTransfer;
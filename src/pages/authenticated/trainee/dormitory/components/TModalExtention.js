/* global $ */
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import axios from 'axios';
import dayjs from 'dayjs';
import { useState } from 'react';
import useGetToken from '../../../../../hooks/useGetToken';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../hooks/useShowToaster';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import DormitoryRequestPurposeList from './../../../../../context/DormitoryRequestPurposeList';
import ModalTemplate from './../../../components/ModalTemplate';

const TModalExtention = ({ callbackFunction, tenantID, id, data, onSuccess }) => {
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const { setOpenToast, Toast, setToastMessage, setToastStatus } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const [days, setDays] = useState(null);
    const LibrarypurposeList = DormitoryRequestPurposeList();
    const [purpose, setPurpose] = useState("");
    const [otherPurpose, setOtherPurpose] = useState("");



    const SendDormitoryRequest = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('document_id', tenantID);
            formData.append('date', days.format('YYYY-MM-DD'));
            const response = await axios.post(`${url}/dormitories/extension_request`, formData, {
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
        } catch (error) {
            if (error.response.status === 500) {
                // removeToken('csrf-token');
                // navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            $(`#request_extension_modal`).modal('hide');
            setShowLoader(false);
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        $(`#request_extension_modal`).modal('hide');
    }



    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' />
            <ModalTemplate
                id={`request_extension_modal`}
                size={'md'}
                bodyClassName={''}
                header={
                    <div className="text-bold">Request Dormitory Extension</div>
                }
                body={
                    <>
                        <span className='text-bold' style={{ fontSize: '14px' }}>You are About to Extend Your Dormitory Stay in {data.dormitory_room?.room_name}. Please Pick your extension date.</span>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DemoContainer components={['DatePicker']}>
                                <DatePicker
                                    minDate={dayjs(data?.tenant_to_date).add(1, 'day')}
                                    label="Pick your extension date"
                                    value={days}
                                    onChange={(newValue) => {
                                        setDays(newValue);
                                    }}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            size: 'small',
                                        },
                                    }}
                                />
                            </DemoContainer>
                        </LocalizationProvider>
                        <span className='text-bold' style={{ fontSize: '14px' }}></span>
                        <div className="p-1"></div>
                        <FormControl fullWidth variant="outlined">
                            <InputLabel size='small' id="purpose-label">Purpose</InputLabel>

                            <Select
                                size='small'
                                labelId="purpose-label"
                                id="purpose-select"
                                value={purpose}
                                label="Purpose"
                                onChange={(e) => setPurpose(e.target.value)}
                            >
                                {LibrarypurposeList.map((purposeItem, index) => (
                                    <MenuItem
                                        key={index}
                                        value={purposeItem.id}
                                        sx={{
                                            whiteSpace: 'normal',
                                            wordBreak: 'break-word',
                                            py: 1.5,
                                        }}
                                    >
                                        {purposeItem.text}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        {purpose === "reason13" && (
                            <div className="mt-3">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Please specify your purpose"
                                    value={otherPurpose}
                                    onChange={(e) => setOtherPurpose(e.target.value)}
                                />
                            </div>
                        )}
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>

                        <button type="button"
                            disabled={days === null}
                            onClick={() => SendDormitoryRequest()} className="btn btn-primary elevation-1">
                            <i className='fas fa-save mr-2'></i> Confirm Request
                        </button>
                    </>
                }
            />
            {/* <div className="modal fade" data-backdrop="static" data-keyboard="false" id='request_extension_modal'>
                <div className="modal-dialog modal-md">
                    <div className="modal-content rounded-5 border-0">
                        <div className="modal-header text-bold py-2">Request Dormitory Extension</div>
                        <div className="modal-body">
                            <span className='text-bold' style={{fontSize:'14px'}}>You are About to Extend Your Dormitory Stay in {data.dormitory_room?.room_name}. Please Pick your extension date.</span>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DemoContainer components={['DatePicker']}>
                                    <DatePicker    
                                        minDate={dayjs(data?.tenant_to_date).add(1, 'day')}
                                        label="Pick your extension date"
                                        value={days}
                                        onChange={(newValue) => {
                                            setDays(newValue);
                                        }}
                                        slotProps={{
                                            textField: {
                                            fullWidth: true,
                                            size: 'small',
                                            },
                                        }}
                                    />
                                </DemoContainer>
                            </LocalizationProvider>
                            <span className='text-bold' style={{fontSize:'14px'}}></span>
                        </div>
                        <div className='modal-footer py-1'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-2'></i> Close
                            </button>
                                    
                            <button type="button" 
                                disabled={days === null}
                                onClick={() => SendDormitoryRequest()} className="btn btn-primary elevation-1">
                                <i className='fas fa-save mr-2'></i> Confirm Request
                            </button>
                        </div>
                    </div>
                </div>
            </div> */}
        </>
    )
}

export default TModalExtention;
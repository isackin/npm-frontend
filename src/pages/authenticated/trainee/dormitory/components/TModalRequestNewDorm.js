/* global $ */
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useGetCurrentUser from '../../../../../hooks/useGetCurrentUser';
import useGetToken from '../../../../../hooks/useGetToken';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../hooks/useShowToaster';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import DragDropFileInput from '../../../components/DragDropFileInput';
import ModalTemplate from '../../../components/ModalTemplate';
import CustomDateRangePicker from './CustomDateRangePicker';

const TModalRequestNewDorm = ({ callbackFunction }) => {
    const [forType, setForType] = useState('');
    const [roomType, setRoomType] = useState('');
    const [mc, setMC] = useState(null);
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);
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

            // Validate date range
            if (!fromDate || !toDate) {
                throw new Error("Please select a valid date range");
            }

            // Validate end date is after start date
            if (fromDate.isAfter(toDate)) {
                throw new Error("End date must be after start date");
            }

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('forType', forType);
            formData.append('roomType', roomType);
            formData.append('startDate', fromDate.format('YYYY-MM-DD'));
            formData.append('endDate', toDate.format('YYYY-MM-DD'));
            if (forType === 'COUPLE') formData.append('file', mc);

            const response = await axios.post(`${url}/dormitories/request_tenant_room`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch (error) {
            if (error.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response?.data?.message || error.message || "An error occurred");
            }
        } finally {
            $(`#request_new_dorm`).modal('hide');
            setShowLoader(false);
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        setForType('');
        setRoomType('');
        setMC(null);
        setFromDate(null);
        setToDate(null);
        $(`#request_new_dorm`).modal('hide');
    }

    // Calculate minimum date (today)
    const minDate = new Date();

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate
                id={'request_new_dorm'}
                size={'md'}
                header={<b>Request New Dormitory</b>}
                body={
                    <>
                        <div className='row'>
                            <div className='col-xl-12 mb-3'>
                                <div className="border rounded p-3" style={{
                                    backgroundColor: '#f8f9fa',
                                    borderColor: '#e9ecef'
                                }}>
                                    <div className="d-flex align-items-center mb-2">
                                        <span className="material-icons-outlined mr-2 text-warning" style={{ fontSize: '16px' }}>
                                            warning
                                        </span>
                                        <h6 className="mb-0" style={{ fontSize: '14px', fontWeight: '600' }}>
                                            Before You Proceed
                                        </h6>
                                    </div>
                                    <p className="mb-0" style={{ fontSize: '13px' }}>
                                        Please ensure you select the correct accommodation type and room preference.
                                        <span className="text-danger"> All fields marked with * are required.</span>
                                        Your request will be processed based on availability.
                                    </p>
                                </div>
                            </div>
                            <div className='col-xl-4'>
                                <FormControl size='small' fullWidth margin='dense' variant="outlined">
                                    <InputLabel id="demo-simple-forType" style={{ fontSize: '14px' }}>For <span className='text-danger'>*</span></InputLabel>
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
                                        <MenuItem value={userData?.gender} style={{ fontSize: '14px' }}>{userData?.gender}</MenuItem>
                                        <MenuItem value="COUPLE" style={{ fontSize: '14px' }}>COUPLE</MenuItem>
                                    </Select>
                                </FormControl>
                            </div>
                            <div className='col-xl-8'>
                                <FormControl size='small' fullWidth margin='dense' variant="outlined">
                                    <InputLabel id="demo-simple-roomType" style={{ fontSize: '14px' }}>Room Type <span className='text-danger'>*</span></InputLabel>
                                    <Select
                                        labelId="demo-simple-roomType"
                                        id="demo-simple-select-roomType"
                                        required
                                        value={roomType}
                                        label="Room Type"
                                        onChange={(e) => setRoomType(e.target.value)}
                                    >
                                        <MenuItem value="AIR-CONDITIONED" style={{ fontSize: '14px' }}>AIR-CONDITIONED</MenuItem>
                                        <MenuItem value="NON-AIRCON" style={{ fontSize: '14px' }}>NON-AIRCON</MenuItem>
                                    </Select>
                                </FormControl>
                            </div>
                            <div className='col-xl-12 mt-3'>
                                <label style={{ fontSize: '14px', marginBottom: '4px', display: 'block' }}>
                                    Date Range <span className='text-danger'>*</span>
                                </label>
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <CustomDateRangePicker
                                        value={[fromDate, toDate]}
                                        onChange={(from, to) => {
                                            setFromDate(from);
                                            setToDate(to);
                                        }}
                                        size="small"
                                        placeholder="Select your stay period"
                                    />
                                </LocalizationProvider>
                                <small className="text-muted" style={{ fontSize: '12px', display: 'block', marginTop: '4px' }}>
                                    Select your intended check-in and check-out dates
                                </small>
                            </div>
                        </div>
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
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>

                        <button type="button" disabled={!forType || !roomType || (forType === "COUPLE" && mc === null)} onClick={() => SendDormitoryRequest()} className="btn btn-primary elevation-1">
                            <i className='fas fa-save mr-2'></i> Submit Request
                        </button>
                    </>
                }
            />
        </>
    )
}

export default TModalRequestNewDorm;
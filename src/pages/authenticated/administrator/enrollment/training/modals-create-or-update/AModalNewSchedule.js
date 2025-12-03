/* global $ */
import { FormControl, InputLabel, MenuItem, OutlinedInput, Select } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { useEffect, useState } from 'react';
import axios from 'axios';
import useGetToken from '../../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import dayjs from 'dayjs';
import ModalTemplate from '../../../../components/ModalTemplate';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';

const AModalNewSchedule = ({ data, httpMethod, modalOpenId, id, modalTitle, callbackFunction }) => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const [module, setModule] = useState('');
    const [status, setStatus] = useState('');
    const [dailyHour, setDailyHour] = useState('');
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);
    const [slot, setSlot] = useState('');
    const [venue, setVenue] = useState('');
    const [room, setRoom] = useState('');
    const [batch, setBatch] = useState('');
    const [preference, setPreference] = useState('');
    const [modules, setModules] = useState([]);
    const [isFetching, setIsFetching] = useState(true);

    useEffect(() => { 
        GetData();

        if(modalOpenId === id && data) {
            setModule(data.main.course_module_id);
            setStatus(data.main.status);
            setDailyHour(data.main.daily_hours);
            setFromDate(dayjs(data.main.schedule_from));
            setToDate(dayjs(data.main.schedule_to));
            setSlot(data.main.schedule_slot);
            setVenue(data.main.venue);
            setRoom(data.main.room);
            setBatch(data.main.batch_number);
            setPreference(data.main.schedule_preference);
        }

        return () => {};
    }, [isFetching]);

    const GetData = async () => {
        try {
            setIsFetching(isFetching);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/trainings/get_modules`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            setModules(response.data.modules);
        } catch(error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`module_toast_${id}`);
            setMethod(httpMethod === "POST" ? 'POSTING...' : 'UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('module', module);
            formData.append('dailyHour', dailyHour);
            formData.append('slot', slot);
            formData.append('venue', venue);
            formData.append('room', room);
            formData.append('batch', batch);
            formData.append('preference', preference);
            formData.append('fromDate', fromDate.format('YYYY-MM-DD'));
            formData.append('toDate', toDate.format('YYYY-MM-DD'));
            formData.append('httpMethod', httpMethod);

            if(data) {
                formData.append('documentId', id);
                formData.append('status', status);
            }

            const response = await axios.post(`${url}/admin/trainings/create_or_update_schedule`, formData, {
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
            $(`#training_${id}`).modal('hide');
        }
    }

    const handleClose = () => {
        setModule('');
        setStatus('');
        setDailyHour('');
        setFromDate(null);
        setToDate(null);
        setSlot('');
        setVenue('');
        setRoom('');
        setBatch('');
        setPreference('');
        setModules([]);

        callbackFunction(false);
        $(`#training_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' isLoading={true} />

            <ModalTemplate 
                id={`training_${id}`}
                size={'lg'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'pt-2 px-4'}
                body={
                    isFetching 
                        ? <SkeletonLoader onViewMode="update" />
                        :  <>
                                <div className='row'>
                                    <div className='col-xl-4'>
                                        <FormControl fullWidth margin='dense' variant="outlined">
                                            <InputLabel id="demo-simple-module">Module <span className='text-danger'>*</span></InputLabel>
                                            <Select
                                                required
                                                labelId="demo-simple-module"
                                                id="demo-simple-module-0"
                                                value={module}
                                                label="Module"
                                                onChange={(e) => setModule(e.target.value)}
                                            >
                                                { 
                                                    modules.map((module, index) => (
                                                        <MenuItem key={index} value={module.id}>{module.name}</MenuItem>
                                                    ))
                                                }
                                            </Select>
                                        </FormControl>
                                    </div>

                                    <div className='col-xl-4'>
                                        <FormControl fullWidth margin='dense' variant="outlined">
                                            <InputLabel htmlFor="dailyHour">Hour <span className='text-danger'>*</span></InputLabel>
                                            <OutlinedInput
                                                required
                                                value={dailyHour}
                                                onChange={(e) => setDailyHour(e.target.value)}
                                                id="dailyHour"
                                                type="number"
                                                label="Hour"
                                            />
                                        </FormControl>
                                    </div>

                                    <div className='col-xl-4'>
                                        <FormControl fullWidth margin='dense' variant="outlined">
                                            <InputLabel htmlFor={`batch_${id}`}>Batch <span className='text-danger'>*</span></InputLabel>
                                            <OutlinedInput
                                                required
                                                value={batch}
                                                onChange={(e) => setBatch(e.target.value)}
                                                id={`batch_${id}`}
                                                type="text"
                                                label="Batch"
                                            />
                                        </FormControl>
                                    </div>

                                    <div className='col-xl-4'>
                                        <FormControl fullWidth margin='dense' variant="outlined">
                                            <InputLabel htmlFor={`room_${id}`}>Room <span className='text-danger'>*</span></InputLabel>
                                            <OutlinedInput
                                                required
                                                value={room}
                                                onChange={(e) => setRoom(e.target.value)}
                                                id={`room_${id}`}
                                                type="text"
                                                label="room"
                                            />
                                        </FormControl>
                                    </div>
                                    
                                    <div className='col-xl-4'>
                                        <FormControl fullWidth margin='dense' variant="outlined">
                                            <InputLabel id={`preference_${id}`}>Preference <span className='text-danger'>*</span></InputLabel>
                                            <Select
                                                required
                                                id={`preference_${id}`}
                                                value={preference}
                                                label="Preference"
                                                onChange={(e) => setPreference(e.target.value)}
                                            >
                                                <MenuItem value="FACE TO FACE">FACE TO FACE</MenuItem>
                                                <MenuItem value="ONLINE">ONLINE</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </div>


                                    <div className='col-xl-4'>
                                        <FormControl fullWidth margin='dense' variant="outlined">
                                            <InputLabel htmlFor={`slot_${id}`}>Slot <span className='text-danger'>*</span></InputLabel>
                                            <OutlinedInput
                                                required
                                                value={slot}
                                                onChange={(e) => setSlot(e.target.value)}
                                                id={`slot_${id}`}
                                                type="number"
                                                label="Slot"
                                            />
                                        </FormControl>
                                    </div>
                                    
                                    <div className='col-xl-12'>
                                        <FormControl fullWidth margin='dense' variant="outlined">
                                            <InputLabel htmlFor={`venue_${id}`}>Venue <span className='text-danger'>*</span></InputLabel>
                                            <OutlinedInput
                                                required
                                                value={venue}
                                                onChange={(e) => setVenue(e.target.value)}
                                                id={`venue_${id}`}
                                                type="text"
                                                label="Venue"
                                            />
                                        </FormControl>
                                    </div>
                                    
                                    <div className='col-xl-6'>
                                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                                            <DemoContainer components={['DatePicker']}>
                                                <DatePicker 
                                                    value={fromDate} 
                                                    minDate={dayjs()}
                                                    onChange={(e) => setFromDate(e)} 
                                                    label={<p>From <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                                />
                                            </DemoContainer>
                                        </LocalizationProvider>
                                    </div>
                                    
                                    <div className='col-xl-6'>
                                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                                            <DemoContainer components={['DatePicker']}>
                                                <DatePicker 
                                                    value={toDate} 
                                                    minDate={fromDate}
                                                    onChange={(e) => setToDate(e)} 
                                                    label={<p>To <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                                />
                                            </DemoContainer>
                                        </LocalizationProvider>
                                    </div>

                                    <div className='col-xl-4'>
                                        {
                                            httpMethod === 'update' && <>
                                                <FormControl fullWidth margin='dense' variant="outlined">
                                                    <InputLabel id="demo-simple-status">Status</InputLabel>
                                                    <Select
                                                        labelId="demo-simple-status"
                                                        id="demo-simple-select"
                                                        value={status}
                                                        label="Status"
                                                        onChange={(e) => setStatus(e.target.value)}
                                                    >
                                                        <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                                                        <MenuItem value="INACTIVE">INACTIVE</MenuItem>
                                                    </Select>
                                                </FormControl>
                                            </>
                                        }
                                    </div>
                                </div>
                            </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>       
                        
                        <button type="button" onClick={() => ProcessModalFunc()} disabled={
                            !module ||
                            !fromDate || 
                            !toDate || 
                            !slot || 
                            !venue || 
                            !batch || 
                            !room || 
                            !preference ||
                            !dailyHour ||
                            isFetching
                        } className={`btn btn-${ httpMethod === 'POST' ? 'primary' : 'warning' } elevation-1`}>
                            <i className='fas fa-save mr-2'></i> { httpMethod === 'POST' ? 'Save' : 'Save Changes' }
                        </button>
                    </>
                }
            />
        </>
    )
}

export default AModalNewSchedule;
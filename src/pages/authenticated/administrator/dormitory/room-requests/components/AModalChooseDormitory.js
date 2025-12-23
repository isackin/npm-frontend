/* global $ */
import { FormControl, InputLabel, Select, MenuItem, Box, Tooltip, FormGroup, FormControlLabel, Checkbox, OutlinedInput, TextField } from '@mui/material';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import ModalTemplate from '../../../../components/ModalTemplate';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { useEffect, useState } from 'react';
import axios from 'axios';
import useGetToken from '../../../../../../hooks/useGetToken';

const AModalChooseDormitory = ({ id, data, modalTitle, callbackFunction, httpMethod }) => {
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const [isFetching, setIsFetching] = useState(true);
    const [isSingleAccomodation, setIsSingleAccommodation] = useState(false);
    const [choosenRoom, setChoosenRoom] = useState('');
    const [occupancyStatus, setOccupancyStatus] = useState("");
    const [purpose, setPurpose] = useState("");
    const [otherPurpose, setOtherPurpose] = useState("");
    const [rooms, setRooms] = useState([]);
    const navigate = useNavigate();
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);

    const handleClose = () => {
        callbackFunction(false);
        $(`#choose_dormitory_${id}`).modal('hide');
    }

    const GetAvailableRooms = async () => {
        try {
            setIsFetching(true);

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('dormId', data.id);

            const response = await axios.post(`${url}/admin/dormitory/create-walk-in-request/get_available_rooms`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const r = response.data.rooms;

            setRooms(r);
            if(r.length > 0 && httpMethod === 'POST') setChoosenRoom(r[0].id);
            console.log(r[0].id);
            
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    const SubmitRequest = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`update_request_toast_${id}`);
            setMethod(httpMethod === 'POST' ? 'POSTING...' : 'UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('userId', data.userId);
            formData.append('dormId', data.id);
            formData.append('forType', data.forType);
            formData.append('processType', 'WALK-IN');
            formData.append('isAirConditioned', data.isAirConditioned);
            formData.append('filename', data.filename);
            formData.append('single_accommodation', isSingleAccomodation ? 'YES' : 'NO');
            formData.append('status_of_occupancy', occupancyStatus);
            formData.append('roomId', choosenRoom);
            formData.append('fromDate', fromDate.format('YYYY-MM-DD'));
            formData.append('toDate', toDate.format('YYYY-MM-DD'));
            formData.append('httpMethod', httpMethod);
            formData.append('purpose', purpose !== 'reason13' ? purposeList.find((p) => p.id === purpose)?.text : otherPurpose);

            if(httpMethod === "UPDATE") {
                formData.append('documentId', data.id);
            }
        
            const response = await axios.post(`${url}/admin/dormitory/create-walk-in-request/create_or_update_request`, formData, {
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
        } catch (error) {
            if(error.response.status === 500) {
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            setShowLoader(false);
            $(`#choose_dormitory_${id}`).modal('hide');
        }
    }

    const purposeList = [
        { id: "reason1", text : "Access required training materials that aren't online" },
        { id: "reason2", text : "Dive deeper into topics covered in class" },
        { id: "reason3", text : "Prepare for exams or certification tests" },
        { id: "reason4", text : "Read case studies and real-world examples" },
        { id: "reason5", text : "Build research and critical-thinking skills" },
        { id: "reason6", text : "Stay current with industry trends and best practices" },
        { id: "reason7", text : "Explore supplementary subjects that broaden skill sets" },
        { id: "reason8", text : "Have a quiet, focused environment for reading" },
        { id: "reason9", text : "Reference specific chapters while working on projects" },
        { id: "reason10", text : "Develop a habit of continuous, self-directed learning" },
        { id: "reason11", text : "Improve vocabulary and professional communication" },
        { id: "reason12", text : "Gain diverse perspectives from authors worldwide" },
        { id: "reason13", text : "Other" }
    ];

    useEffect(() => {
        GetAvailableRooms(true);
        return () => {};
    }, [id]);

    return (
        <>
            <SubmitLoadingAnim cls="loader" />
            <Toast callbackFunction={() => callbackFunction(true)} />

            <ModalTemplate 
                id={`choose_dormitory_${id}`}
                size={'xl'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-1 pb-2'}
                body={
                    <>
                        {
                            isFetching
                                ? <SkeletonLoader onViewMode={'update'} />
                                : <>
                                    <div className="row">
                                        <div className="col-xl-7"></div>

                                        <div className="col-xl-5">
                                            <FormControl fullWidth margin='dense' variant="outlined">
                                                <InputLabel id="demo-simple-choose-room">Choose Room <span className="text-danger">*</span></InputLabel>
                                                <Select
                                                    required
                                                    labelId="demo-simple-choose-room"
                                                    id="demo-simple-select"
                                                    value={choosenRoom}
                                                    label="Choose Room"
                                                    onChange={(e) => setChoosenRoom(e.target.value)}
                                                >
                                                    {
                                                        rooms.map((r, i) => (
                                                            <MenuItem key={i} value={r.id}>
                                                                Room #{`${r.id}${i === 0 ? ' - Recommended' : ''}`}
                                                            </MenuItem>
                                                        ))
                                                    }
                                                </Select>
                                            </FormControl>

                                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                <DemoContainer sx={{ marginBottom: '2px' }} components={['DatePicker']}>
                                                    <DatePicker 
                                                        value={fromDate} 
                                                        minDate={dayjs().add(1, 'day')}
                                                        onChange={(e) => setFromDate(e)} 
                                                        label={<p>From <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                                    />
                                                </DemoContainer>
                                            </LocalizationProvider>

                                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                <DemoContainer sx={{ marginBottom: '2px' }} components={['DatePicker']}>
                                                    <DatePicker 
                                                        value={toDate} 
                                                        minDate={fromDate && fromDate.add(1, 'day')}
                                                        onChange={(e) => setToDate(e)} 
                                                        label={<p>To <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                                    />
                                                </DemoContainer>
                                            </LocalizationProvider>

                                            <FormControl fullWidth margin="dense">
                                                <InputLabel id="demo-simple-purpose-label">Purpose <span className='text-danger'>*</span></InputLabel>
                                                <Select
                                                    required
                                                    labelId="demo-simple-purpose-label"
                                                    id="demo-simple-purpose"
                                                    value={purpose}
                                                    label="Purpose"
                                                    onChange={(e) => setPurpose(e.target.value)}
                                                >
                                                    {
                                                        purposeList.map((p, i) => (
                                                            <MenuItem key={i} value={p.id}>{ p.text }</MenuItem>
                                                        ))
                                                    }
                                                </Select>
                                            </FormControl>

                                            {
                                                purpose === "reason13" &&
                                                <TextField
                                                    margin='dense'
                                                    fullWidth
                                                    id="outlined-multiline-static-header-1"
                                                    label={<><span>Other Purpose <span className='text-danger'>*</span></span></>}
                                                    multiline
                                                    value={otherPurpose}
                                                    onChange={(e) => setOtherPurpose(e.target.value)}
                                                    rows={5}
                                                />
                                            }


                                            <FormControl fullWidth margin="dense">
                                                <InputLabel id="demo-simple-occupancyStatus-label">Occupant Status <span className='text-danger'>*</span></InputLabel>
                                                <Select
                                                    required
                                                    labelId="demo-simple-occupancyStatus-label"
                                                    id="demo-simple-occupancyStatus"
                                                    value={occupancyStatus}
                                                    label="Occupant Status"
                                                    onChange={(e) => setOccupancyStatus(e.target.value)}
                                                >
                                                    <MenuItem value="TRAINEE">TRAINEE</MenuItem>
                                                    <MenuItem value="PAYING GUEST/VISITOR">PAYING GUEST/VISITOR</MenuItem>
                                                    <MenuItem value="NON-PAYING GUEST/VISITOR">NON-PAYING GUEST/VISITOR</MenuItem>
                                                    <MenuItem value="NMP PERSONNEL (REGULAR/JOW)">NMP PERSONNEL (REGULAR/JOW)</MenuItem>
                                                </Select>
                                            </FormControl>

                                            <FormGroup fullWidth>
                                                <FormControlLabel control={<Checkbox onChange={() => setIsSingleAccommodation(!isSingleAccomodation)} />} label="Single Accommodation" />
                                            </FormGroup>

                                            {
                                                (isSingleAccomodation && ['TRAINEE', 'PAYING GUEST/VISITOR'].includes(occupancyStatus)) &&
                                                <div className='alert alert-light mb-0'>
                                                    <strong>Note:</strong> Please be advised that the rate for single accomodation is calculated based on a minimum of two full-paying occupants.
                                                </div>
                                            }
                                        </div>
                                    </div>
                                </>
                        }
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>

                        {
                            !isFetching &&
                            <button type="button" disabled={
                                !choosenRoom ||
                                !fromDate ||
                                !toDate ||
                                !purpose ||
                                (purpose === 'reason13' && !otherPurpose)  
                            } onClick={() => SubmitRequest()} className={`btn btn-${ httpMethod === 'POST' ? 'primary' : 'warning' } elevation-1`}>
                                <i className='fas fa-save mr-2'></i> { httpMethod === 'POST' ? 'Submit' : 'Save Changes' }
                            </button>
                        }
                    </>
                }
            />
        </>
    )
}

export default AModalChooseDormitory;
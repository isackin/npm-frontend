/* global $ */
import { FormControl, InputLabel, Select, MenuItem, Box, Tooltip } from '@mui/material';
import { useEffect, useState } from 'react';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import useGetToken from '../../../../../../hooks/useGetToken';
import { Link, useNavigate } from 'react-router-dom';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import axios from 'axios';
import dayjs from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import useDateFormat from '../../../../../../hooks/useDateFormat';

const AModalUpdateRequest = ({ id, data, modalTitle, callbackFunction, canUpdateRoom, showExtensionData = false }) => {
    const { url } = useSystemURLCon();
    const [status, setStatus] = useState('');
    const [newStatus, setNewStatus] = useState('');
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);
    const { formatDateToReadable } = useDateFormat();
    const [isFetching, setIsFetching] = useState(true);
    const [rooms, setRooms] = useState([]);
    const [chosenRoom, setChosenRoom] = useState('');

    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const SaveChanges = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`update_request_toast_${id}`);
            setMethod('UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('status', newStatus);
            
            if(["APPROVED", "FOR PAYMENT"].includes(newStatus)) {
                formData.append('from', fromDate.format('YYYY-MM-DD'));
                formData.append('to', toDate.format('YYYY-MM-DD'));
                formData.append('room', chosenRoom);  
            }

            formData.append('status', newStatus);
            formData.append('documentId', id);

            const response = await axios.post(`${url}/admin/dormitory/update_status_dormitory`, formData, {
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
                setToastStatus('error');
                setToastMessage(error.response.data.message);
            }
        } finally {
            setShowLoader(false);
            setStatus('');
            setNewStatus('');
            setFromDate(null);
            setToDate(null);
            $(`#update_request_${id}`).modal('hide');
        }
    }

    useEffect(() => {
        if(isFetching) {
            GetRecommendedRooms(); 
        }

        return () => {};
    }, [data, isFetching]);

    const GetRecommendedRooms = async () => {
        if(data.dormitory_room_id !== null) {
            setRooms(data.dormitory_room);
            setChosenRoom(data.dormitory_room_id);
            setIsFetching(false);
        } else {
            try {
                const token = getToken('csrf-token');
                const preType = data.trainee.latest_trainee_enrolled_courses 
                    ? data.room_type === "AIR-CONDITIONED" ? "TRAINEES ENROLLED AIR-CONDITIONED" : "TRAINEES ENROLLED NON-AIRCON"
                    : data.room_type === "AIR-CONDITIONED" ? "GUESTS AIR-CONDITIONED" : "GUESTS NON-AIRCON";

                const response = await axios.post(`${url}/admin/dormitory/get_recommended_room`, {
                    'room_for_type' : data.room_for_type,
                    'room_type' : preType
                }, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                setRooms(response.data.rooms[0]);
                setChosenRoom(response.data.rooms[0]?.id);
            } catch (error) {
                if(error.response.status === 500) {
                    removeToken('csrf-token');
                    navigate('/access-denied');
                }
            } finally {
                setIsFetching(false);
            }
        }

        setStatus(data?.tenant_status);
        setNewStatus(data?.tenant_status);
        setFromDate(dayjs(data?.tenant_from_date));
        setToDate(dayjs(data?.tenant_to_date));
    }

    const closeModal = () => {
        callbackFunction(false);
        setStatus('');
        setIsFetching(true);
        setNewStatus('');
        setFromDate(null);
        setToDate(null);
        $(`#update_request_${id}`).modal('hide');
    }

    return (
        <>
            <SubmitLoadingAnim cls="loader" />
            <Toast callbackFunction={() => {
                setIsFetching(true);
                callbackFunction(false);
            }} />

            <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`update_request_${id}`}>
                <div className="modal-dialog modal-dialog-scrollable">
                    <div className="modal-content rounded-0">
                        <div className="modal-header">
                            <span className="modal-title">
                                <div style={{ lineHeight: '20px' }} className='text-left'>
                                    <strong>{ modalTitle }</strong>
                                    { id > 0 && 
                                        <><br />ID#: { id }</> 
                                    }
                                </div>
                            </span>
                        </div>

                        <div className="modal-body pt-2 px-4">
                            {
                                !isFetching 
                                    ?  <div className='row mt-2'>
                                            <div className='col-xl-12 mb-2'>
                                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                    <DemoContainer sx={{ marginBottom: '2px' }} components={['DatePicker']}>
                                                        <DatePicker 
                                                            readOnly={!["PENDING"].includes(data.tenant_status)}
                                                            value={fromDate} 
                                                            minDate={dayjs()}
                                                            onChange={(e) => setFromDate(e)} 
                                                            label={<p>From <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                                        />
                                                    </DemoContainer>
                                                </LocalizationProvider>
                                            </div>

                                            {
                                                (data.trainee.latest_trainee_enrolled_courses && ["PENDING", "EXTENDING"].includes(data.tenant_status)) &&
                                                    <div className='col-xl-12 mb-1 text-muted'>
                                                        Last date of training: { formatDateToReadable(data.trainee.latest_trainee_enrolled_courses.training_schedule.training_schedule_to) } <br />
                                                        { (data.tenant_status === "EXTENDING" && showExtensionData) && <b>Extending date: {formatDateToReadable(data.extend_request.date_of_extension)}</b> }
                                                    </div>
                                            }

                                            <div className='col-xl-12 mb-3'>
                                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                    <DemoContainer sx={{ marginBottom: '2px' }} components={['DatePicker']}>
                                                        <DatePicker 
                                                            readOnly={!["PENDING", "EXTENDING"].includes(data.tenant_status)}
                                                            value={data.tenant_status === "EXTENDING" ? dayjs(toDate).add(1, 'day') : toDate} 
                                                            minDate={data.tenant_status === "EXTENDING" ? dayjs(toDate).add(1, 'day') : fromDate}
                                                            onChange={(e) => setToDate(e)} 
                                                            label={<p>To <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                                        />
                                                    </DemoContainer>
                                                </LocalizationProvider>
                                            </div>
                                            
                                            <div className='col-xl-12'>
                                                <Box component="section" sx={{ p: 2, border: '1px dashed #aaaaaa', background: '#fffaaa' }}>
                                                    <div className='text-muted d-flex align-items-center justify-content-between mb-2'>
                                                        { data.dormitory_room ? 'Assigned Room' : 'Recommended Room:' }

                                                        {
                                                            canUpdateRoom && <Tooltip title="Change Room">
                                                                <Link to="#" onClick={() => GetRecommendedRooms(true)}>
                                                                    <i className='fas fa-edit'></i>
                                                                </Link>
                                                            </Tooltip>
                                                        }
                                                    </div>

                                                    {
                                                        rooms && <>
                                                            <div className='row mb-1'>
                                                                <div className='col-xl-3 text-bold'>Name</div>
                                                                <div className='col-xl-9'>{rooms.room_name}</div>
                                                            </div>

                                                            <div className='row mb-1'>
                                                                <div className='col-xl-3 text-bold'>Type</div>
                                                                <div className='col-xl-9'>{rooms.room_type}</div>
                                                            </div>

                                                            <div className='row mb-1'>
                                                                <div className='col-xl-3 text-bold'>Details</div>
                                                                <div className='col-xl-9'>{rooms.room_description}</div>
                                                            </div>

                                                            <div className='row'>
                                                                <div className='col-xl-3 text-bold'>Daily Cost</div>
                                                                <div className='col-xl-9'>{rooms.room_cost}</div>
                                                            </div>
                                                        </>
                                                    }
                                                </Box>
                                            </div>

                                            <div className='col-xl-12 mt-1'>
                                                <FormControl fullWidth margin='dense' variant="outlined">
                                                    <InputLabel id="demo-simple-status">Status</InputLabel>
                                                    <Select
                                                        labelId="demo-simple-status"
                                                        id="demo-simple-select"
                                                        value={newStatus}
                                                        label="Status"
                                                        onChange={(e) => setNewStatus(e.target.value)}
                                                    >
                                                        <MenuItem disabled={ status === "PENDING" || status === "FOR PAYMENT" || status === "PAID" || status === "REJECTED" || status === "TERMINATED" || status === "APPROVED" || status === "EXTENDING"} value="PENDING">PENDING</MenuItem>
                                                        <MenuItem disabled={ status === "FOR PAYMENT" || status === "PAID" || status === "REJECTED" || status === "TERMINATED" || status === "APPROVED"} value="FOR PAYMENT">FOR PAYMENT</MenuItem>
                                                        <MenuItem disabled={ status === "PENDING" || status === "FOR PAYMENT" || status === "APPROVED" || status === "REJECTED" || status === "TERMINATED" || status === "EXTENDING"} value="APPROVED">APPROVE</MenuItem>
                                                        <MenuItem disabled={ status === "REJECTED" || status === "FOR PAYMENT" || status === "PAID" || status === "APPROVED" || status === "TERMINATED" || status === "EXTENDING"} value="REJECTED">REJECT</MenuItem>
                                                        <MenuItem disabled={true} value="PAID">PAID</MenuItem>
                                                        <MenuItem disabled={true} value="EXTENDING">EXTENDING</MenuItem>
                                                        <MenuItem disabled={ status === "TERMINATED" || status === "PAID" || status === "REJECTED" || status === "PENDING" || status === "FOR PAYMENT" || status === "EXTENDING"} value="TERMINATED">TERMINATE</MenuItem>
                                                    </Select>
                                                </FormControl>        
                                            </div>
                                        </div> 
                                    : <SkeletonLoader onViewMode="update" />
                            }
                        </div>

                        <div className='modal-footer py-1'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => closeModal()}>
                                <i className='fas fa-times text-danger mr-2'></i> Close
                            </button>   
                            
                            {
                                (!isFetching) && <button className='btn btn-primary elevation-1' onClick={() => SaveChanges()} disabled={!fromDate || !toDate || status === newStatus}>
                                    <i className='fas fa-save mr-2'></i> Save Changes
                                </button>
                            }
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default AModalUpdateRequest;
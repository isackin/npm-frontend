/* global $ */
import { useState } from 'react';
import axios from 'axios';
import useGetToken from '../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import { Box, FormControl, InputLabel, MenuItem, Select, Typography } from '@mui/material';
import useDateFormat from '../../../../../hooks/useDateFormat';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import { Link, useNavigate } from 'react-router-dom';
import useShowToaster from '../../../../../hooks/useShowToaster';
import ModalTemplate from '../../../components/ModalTemplate';

const ModalChooseTraining = ({ data, callbackFunction }) => {
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus } = useShowToaster();
    const [courses, setCourses] = useState('');
    const [chosenSchedule, setChosenSchedule] = useState('');
    const [schedule, setSchedule] = useState([]);
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { formatDateToReadable } = useDateFormat();
    
    const UploadRequest = async (e) =>{
        e.preventDefault();

        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            
            const token = getToken("csrf-token");
            const formData = new FormData();
            formData.append('training', courses);
            formData.append('schedule', chosenSchedule);

            const response = await axios.post(`${url}/enrollment/send_enrollment_request`, formData, {
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setProgress(percent);
                    }
                },
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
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
            setProgress(0);
            setChosenSchedule('');
            setCourses('');
            $(`#chooseTraining`).modal('hide');
        }
    }

    const TrainingScheduleHandler = (e) => {
        setCourses(e);
        const train = data.find(training => training.id === e);
        setSchedule(train.schedules);
    }

    const handleClose = () => {
        callbackFunction(false);
        $(`#chooseTraining`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader'/>

            <ModalTemplate 
                id={'chooseTraining'}
                size={'lg'}
                header={<b>Available Trainings</b>}
                body={
                    <>
                        {
                            data.length > 0 
                                ?   <>
                                        <form onSubmit={UploadRequest}>
                                            <div className='row'>
                                                <div className='col-xl-12'>
                                                    <FormControl fullWidth margin='dense' variant="outlined">
                                                        <InputLabel id="demo-simple-for">Choose Training <span className='text-danger'>*</span></InputLabel>
                                                        <Select
                                                            labelId="demo-simple-for"
                                                            id="demo-simple-select"
                                                            value={courses}
                                                            label="Choose Training"
                                                            required
                                                            onChange={(e) => TrainingScheduleHandler(e.target.value)}
                                                        >
                                                        {
                                                            data.map((training, index) => (
                                                                <MenuItem key={index} value={training.id} >
                                                                    <Box display="flex" flexDirection="column">
                                                                        <Typography className='text-sm mb-2' variant="body1">{training.course_module.acronym}</Typography>
                                                                        <Typography className='text-sm' variant="body2"><span className=''>{training.course_module.compendium}</span></Typography>
                                                                        <Typography className='text-sm' variant="body3">{training.module_type.name} - <span className='text-success text-bold'>₱{training.training_fee.amount}</span></Typography>
                                                                    </Box>
                                                                </MenuItem>
                                                            ))
                                                        }
                                                        </Select>
                                                    </FormControl>
                                                </div>
                                                    
                                                { courses && 
                                                    <div className='col-xl-12'>
                                                        <FormControl fullWidth margin='dense' variant="outlined">
                                                            <InputLabel id="demo-simple-schedule">Schedule <span className='text-danger'>*</span></InputLabel>
                                                            <Select
                                                                labelId="demo-simple-schedule"
                                                                id="demo-simple-schedule"
                                                                value={chosenSchedule}
                                                                label="Schedule"
                                                                required
                                                                onChange={(e)=> setChosenSchedule(e.target.value)}
                                                            >
                                                            {
                                                                schedule.map((schedule, index) => (
                                                                    <MenuItem key={index} value={schedule.id} >
                                                                        <Box display="flex" flexDirection="column">
                                                                            <Typography className='text-sm mb-1' variant="body1"><span>Schedule: </span>{formatDateToReadable(schedule.training_schedule_from)} - {formatDateToReadable(schedule.training_schedule_to)}</Typography>
                                                                            <Typography className='text-sm' variant="body2"><small className='text-success'>Slot: {schedule.training_schedule_slot}</small></Typography>
                                                                            <Typography className='text-sm' variant="body2"><small className='text-info'>Venue: {schedule.training_venue} <br/> Room: {schedule.training_room} <br/>Learning Type: {schedule.training_schedule_preference}</small></Typography>
                                                                        </Box>
                                                                    </MenuItem>
                                                                ))
                                                            }
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                }                     
                                            </div>

                                            <div className='text-right mt-3'>
                                                <button type='button' className='btn btn-default elevation-1 mr-2' onClick={() => handleClose()}>
                                                    <i className='fas fa-times text-danger mr-2'></i> Close
                                                </button>

                                                <button type="submit" disabled={!courses || !chosenSchedule} className="btn btn-primary elevation-1">
                                                    <i className='fas fa-save mr-2'></i> Submit Request
                                                </button>
                                            </div>
                                        </form>
                                    </>
                                : <h6 className="font-weight-bold ml-4" style={{ fontSize: '14px' }}>
                                    <i className="fas fa-info-circle mr-2 text-primary"></i>
                                    No available trainings for you at the moment. <Link to="#" onClick={() => handleClose()}>OK</Link>
                                </h6>
                        }
                    </>
                }
            />
        </>
    );
};

export default ModalChooseTraining;

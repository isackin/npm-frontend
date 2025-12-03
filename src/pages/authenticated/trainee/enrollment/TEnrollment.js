import { Link, useNavigate } from "react-router-dom";
import PageName from "../../components/PageName";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import useGetToken from "../../../../hooks/useGetToken";
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import TEnrollmentTable from "./components/TEnrollmentTable";
import ModalChooseTraining from "./components/ModalChooseTraining";
import ModalProcessTraining from "./components/ModalProcessTraining";
import ModalProcessPayment from "./components/ModalProcessPayment";
import useEchoBroadcast from "../../../../hooks/useEchoBroadCast";
import { Alert, Button, styled, TextField } from "@mui/material";
import DragDropFileInput from "../../components/DragDropFileInput";
import useDateFormat from './../../../../hooks/useDateFormat';
import useShowToaster from './../../../../hooks/useShowToaster';
import useShowSubmitLoader from './../../../../hooks/useShowSubmitLoader';
import Autocomplete from '@mui/material/Autocomplete';
import SkeletonLoader from './../../components/SkeletonLoader/SkeletonLoader';
import NoDataFound from './../../components/NoDataFound';
import ModalPreview from "./components/ModalPreview";

const TEnrollment = () => { 
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId, toastStatus } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const [isFetching, setIsFetching] = useState(true);
    const { formatDateToReadable } = useDateFormat();

    const [availableTrainings, setAvailableTrainings] = useState([]);
    const [pendingOrReserved, setPendingOrReserved] = useState([]);
    const [forPayment, setForPayment] = useState([]);
    const [selectedRowsForReservation, setSelectedRowsForReservation] = useState([]);
    const [selectedRowsForPayment, setSelectedRowsForPayment] = useState([]);
    const [processId, setProcessId] = useState('');
    const [processStatus, setProcessStatus] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const [selectedTrainingId, setSelectedTrainingId] = useState(null);
    const [selectedScheduleId, setSelectedScheduleId] = useState(null);
    const [requirements, setRequirements] = useState([]);
    const [trainee_file_count, setTrainee_file_count] = useState([]);
    const [reqFile, setReqFile] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dataReference, setDataReference] = useState([]);


    const AvailableTrainings = async (isInitialLoad) => {
        try{
            setIsFetching(isInitialLoad);
            setLoading(true);
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/enrollment/get_available_trainings` ,{
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }); 

            setAvailableTrainings(response.data.data);
            // console.log(response.data.data);
        } catch(error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
            // SelectedTrainings();
        }
    } 

    const selectedTraining = availableTrainings.find((training) => training.id === selectedTrainingId) || null;
    const selectedSchedule = selectedTraining?.schedules.find((schedule) => schedule.id === selectedScheduleId) || null;
    const { echoInstance } = useEchoBroadcast();

    const calculateTotalFee = (training) => {
        if (!training?.fees) return "₱ 0.00";
        
        const fees = training.fees;
        let total = 0;
        
        if (fees.training_id_fee?.amount) total += parseFloat(fees.training_id_fee.amount);
        if (fees.training_miscellaneous_fee?.amount) total += parseFloat(fees.training_miscellaneous_fee.amount);
        if (fees.training_assessment_fee?.amount) total += parseFloat(fees.training_assessment_fee.amount);
        if (fees.training_ctc_fee?.amount) total += parseFloat(fees.training_ctc_fee.amount);
        if (fees.training_fee?.amount) total += parseFloat(fees.training_fee.amount);
        
        return `₱ ${total.toFixed(2)}`;
    };

    const getFeeBreakdown = (training) => {
        if (!training?.fees) return [];
        
        const fees = training.fees;
        const breakdown = [];
        
            breakdown.push({ 
                name: "ID Fee", 
                amount: `₱ ${Number(fees.training_id_fee.amount).toFixed(2)}` 
            });
            breakdown.push({ 
                name: "Miscellaneous Fee", 
                amount: `₱ ${Number(fees.training_miscellaneous_fee.amount).toFixed(2)}` 
            });
            breakdown.push({ 
                name: "Assessment Fee", 
                amount: `₱ ${Number(fees.training_assessment_fee.amount).toFixed(2)}` 
            });
            breakdown.push({ 
                name: "CTC Fee", 
                amount: `₱ ${Number(fees.training_ctc_fee.amount).toFixed(2)}` 
            });
        
            breakdown.push({ 
                name: "Training Fee", 
                amount: `₱ ${Number(fees.training_fee.amount).toFixed(2)}` 
            });
        
        
        return breakdown;
    };

    const GetRequirements = async (trainingId) => {
        if (!trainingId) return;
        
        try {
            setIsFetching(true);
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/enrollment/get_requirements/${trainingId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }); 
            // console.log("Requirements response:", response.data);
            setRequirements(response.data.data || []);
            setTrainee_file_count(response.data.data.filter(f => f.trainee_file === null).length);
        } catch(error) {
            return console.error("Error fetching requirements:", error);
            if(error.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
            setRequirements([]);
        } finally {
            setIsFetching(false);
        }
    }

    useEffect(() => {
        AvailableTrainings(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(!isModalOpen) {
            const channelName = "initialize-trainee-application-updates"; 
            echoInstance.private(channelName).listen('BETraineeApplication', (_) => AvailableTrainings(false));
            return () => echoInstance.leave(channelName);
        }
    }, [isModalOpen]);

    useEffect(() => {
        if (!selectedTrainingId && availableTrainings.length > 0) {
            const defaultTraining = availableTrainings[0];
            setSelectedTrainingId(defaultTraining.id);
            setSelectedScheduleId(defaultTraining.schedules[0]?.id || null);
            // Fetch requirements for default training
            GetRequirements(defaultTraining.id);
        }
    }, [availableTrainings, selectedTrainingId]);

    const handleTrainingSelect = (trainingId) => {
        setSelectedTrainingId(trainingId);
        const currentTraining = availableTrainings.find((training) => training.id === trainingId);
        setDataReference(availableTrainings.find((training) => training.id === trainingId));
        setSelectedScheduleId(currentTraining?.schedules[0]?.id || null);
        // Fetch requirements when training is selected
        GetRequirements(trainingId);
    };

    const handleScheduleSelect = (scheduleId) => setSelectedScheduleId(scheduleId);

    const scrollToSelectedTraining = (trainingId) => {
        const element = document.getElementById(`training-${trainingId}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    const Process = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`requirements_toast`);

            const token = getToken("csrf-token");
            const formData = new FormData();
            formData.append('training_id', selectedTrainingId);
            formData.append('schedule', selectedScheduleId)
            reqFile.forEach((req, index) => {
                formData.append(`file_upload[${index}][req_id]`, req.requirement_id);
                formData.append(`file_upload[${index}][is_basic]`, req.requirement_isBasic);
                formData.append(`file_upload[${index}][file]`, req.file);
            });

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
        } catch(error){
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally{
            setIsModalOpen(false);
            setShowLoader(false);
            setProgress(0);
        }
    }

    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Enrollment',
                    'last' : true,
                    'address' : '/welcome/trainee/enrollment'
                }
            ]} />
            <Toast callbackFunction={ toastStatus === 'success' ? () => AvailableTrainings(false) : () =>{}} />
            <SubmitLoadingAnim cls='loader'/>
           {loading 
            ? <SkeletonLoader onViewMode="update" />
            : availableTrainings.length > 0 ?
            <section className="content">
                <div className="container-fluid">
                    <AlertBox 
                        type="info" 
                        bgColor="#e3f1ffff"
                        icon="info-circle" 
                        title="Enrollment Process" 
                        message="To proceed with enrollment, please ensure that you have selected your preferred training, chosen an available schedule, and uploaded all required documents. Incomplete requirements may delay your enrollment approval." 
                    />
                    
                    <div className="row align-items-start fade-up d-flex justify-content-center">
                        <div className="col-lg-7 col-xl-7 mt-2">
                            <div className="card border shadow-sm rounded-2 h-100">
                                <div className="card-body p-0 d-flex flex-column" >
                                    <div className="px-3 py-3 border-bottom d-flex align-items-center justify-content-between">
                                        <div>
                                            <h6 className="card-title mb-0">Available Trainings</h6>
                                        </div>
                                        <span className="badge badge-primary px-3 py-2">
                                            {availableTrainings.length} options
                                        </span>
                                    </div>
                                    <Autocomplete
                                        className="p-4"
                                        disablePortal
                                        options={availableTrainings}
                                        getOptionLabel={(option) => option.course_module.name}
                                        value={availableTrainings.find(training => training.id === selectedTrainingId) || null}
                                        onChange={(event, newValue) => {
                                            if (newValue) {
                                                handleTrainingSelect(newValue.id);
                                                setTimeout(() => scrollToSelectedTraining(newValue.id), 100);
                                            } else {
                                                setSelectedTrainingId(null);
                                                setSelectedScheduleId(null);
                                                setRequirements([]);
                                            }
                                        }}
                                        renderInput={(params) => (
                                            <TextField 
                                                {...params} 
                                                size="small"
                                                label="Search Training..." 
                                                placeholder="Type to search available trainings"
                                            />
                                        )}
                                        isOptionEqualToValue={(option, value) => option.id === value.id}
                                        sx={{ width: '100%' }}
                                    />
                                    <div className="list-group list-group-flush flex-grow-1 training-master-list" style={{maxHeight:'610px', overflowY:'auto'}}>
                                        
                                        {availableTrainings.map((training) => {
                                            const isActive = selectedTrainingId === training.id;
                                            const totalFee = calculateTotalFee(training);
                                            
                                            return (
                                                <button
                                                    type="button"
                                                    key={training.id}
                                                    id={`training-${training.id}`}
                                                    className={`list-group-item list-group-item-action text-left ${
                                                        isActive ? `active text-white bg-info border-0`  : ''
                                                    }`}
                                                    onClick={() => 
                                                    {   if(training.id !== selectedTrainingId){ 
                                                            setReqFile([]);
                                                            handleTrainingSelect(training.id)
                                                        }
                                                    }}
                                                >
                                                    <div className="d-flex justify-content-between align-items-center">
                                                        <div>
                                                            <div className="text-bold">{training.course_module.name}</div>
                                                            <small className={isActive ? 'text-white-70' : 'text-muted'}>
                                                                {training.daily_hours} hour(s) daily · {training.schedules.length} available Schedule
                                                            </small>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className={`badge ${isActive ? 'badge-light text-primary' : 'badge-light text-primary'}`}>
                                                                {training.module_type.name}
                                                            </span>
                                                            <div className={`small mt-1 ${isActive ? 'text-white-75' : 'text-muted'}`}>
                                                                {totalFee}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className={`mt-2 small ${isActive ? 'text-white-75' : ''}`}>
                                                        {training.course_module.compendium}
                                                    </div>
                                                    <div className={`d-flex justify-content-between mt-2 small ${isActive ? 'text-white-75' : 'text-muted'}`}>
                                                        <span>
                                                            {training.schedules[0]?.training_schedule_slot || 0} seats
                                                        </span>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-5 col-xl-5 mt-2">
                            <div className="card border shadow-sm rounded-2 h-100">
                                <div className="card-body">
                                    {!selectedTraining ? (
                                        <Alert severity="warning">Please select a training to view available schedules.</Alert>
                                    ) : (
                                        <>
                                            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
                                                <div>
                                                    <h6 className="card-title mb-1">{selectedTraining.course_module.name}</h6>
                                                </div>
                                                <div className="text-md-right mt-2 mt-md-0">
                                                    <span className="badge badge-primary mr-2">{selectedTraining.module_type.name}</span>
                                                    <span className="badge badge-light text-primary">
                                                        {calculateTotalFee(selectedTraining)}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mb-2 d-flex align-items-center justify-content-between">
                                                <h6 className="card-title mb-0">Select a Schedule</h6>
                                                <small className="text-muted">
                                                    {selectedTraining.schedules.length} available
                                                </small>
                                            </div>

                                            <div className="list-group schedule-list" style={{maxHeight:'400px', overflowY:'auto'}}>
                                                {selectedTraining.schedules.map((schedule) => {
                                                    const isScheduleActive = selectedScheduleId === schedule.id;
                                                    return (
                                                        <button
                                                            key={schedule.id}
                                                            type="button"
                                                            className={`list-group-item list-group-item-action ${
                                                                isScheduleActive ? 'active text-white bg-info border-0' : ''
                                                            }`}
                                                            onClick={() => handleScheduleSelect(schedule.id)}
                                                        >
                                                            <div className="d-flex justify-content-between align-items-center">
                                                                <div>
                                                                    <div className="text-bold">
                                                                        {formatDateToReadable(schedule.training_schedule_from)} - {formatDateToReadable(schedule.training_schedule_to)}
                                                                    </div>
                                                                    <small className={isScheduleActive ? 'text-white-60' : 'text-muted'}>
                                                                        {schedule.training_schedule_preference}
                                                                    </small>
                                                                    <div className="d-flex">
                                                                        <div className="mr-3">
                                                                            <b className="">Venue: </b>{schedule.training_venue}
                                                                        </div>
                                                                        <div>
                                                                            <b className="">Room: </b> {schedule.training_room}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="text-right">
                                                                    <span className={`badge ${isScheduleActive ? 'badge-light text-primary' : 'badge-light text-primary'}`}>
                                                                        {schedule.training_schedule_slot} slots
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            {selectedSchedule && (
                                                <>
                                                    <div className="mt-3">
                                                        <div className="text-bold mb-2">Training Fees Breakdown</div>
                                                        <div className="fee-breakdown">
                                                            {getFeeBreakdown(selectedTraining).map((fee, index) => {
                                                                return <div key={index} className="d-flex justify-content-between align-items-center py-1">
                                                                    <span className="text-muted">{fee.name}:</span>
                                                                    <span className="font-weight-bold">{fee.amount}</span>
                                                                </div>
                                                            })}
                                                            <hr className="my-2" />
                                                            <div className="d-flex justify-content-between align-items-center py-1">
                                                                <span className="text-bold">Total:</span>
                                                                <span className="font-weight-bold text-primary">{calculateTotalFee(selectedTraining)}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {!selectedTraining ? (
                        <div className="row fade-up">
                            <div className="col-xl-12 mt-3">
                                <div className="alert alert-light border">
                                    <div className="d-flex align-items-center">
                                        <span className="material-icons-outlined mr-3 text-primary">info</span>
                                        <div>
                                            <div className="text-bold">Requirements</div>
                                            <div className="small text-muted">Choose a training first to display its specific documentary requirements.</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="row fade-up d-flex justify-content-start">
                            <div className="col-xl-12 mt-2">
                                <div className="card border shadow-sm rounded-2">
                                    <div className="card-body">
                                        <div className="requirements-section">
                                            <div className="text-bold requirements-header" style={{ fontSize: '16px' }}>
                                                Requirements for {selectedTraining.course_module.name}
                                            </div>
                                            <div className="requirements-description">
                                                <small style={{fontSize:'14px'}}>
                                                    Upload all required files before submitting your enrollment. {requirements.length} item(s) listed below.
                                                </small>
                                            </div>
                                        </div>
                                        {isFetching ? (
                                            <SkeletonLoader onViewMode="update"/>
                                        ) : (
                                            <div className="requirements-upload-section mt-3">
                                                <div className="upload-container">
                                                    <div className="row">
                                                        {requirements.length > 0 ? (
                                                            
                                                            requirements.map((requirement, index) => {
                                                                
                                                                return <div className="col-sm-6 col-lg-4 col-xl-3 mb-3" key={index}>
                                                                    <div className="file-input-wrapper h-100 d-flex flex-column">
                                                                        <div className="mb-2">
                                                                            <div className="text-bold">{requirement.requirement_name} - {requirement.requirement_isBasic === "YES" ? 'BASIC' : 'SPECIFIC'}</div>
                                                                            <small className="text-muted d-block">
                                                                                {requirement.requirement_description || 'No additional notes'}
                                                                            </small>
                                                                        </div>
                                                                        <DragDropFileInput
                                                                            id={requirement.requirement_id}
                                                                            value={reqFile}
                                                                            onChange={(e) => {
                                                                                console.log(e);
                                                                                
                                                                                setReqFile(f => [...f, {
                                                                                    file: e,
                                                                                    file_preview: e.type.startsWith('image/') ? URL.createObjectURL(e) : null,
                                                                                    requirement_id: requirement.requirement_id,
                                                                                    requirement_isBasic: requirement.requirement_isBasic
                                                                                }])}
                                                                            }
                                                                            fileName={requirement.trainee_file}
                                                                            disabled={
                                                                                requirement.requirement_isBasic === "YES" && requirement.trainee_file !== null}
                                                                            filePreviewUrl={
                                                                                requirement.requirement_isBasic === "NO" 
                                                                                ? `${urlWithoutToken}/training_requirement_files/${requirement.trainee_file}`
                                                                                : `${urlWithoutToken}/trainee-files/${requirement.trainee_file}`
                                                                            }

                                                                        />
                                                                    </div>
                                                                </div>
                                                            })
                                                        ) : (
                                                            <div className="col-12">
                                                                <Alert severity="info">No specific requirements found for this training.</Alert>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        
                                        <div className="action-section mt-4">
                                            <div className="d-flex justify-content-end">
                                                <div className="button-container">
                                                    <Button
                                                    data-toggle='modal' data-target={`#preview${selectedTrainingId}`}
                                                    onClick={()=>{
                                                        setIsModalOpen(true);
                                                    }}
                                                    variant="contained" 
                                                    disabled={reqFile.length < trainee_file_count}>
                                                        Proceed to Enrollment
                                                    </Button>

                                                    {
                                                        reqFile.length > 0 &&
                                                        <ModalPreview
                                                            id={selectedTrainingId}
                                                            data={dataReference}
                                                            fee={getFeeBreakdown(selectedTraining)}
                                                            totalfee={calculateTotalFee(selectedTraining)}
                                                            schedule={selectedTraining.schedules[0]}
                                                            requirement={requirements}
                                                            file={reqFile}
                                                            callbackFunction={()=>{Process()}}
                                                        />
                                                    }
                                                    
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </section>
            : <NoDataFound message="No Trainings available at the moment." />
            }
        </>
    )
}

export const AlertBox = ({ type = 'info', icon, title, message, color = '#0078d4', bgColor }) => (
    <div className={`alert alert-${type} border-0 shadow-sm mb-3`} style={{ backgroundColor: bgColor, borderLeft: `3px solid ${color}`, padding: '0.75rem 1rem' }}>
        <div className="row align-items-center">
            <div className="col-auto">
                <span className={`fas fa-${icon}`} style={{ fontSize: '18px', color }}></span>
            </div>
            <div className="col" style={{ fontSize: '14px', lineHeight: '1.5', color: 'black' }}>
                <strong className="d-block mb-1" style={{ fontSize: '13px' }}>{title}</strong>
                {message}
            </div>
        </div>
    </div>
);

export default TEnrollment;
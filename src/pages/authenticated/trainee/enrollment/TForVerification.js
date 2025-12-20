import { Button, Chip, TextField } from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import Badge from '@mui/material/Badge';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import useGetToken from '../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../hooks/useSystemURLCon';
import NoDataFound from '../../components/NoDataFound';
import SkeletonLoader from '../../components/SkeletonLoader/SkeletonLoader';
import ConfirmationModal from '../component/ConfirmationModal';
import useEchoBroadcast from './../../../../hooks/useEchoBroadCast';
import useShowSubmitLoader from './../../../../hooks/useShowSubmitLoader';
import useShowToaster from './../../../../hooks/useShowToaster';
import PageName from './../../components/PageName';
import ModalViewForVerification from './components/ModalViewForVerification';

const TForVerification = () => {
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId, toastStatus } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedApplication, setSelectedApplication] = useState(null);
    const [selectedApplicationId, setSelectedApplicationId] = useState(null);
    const { url, urlWithoutToken } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const [applications, setApplications] = useState([]);
    const { echoInstance } = useEchoBroadcast();
    const [loading, setLoading] = useState(true);
    const [modalIndex, setModalIndex] = useState(0);

    // useEffect(() => {
    //     if (!isModalOpen) {
    //         const channelName = "initialize-trainee-application-updates";
    //         echoInstance.private(channelName).listen('BETraineeApplication', (_) => GetForVerification(false));
    //         return () => echoInstance.leave(channelName);
    //     }
    // }, [isModalOpen]);

    useEffect(() => {
        GetForVerification(true);
        return () => { };
    }, []);

    const GetForVerification = async (isInitialLoad) => {
        try {
            setLoading(isInitialLoad);
            const token = getToken('csrf-token');
            const status = ['PROCESSING_PAYMENT', 'RESERVED'];
            const response = await axios.get(`${url}/enrollment/trainee_selected_training/${status}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setApplications(response.data.data);
            console.log(response.data.data);
        } catch (error) {
            return console.log(error);

            if (error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
            // SelectedTrainings();
        }
    }

    const visibleApplications = selectedApplicationId
        ? applications?.filter(app => app.training.id === selectedApplicationId)
        : applications;

    const handleCancelEnrollment = async (applicationId) => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`requirements_toast`);

            const token = getToken("csrf-token");
            const formData = new FormData();
            formData.append('enrolled_course', applicationId);

            const response = await axios.post(`${url}/enrollment/remove_training_request/${applicationId}`, formData, {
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
        } catch (error) {
            return alert(error);
            if (error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            setIsModalOpen(false);
            setShowLoader(false);
            setProgress(0);
        }
    };

    const scrollToSelectedApplication = (applicationId) => {
        const element = document.getElementById(`app-${applicationId}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };
    // const calculateTotalFee = (application) => {
    //     // Handle new single fee structure
    //     if (application?.fee?.amount) {
    //         const total = parseFloat(application.fee.amount);
    //         return `₱ ${total.toFixed(2)}`;
    //     }

    //     // Handle old multiple fees structure
    //     const training = application?.fees;
    //     console.log(training);

    //     if (!training) return "₱ 0.00";

    //     let total = 0;

    //     if (training.training_id_fee?.amount) total += parseFloat(Number(training.training_id_fee.amount));
    //     if (training.training_miscellaneous_fee?.amount) total += parseFloat(Number(training.training_miscellaneous_fee.amount));
    //     if (training.training_assessment_fee?.amount) total += parseFloat(Number(training.training_assessment_fee.amount));
    //     if (training.training_ctc_fee?.amount) total += parseFloat(Number(training.training_ctc_fee.amount));
    //     if (training.training_fee?.amount) total += parseFloat(Number(training.training_fee.amount));

    //     return `₱ ${total.toFixed(2)}`;
    // };

    return (
        <>
            <PageName pageName={[
                {
                    'name': 'Trainee',
                    'last': false
                },
                {
                    'name': 'Enrolled',
                    'last': true,
                    'address': '/welcome/admin/trainee/Library'
                }
            ]} />
            {modalIndex === 1 &&
                <ModalViewForVerification
                    id={selectedApplication?.id}
                    data={selectedApplication}
                    callbackFunction={() => {
                        setIsModalOpen(false);
                    }}
                />
            }
            <Toast callbackFunction={toastStatus === 'success' ? () => GetForVerification(false) : () => { }} />
            <SubmitLoadingAnim cls='loader' />
            {loading
                ? <SkeletonLoader onViewMode="update" />
                : applications.length > 0 ?
                    <section className="content">
                        <div className="container-fluid">
                            <AlertBox
                                type="info"
                                bgColor="#e3f1ffff"
                                icon="info-circle"
                                title="For Verification"
                                message="To proceed with enrollment, please ensure that you have selected your preferred training, chosen an available schedule, and uploaded all required documents. Incomplete requirements may delay your enrollment approval."
                            />
                            <div className="row">
                                <div className="col-12">
                                    <Autocomplete
                                        className="mb-3"
                                        disablePortal
                                        options={applications}
                                        getOptionLabel={(option) => option.training.module.name}
                                        value={applications.find(app => app.training.id === selectedApplicationId) || null}
                                        onChange={(event, newValue) => {
                                            if (newValue) {
                                                setSelectedApplicationId(newValue.training.id);
                                                setSelectedApplication(newValue);
                                                setTimeout(() => scrollToSelectedApplication(newValue.training.id), 100);
                                            } else {
                                                setSelectedApplicationId(null);
                                                setSelectedApplication(null);
                                            }
                                        }}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                size="small"
                                                label="Search training..."
                                                placeholder="Type to search applications for verification"
                                            />
                                        )}
                                        isOptionEqualToValue={(option, value) => option.id === value.id}
                                        sx={{ width: '100%' }}
                                    />
                                </div>
                            </div>

                            <div className="row">
                                {visibleApplications.map((app, index) => {
                                    console.log("ytutyu", app);

                                    return <div className="col-xl-6 mb-3" key={app.id} id={`app-${app.training_id}`}>
                                        <div className='card'>
                                            <div className='card-header' style={{ backgroundColor: '#deeaee' }}>
                                                <div className="col-xl-12 d-flex justify-content-between">
                                                    <span style={{ fontSize: '20px' }} className='mb-0 mt-0'>
                                                        {app.training.module.acronym}
                                                    </span>
                                                    <Chip
                                                        label={app.enrolled_course_status}
                                                        // color='#eea29a'
                                                        variant="contained"
                                                        className="ml-2 text-white text-bold"
                                                        size="small"
                                                        sx={{ bgcolor: '#034f84' }}
                                                    />

                                                </div>
                                            </div>
                                            <div className='card-body'>
                                                <div className="d-flex align-items-center mb-3">
                                                    <span className="material-icons-outlined">label_important</span>
                                                    <h3 className='card-title'>
                                                        {app.training.module.name}({app.training.module.acronym})
                                                    </h3>
                                                </div>
                                                <p className='card-text text-truncate'>
                                                    {app.training.module.compendium}
                                                </p>
                                                <div className="row">
                                                    <div className="col-xl-12">
                                                        <div className='mb-1 d-flex align-items-center'>
                                                            <span className="material-icons-outlined text-md mr-2 text-primary">auto_awesome</span>
                                                            <strong className='mr-1'>Module Type: </strong> {app.training.module.module_type.name}
                                                        </div>
                                                        <p className='mb-1 d-flex align-items-center'>
                                                            <span className="material-icons-outlined text-md mr-2 text-primary">savings</span>
                                                            <strong className='mr-1'>Total training fee:</strong>
                                                            {app.training.module.fee === null ? "Processing" : app.training.module.fee.amount}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="row mt-2">
                                                    <div className="col-xl-8 p-0 mb-2">
                                                        <Chip
                                                            className='mr-2'
                                                            label={`${app.training?.schedule_from || app.training?.schedule_from || 'N/A'} - ${app.training?.schedule_to || app.training?.schedule_to || 'N/A'}`}
                                                            size="small"
                                                            variant="outlined"
                                                        />
                                                        <Chip
                                                            className='mr-2'
                                                            label={`${app.training?.daily_hours || app.training?.daily_hours || 0} hrs/day`}
                                                            size="small"
                                                            variant="outlined"
                                                        />
                                                        {(app.training?.schedule_preference || app.training?.batch_number) && (
                                                            <Chip
                                                                className='mr-2'
                                                                label={`${app.training?.schedule_preference || ''} ${app.training?.batch_number ? `- Batch #${app.training?.batch_number}` : ''}`}
                                                                size="small"
                                                                variant="outlined"
                                                            />
                                                        )}
                                                        {app.requirements?.some(data => data.requirement_remarks?.trim()) &&
                                                            <Badge badgeContent="!" color="error" key={app.requirement_id}>
                                                                <Chip
                                                                    className='mr-2'
                                                                    label='requirements'
                                                                    size="small"
                                                                    color='warning'
                                                                    variant="contained"
                                                                />
                                                            </Badge>
                                                        }
                                                    </div>
                                                    <div className="col-xl-12">
                                                        <div className="d-flex justify-content-end">

                                                            <Button
                                                                size='small'
                                                                variant='contained'
                                                                data-toggle='modal'
                                                                data-target='#ViewForVerification'
                                                                onClick={() => {
                                                                    setSelectedApplication(app);
                                                                    setIsModalOpen(true);
                                                                    setModalIndex(1);
                                                                }}
                                                                sx={{ bgcolor: '#034f84' }}

                                                            >
                                                                View
                                                            </Button>
                                                            <Button
                                                                size='small'
                                                                variant='contained'
                                                                color='error'
                                                                className='ml-2'
                                                                data-toggle='modal'
                                                                data-target={`#ConfirmationModal_${app.training_id}`}
                                                            >
                                                                Cancel
                                                            </Button>
                                                            <ConfirmationModal
                                                                type={'delete'}
                                                                id={app.training_id}
                                                                title="Confirm Deletion"
                                                                message={`Are you sure you want to delete ${app.training?.module.name}? This action cannot be undone.`}
                                                                callbackFunction={() =>
                                                                    handleCancelEnrollment(app.id)
                                                                }
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                })}
                            </div>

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
export default TForVerification;
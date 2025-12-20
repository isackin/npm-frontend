/* global $ */
import { Button, Chip } from '@mui/material';
import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from "react-router-dom";
import useDateFormat from '../../../../../hooks/useDateFormat';
import useGetToken from '../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import DragDropFileInput from '../../../components/DragDropFileInput';
import useShowSubmitLoader from './../../../../../hooks/useShowSubmitLoader';
import useShowToaster from './../../../../../hooks/useShowToaster';
import ModalTemplate from './../../../components/ModalTemplate';

const ModalViewForVerification = ({ data, callbackFunction }) => {
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId, toastStatus } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [expanded, setExpanded] = useState({});
    const [expandedStates, setExpandedStates] = useState({});
    const [maxLength, setMaxLength] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable } = useDateFormat();
    const [reqFile, setReqFile] = useState([]);
    const [total, setTotal] = useState(0);


    const handleClose = () => {
        callbackFunction();
        $(`#ViewForVerification`).modal('hide');
    };

    const handleRequirementFileChange = (file, requirement, isBasic) => {
        setReqFile((prev) => {
            const filtered = prev.filter((f) => f.trainee_file_id !== requirement);
            return [
                ...filtered,
                {
                    trainee_file_id: requirement,
                    requirement_isBasic: isBasic,
                    file
                }
            ];
        });
    };


    const training = data?.training;
    const module = data?.training.module;
    const requirements = data?.requirement;
    const fee = data?.training.module.fee;

    const toggleExpanded = (req_id) => {
        setExpandedStates(prev => ({
            ...prev,
            [req_id]: !prev[req_id]
        }));
    }
    const Process = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`toast`);

            const token = getToken("csrf-token");
            const formData = new FormData();

            reqFile.forEach((req, index) => {
                formData.append(`file_upload[${index}][trainee_file_id]`, req.trainee_file_id);
                formData.append(`file_upload[${index}][is_basic]`, req.requirement_isBasic);
                formData.append(`file_upload[${index}][file]`, req.file);
            });

            const response = await axios.post(`${url}/enrollment/update_enrollment_request`, formData, {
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
            $(`#ViewForVerification`).modal('hide');
            setReqFile([]);
            setIsModalOpen(false);
            setShowLoader(false);
            setProgress(0);
        }
    }

    return (
        <>
            <Toast callbackFunction={() => { }} />
            <SubmitLoadingAnim cls='loader' />
            <ModalTemplate
                id={'ViewForVerification'}
                size={'xl'}
                headerClassName={'bg-info'}
                header={
                    <strong className=''>
                        {training?.name || 'View For Verification Training'}
                    </strong>
                }
                bodyClassName={'text-dark'}
                body={
                    <>
                        <div className="row">
                            <div className="col-xl-12">
                                <div className='p-3 border-bottom' style={{ fontSize: '14px' }}>
                                    <div className="row">
                                        <div className="col-xl-6">
                                            <div className="mb-1 d-flex align-items-center" style={{ fontSize: '16px' }}>
                                                <span className='material-icons-outlined mr-2'>label_important</span><strong>{module?.name}</strong>
                                            </div>
                                            <div className="mb-2">
                                                <span>{module?.compendium}</span>
                                            </div>
                                            {data && (
                                                <div className="mb-5 mt-4 ">
                                                    <span className='d-block d-flex align-items-center mb-2'>
                                                        <span className='material-icons-outlined text-md mr-2'>outlined_flag</span>
                                                        <strong>Module Type:</strong> {module?.module_type.name}
                                                    </span>
                                                    <span className='d-block d-flex align-items-center'>
                                                        <span className='material-icons-outlined text-md mr-2'>add_card</span>
                                                        <strong>Total training fee:</strong> ₱ {data?.fee_amount}
                                                    </span>
                                                </div>
                                            )}
                                            <div className='d-flex align-items-center mb-3'>
                                                <span className='material-icons-outlined text-sm'>event_available</span>
                                                <h6 className='text-bold p-0 m-0'>Schedule & Events</h6>
                                            </div>
                                            <div className="mt-2">
                                                <div className="mb-2">
                                                    <Chip
                                                        className='mr-2'
                                                        label={
                                                            <div className='d-flex align-items-center'>
                                                                <span className="material-icons-outlined text-sm mr-2">schedule</span>
                                                                {formatDateToReadable(training?.schedule_from)} - {formatDateToReadable(training?.schedule_to)}
                                                            </div>
                                                        }
                                                        size="small"
                                                        variant="outlined"
                                                    />
                                                    <Chip
                                                        className='mr-2'
                                                        label={`${training.daily_hours} hrs/day`}
                                                        size="small"
                                                        variant="outlined"
                                                    />
                                                    {data?.enrolled_course_status && (
                                                        <Chip
                                                            className='mr-2'
                                                            label={data.enrolled_course_status}
                                                            size="small"
                                                            color='primary'
                                                            variant="filled"
                                                        />
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="d-flex flex-wrap">
                                                        <div className="mr-3 mb-1">
                                                            <b>Batch:</b> {training.batch_number}
                                                        </div>
                                                        <div className="mr-3 mb-1">
                                                            <b>Preference:</b> {training.schedule_preference}
                                                        </div>
                                                    </div>
                                                    <div className="d-flex flex-wrap">
                                                        <div className="mr-3 mb-1">
                                                            <b>Venue:</b> {training.venue}
                                                        </div>
                                                        <div className="mb-1">
                                                            <b>Room:</b> {training.room}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="col-xl-6 col-lg-6 col-md-6 col-12">
                                            <div>
                                                <div className="text-bold mb-3">Fees breakdown</div>
                                                <div
                                                    className="d-flex justify-content-between"
                                                >
{/* 
                                                    <div>
                                                        <span className="text-muted">Training Fee</span>
                                                    </div>
                                                    <span className="font-weight-bold">
                                                        ₱ {fee === null ? "Processing" : (data?.fee_amount || 0).toFixed(2)}
                                                    </span>


                                                    {(fee.length > 1 && fee !== null) && fee.map((fees, _) => {
                                                        setTotal(prevTotal => prevTotal + (fees?.amount || 0));
                                                        console.log("fees", fees);

                                                        return <>
                                                            <div>
                                                                <span className="text-muted">{fees.name}</span>
                                                            </div>
                                                            <span className="font-weight-bold">
                                                                ₱ {fee === null ? "Processing" : (data?.fee_amount || 0).toFixed(2)}
                                                            </span>
                                                        </>
                                                    })} */}
                                                </div>
                                                <hr className="my-2" />
                                                <div className="d-flex justify-content-between">
                                                    <span className="text-bold">Total</span>
                                                    <span className="font-weight-bold text-primary">
                                                        ₱ {total.toFixed(2)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="col-xl-12">
                                <div className="p-3">
                                    <h6 className='text-bold mb-2'>Requirements</h6>
                                    {requirements && requirements.length > 0 ? (
                                        <div className="row">
                                            {requirements.map((req) => {
                                                const uploaded = reqFile.find(
                                                    (f) => f.trainee_file_id === req.trainee_file_id
                                                );
                                                const fileName = uploaded?.trainee_requirement || req.trainee_requirement || '';

                                                const isExpanded = expandedStates[req.trainee_file_id] || false;
                                                return (
                                                    <div className="col-xl-6 mb-2 mt-2" key={req.trainee_file_id}>
                                                        <div className="file-input-wrapper h-100 d-flex flex-column">
                                                            <div className="mb-1">
                                                                <div className='d-flex align-item-center justify-content-between'>
                                                                    <div className="text-bold border-bottom">
                                                                        {req.requirement_name}
                                                                    </div>
                                                                    <div className="">
                                                                        <Chip
                                                                            className='mr-2'
                                                                            label={req.requirement_is_basic === "YES" ? "BASIC" : "SPECIFIC"}
                                                                            size="small"
                                                                            color='primary'
                                                                            variant="filled"
                                                                        />
                                                                    </div>
                                                                </div>
                                                                <div className='d-flex align-items-center'>
                                                                    <small className="text-muted d-block" style={{ fontSize: '12px' }}>
                                                                        {isExpanded
                                                                            ? req.requirement_description
                                                                            : req.requirement_description.slice(0, maxLength) + (req.requirement_description.length > maxLength ? '' : '')
                                                                        }
                                                                        {req.requirement_description.length > maxLength && (
                                                                            <button
                                                                                className='text-primary text-bold'
                                                                                onClick={() => toggleExpanded(req.trainee_file_id)}
                                                                                style={{ border: 'none', background: 'none', cursor: 'pointer' }}
                                                                            >
                                                                                {isExpanded ? 'Read Less' : 'show description'}
                                                                            </button>
                                                                        )}
                                                                    </small>


                                                                </div>
                                                                {req.requirement_remarks && (
                                                                    <strong className="d-block text-danger">
                                                                        Remarks: {req.requirement_remarks}
                                                                    </strong>
                                                                )}
                                                            </div>
                                                            <DragDropFileInput
                                                                id={req.requirement_id}
                                                                fileName={req.trainee_requirement}
                                                                withRemarks={!!req.requirement_remarks}
                                                                disabled={req.requirement_is_locked === 'Y'}
                                                                onChange={(file) => {
                                                                    // console.log("asdas", req.requirement_isBasic);

                                                                    handleRequirementFileChange(
                                                                        file,
                                                                        req.trainee_file_id,
                                                                        req.requirement_isBasic
                                                                    )
                                                                }
                                                                }
                                                                filePreviewUrl={
                                                                    req.requirement_isBasic === "NO"
                                                                        ? `${urlWithoutToken}/training_requirement_files/${req.trainee_requirement}`
                                                                        : `${urlWithoutToken}/trainee-files/${req.trainee_requirement}`
                                                                }
                                                            />
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <p className="text-muted mb-0">
                                            No requirements data available.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </>

                }
                footer={
                    <>
                        <button
                            type='button'
                            className='btn btn-default border mr-3'
                            onClick={() => handleClose()}
                        >
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>
                        <Button
                            variant='contained'
                            color='success'
                            disabled={reqFile.length <= 0}
                            onClick={() => Process()}
                        >
                            <span className='material-icons-outlined mr-2' style={{ fontSize: '20px' }}>check</span>
                            UPDATE
                        </Button>
                    </>
                }
            />
        </>
    );
};

export default ModalViewForVerification;
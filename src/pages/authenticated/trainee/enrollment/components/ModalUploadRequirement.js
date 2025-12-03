/* global $ */
import axios from 'axios';
// import DragDropFileInput from '../components/DragDropFileInput';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useGetToken from '../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import DragDropFileInput from '../../../components/DragDropFileInput';
import useShowToaster from '../../../../../hooks/useShowToaster';

const ModalUploadRequirement = ({ data, id, callbackFunction }) => {
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const {url, urlWithoutToken} = useSystemURLCon();
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const [requirements, setRequirements] = useState([]);
    const fileref = useRef();

    const UploadRequirement = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`requirements_toast_${id}`);

            const token = getToken("csrf-token");
            const formData = new FormData();
            formData.append('training_id', data.id);
            requirements.forEach((req, index) => {
                formData.append(`file_upload[${index}][req_id]`, req.requirement_id);
                formData.append(`file_upload[${index}][file]`, req.file);
            });

            const response = await axios.post(`${url}/enrollment/send_training_requirements`, formData, {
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
            $(`#requirements_${id}`).modal('hide');
            setShowLoader(false);
            setProgress(0);
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        $(`#requirements_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => callbackFunction(false)} />
            <SubmitLoadingAnim cls='loader'/>

            <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`requirements_${id}`} >
                <div className="modal-dialog modal-dialog-scrollable">
                    <div className="modal-content rounded-0">
                        <div className="modal-header text-bold">
                            Required Documents
                        </div>

                        <div className="modal-body bg-light px-4">
                            {
                                data.training.training_requirement.map((files, index) => (
                                    <div className='mb-4' key={index}>
                                        <DragDropFileInput
                                            withRemarks={data.trainee_requirement[index] && data.trainee_requirement[index].remarks !== null}
                                            key={`${files.requirement.id}_${id}`} 
                                            id={`${data.id}_${files.requirement.id}`}
                                            label={
                                                <>
                                                    {files.requirement.name}
                                                    {
                                                        data.trainee_requirement[index] && data.trainee_requirement[index].remarks && <>
                                                            <br/>
                                                            <strong className='text-danger'>Remarks: {data.trainee_requirement[index] && data.trainee_requirement[index].remarks}</strong>
                                                        </>
                                                    }
                                                </>
                                            }
                                            ref={fileref}
                                            onChange={(e) => setRequirements(prevRequirement => {
                                                const filtered = prevRequirement.filter(req => req.requirement_id !== files.requirement.id);
                                                return [...filtered, {
                                                    'requirement_id': files.requirement.id,
                                                    'file': e
                                                }];
                                            })} 
                                            disabled={data.trainee_requirement[index] && data.trainee_requirement[index].remarks === null}
                                            required
                                            fileName={(data.trainee_requirement[index] && data.trainee_requirement[index].filename) && `${urlWithoutToken}/training_requirement_files/${data.trainee_requirement[index].filename}`}
                                            filePreviewUrl={data.trainee_requirement[index] && data.trainee_requirement[index].filename ? `${urlWithoutToken}/training_requirement_files/${data.trainee_requirement[index].filename}` : ''}
                                        />
                                    </div>
                                ))
                            }
                        </div>

                        <div className="modal-footer py-1">
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-1'></i> Close
                            </button>

                            <button className="btn btn-primary elevation-1" type="button" disabled={(requirements.length < data.training.training_requirement.length) && (requirements.length < data.trainee_requirement.filter((r) => r.remarks && r.remarks.trim() !== '').length)} onClick={() => UploadRequirement()}>
                                <i className="fas fa-paper-plane mr-2"></i>
                                Submit
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ModalUploadRequirement;

/* global $ */
import { useEffect, useState } from 'react'
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import { useNavigate } from 'react-router-dom';
import useGetToken from '../../../../../../hooks/useGetToken';
import axios from 'axios';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { FormControl, InputLabel, MenuItem, OutlinedInput, Select } from '@mui/material';
import ModalTemplate from '../../../../components/ModalTemplate';

const ModalCourse = ({ data, httpMethod, id, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const [title, setTitle] = useState('');
    const [status, setStatus] = useState('');

    useEffect(() => {
        if(data) {
            setTitle(data.course_name);
            setStatus(data.course_status);
        }

        return () => {};
    }, [data]);

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`course_toast_${id}`);
            setMethod(httpMethod === "POST" ? 'POSTING...' : 'UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('name', title);
            formData.append('httpMethod', httpMethod);
            if(id > 0) formData.append('documentId', id);
            if(id > 0) formData.append('status', status);

            const response = await axios.post(`${url}/admin/enrollment/course/create_or_update_course`, formData, {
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
            $(`#course_${id}`).modal('hide');
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        $(`#course_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate 
                id={`course_${id}`}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-1 pb-2'}
                body={
                    <>
                        <FormControl fullWidth margin='dense' variant="outlined">
                            <InputLabel htmlFor="title">Title <span className='text-danger'>*</span></InputLabel>
                            <OutlinedInput
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                id="title"
                                type="text"
                                label="Title"
                            />
                        </FormControl>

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
                                        <MenuItem value="ACTIVE"><span className='text-primary'>ACTIVE</span></MenuItem>
                                        <MenuItem value="INACTIVE"><span className='text-danger'>INACTIVE</span></MenuItem>
                                    </Select>
                                </FormControl>
                            </>
                        }
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>

                        <button type="button" onClick={() => ProcessModalFunc()} disabled={!title} className={`btn btn-${ httpMethod === 'POST' ? 'primary' : 'warning' } elevation-1`}>
                            <i className='fas fa-save mr-2'></i> { httpMethod === 'POST' ? 'Submit' : 'Save Changes' }
                        </button>
                    </>
                }
            />
        </>
    )
}

export default ModalCourse;
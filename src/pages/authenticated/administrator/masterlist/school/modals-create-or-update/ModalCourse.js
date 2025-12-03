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

    const ProcessModalFunc = async (e) => {
        e.preventDefault();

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

            const response = await axios.post(`${url}/admin/masterlist/course/create_or_update_course`, formData, {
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
            setTitle('');
            $(`#course_${id}`).modal('hide');
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        setTitle('');
        setStatus('');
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
                        <div style={{ lineHeight: '20px' }} className='text-left'>
                            <strong>{ modalTitle }</strong>
                            { id > 0 && 
                                <><br />ID#: { id }</> 
                            }
                        </div>
                    </span>
                }
                bodyClassName={'px-4 pt-2'}
                body={
                    <form method="POST" onSubmit={ProcessModalFunc}>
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

                        <div className='text-right mt-3'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-2'></i> Close
                            </button>

                            <button type="submit" disabled={!title} className={`btn btn-${ httpMethod === 'POST' ? 'primary' : 'warning' } elevation-1`}>
                                <i className='fas fa-save mr-2'></i> { httpMethod === 'POST' ? 'Submit' : 'Save Changes' }
                            </button>
                        </div>
                    </form>
                }
            />
        </>
    )
}

export default ModalCourse;
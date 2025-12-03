/* global $ */
import { useEffect, useState } from 'react'
import useShowSubmitLoader from '../../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../../hooks/useShowToaster';
import { useNavigate } from 'react-router-dom';
import useGetToken from '../../../../../../../hooks/useGetToken';
import axios from 'axios';
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import { FormControl, InputLabel, MenuItem, OutlinedInput, Select } from '@mui/material';

const ModalGenre = ({ data, httpMethod, id, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const [name, setName] = useState('');
    const [status, setStatus] = useState('');

    useEffect(() => {
        if(data) {
            setName(data.name);
            setStatus(data.status);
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
            setToastId(`genre_toast_${id}`);
            setMethod(httpMethod === 'POST' ? 'POSTING...' : 'UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('name', name);
            formData.append('httpMethod', httpMethod);
            
            if(data) {
                formData.append('documentId', id);
                formData.append('status', status);
            }

            const response = await axios.post(`${url}/admin/genre/create_or_update_genre`, formData, {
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
            return console.log(error);
            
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
            setName('');
            $(`#genre_${id}`).modal('hide');
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        $(`#genre_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => callbackFunction(false)} />
            <SubmitLoadingAnim cls='loader' />

            <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`genre_${id}`}>
                <div className="modal-dialog">
                    <div className="modal-content">
                        <div className="modal-header">
                            <span className="modal-title">
                                <div style={{ lineHeight: '20px' }} className='text-left'>
                                    <strong>{ modalTitle }</strong>
                                    { id > 0 && 
                                        <><br />ALCID#: { id }</> 
                                    }
                                </div>
                            </span>
                        </div>
                        <div className="modal-body pt-2">
                            <form method="POST" onSubmit={ProcessModalFunc}>
                                <FormControl fullWidth margin='dense' variant="outlined">
                                    <InputLabel htmlFor="name">Name <span className='text-danger'>*</span></InputLabel>
                                    <OutlinedInput
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        id="name"
                                        type="text"
                                        label="Name"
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
                                    <button type='button' className='btn btn-default elevation-1 mr-2' onClick={() => handleClose()}>
                                        <i className='fas fa-times text-danger mr-2'></i> Close
                                    </button>
                                            
                                    <button type="submit" disabled={ !name } className={`btn btn-${ httpMethod === 'POST' ? 'primary' : 'warning' } elevation-1`}>
                                        <i className='fas fa-save mr-2'></i> { httpMethod === 'POST' ? 'Submit' : 'Save Changes' }
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default ModalGenre;
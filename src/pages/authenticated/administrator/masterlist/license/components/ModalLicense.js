/* global $ */
import { useEffect, useState } from 'react';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import axios from 'axios';
import ModalTemplate from '../../../../components/ModalTemplate';
import { FormControl, InputLabel, OutlinedInput } from '@mui/material';

const ModalLicense = ({ data, httpMethod, id, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const [license, setLicense] = useState('');
    const [name, setName] = useState('');

    useEffect(() => {
        if(data) {
            setName(data.short_name);
            setLicense(data.license);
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
            setToastId(`license_toast_${id}`);
            setMethod(httpMethod === "POST" ? 'POSTING...' : 'UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('name', name);
            formData.append('license', license);
            formData.append('httpMethod', httpMethod);
            if(id > 0) formData.append('documentId', id);

            const response = await axios.post(`${url}/admin/masterlist/license/create_or_update_license`, formData, {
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
            setName('');
            setLicense('');
            $(`#license_${id}`).modal('hide');
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        setLicense('');
        setName('');
        $(`#license_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate 
                id={`license_${id}`}
                header={
                    <span className="modal-title">
                        <div style={{ lineHeight: '20px' }} className='text-left'>
                            <strong>{ modalTitle }</strong>
                            { id > 0 && 
                                <><br />LID#: { id }</> 
                            }
                        </div>
                    </span>
                }
                bodyClassName={'px-4 pt-2'}
                body={
                    <form method="POST" onSubmit={ProcessModalFunc}>
                        <FormControl fullWidth margin='dense' variant="outlined">
                            <InputLabel htmlFor="license">License <span className='text-danger'>*</span></InputLabel>
                            <OutlinedInput
                                required
                                value={license}
                                onChange={(e) => setLicense(e.target.value)}
                                id="license"
                                type="text"
                                label="License"
                            />
                        </FormControl>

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

                        <div className='text-right mt-3'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-2'></i> Close
                            </button>

                            <button type="submit" disabled={
                                !name ||
                                !license
                            } className={`btn btn-${ httpMethod === 'POST' ? 'primary' : 'warning' } elevation-1`}>
                                <i className='fas fa-save mr-2'></i> { httpMethod === 'POST' ? 'Submit' : 'Save Changes' }
                            </button>
                        </div>
                    </form>
                }
            />
        </>
    )
}

export default ModalLicense;
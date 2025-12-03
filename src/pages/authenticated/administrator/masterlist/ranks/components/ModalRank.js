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

const ModalRank = ({ data, httpMethod, id, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const [type, setType] = useState('');
    const [name, setName] = useState('');
    const [shortName, setShortName] = useState('');

    useEffect(() => {
        if(data) {
            setName(data.name);
            setType(data.type);
            setShortName(data.short_name);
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
            setToastId(`rank_toast_${id}`);
            setMethod(httpMethod === "POST" ? 'POSTING...' : 'UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('name', name);
            formData.append('short_name', shortName);
            formData.append('type', type);
            formData.append('httpMethod', httpMethod);
            if(id > 0) formData.append('documentId', id);

            const response = await axios.post(`${url}/admin/masterlist/rank/create_or_update_rank`, formData, {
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
            setShortName('');
            setType('');
            $(`#rank_${id}`).modal('hide');
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        setType('');
        setName('');
        setShortName('');
        $(`#rank_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate 
                id={`rank_${id}`}
                header={
                    <span className="modal-title">
                        <div style={{ lineHeight: '20px' }} className='text-left'>
                            <strong>{ modalTitle }</strong>
                            { id > 0 && 
                                <><br />RID#: { id }</> 
                            }
                        </div>
                    </span>
                }
                body={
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

                        <FormControl fullWidth margin='dense' variant="outlined">
                            <InputLabel htmlFor="shortName">Short Name <span className='text-danger'>*</span></InputLabel>
                            <OutlinedInput
                                required
                                value={shortName}
                                onChange={(e) => setShortName(e.target.value)}
                                id="shortName"
                                type="text"
                                label="Short Name"
                            />
                        </FormControl>

                        <FormControl fullWidth margin='dense' variant="outlined">
                            <InputLabel htmlFor="type">Type <span className='text-danger'>*</span></InputLabel>
                            <OutlinedInput
                                required
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                id="type"
                                type="text"
                                label="Type"
                            />
                        </FormControl>

                        <div className='text-right mt-3'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-2'></i> Close
                            </button>

                            <button type="submit" disabled={
                                !name ||
                                !shortName ||
                                !type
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

export default ModalRank;
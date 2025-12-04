/* global $ */
import { useEffect, useState } from 'react'
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import { useNavigate } from 'react-router-dom';
import useGetToken from '../../../../../../hooks/useGetToken';
import axios from 'axios';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { Autocomplete, FormControl, InputLabel, MenuItem, OutlinedInput, Select, TextField } from '@mui/material';
import ModalTemplate from '../../../../components/ModalTemplate';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';

const ModalModule = ({ data, httpMethod, modalOpenId, id, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const [isFetching, setIsFetching] = useState(true);
    const [name, setName] = useState('');
    const [acronym, setAcronym] = useState('');
    const [compendium, setCompendium] = useState('');
    const [status, setStatus] = useState('');
    const [moduleType, setModuleType] = useState('');
    const [moduleTypes, setModuleTypes] = useState('');

    useEffect(() => {
        FetchPreData();

        if(modalOpenId === id && data) {
            setName(data.name ?? '');
            setAcronym(data.acronym ?? '');
            setCompendium(data.compendium ?? '');
            setStatus(data.status ?? '');
            setModuleType(data.module_type_id ?? '');
        }

        return () => {};
    }, [data]);

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`module_toast_${id}`);
            setMethod(httpMethod === "POST" ? 'POSTING...' : 'UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('module', moduleType);
            formData.append('name', name);
            formData.append('short_name', acronym);
            formData.append('compendium', compendium);
            formData.append('httpMethod', httpMethod);

            if(data) {
                formData.append('documentId', id);
                formData.append('status', status);
            }

            const response = await axios.post(`${url}/admin/trainings/create_or_update_module`, formData, {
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
            $(`#module_${id}`).modal('hide');
        }
    }

    const FetchPreData = async () => {
        try {
            setIsFetching(true);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/trainings/get_module_types`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            setModuleTypes(response.data.moduleTypes);
        } catch(error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    const handleClose = () => {
        setName('');
        setAcronym('');
        setCompendium('');
        setStatus('');
        setModuleType('');
        setModuleTypes([]);
        setIsFetching(false);

        callbackFunction(false);
        $(`#module_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' isLoading={true} />

            <ModalTemplate 
                id={`module_${id}`}
                header={
                    <div className='modal-title'>
                        <strong>{ modalTitle }</strong>
                    </div>
                }
                bodyClassName={'px-4 pt-2'}
                body={
                    isFetching
                        ? <SkeletonLoader onViewMode="update" />
                        : <>
                            <FormControl fullWidth margin='dense' variant="outlined">
                                <Autocomplete
                                    disablePortal
                                    options={moduleType}
                                    getOptionLabel={(option) => option.name}
                                    onChange={(e, value) => setModuleType(value ? value.id : '')}
                                    fullWidth
                                    renderInput={(params) => <TextField {...params} label="Module" />}
                                />
                            </FormControl>

                            <FormControl fullWidth margin='dense' variant="outlined">
                                <InputLabel htmlFor="acronym">Short name / Acronym <span className='text-danger'>*</span></InputLabel>
                                <OutlinedInput
                                    required
                                    value={acronym}
                                    onChange={(e) => setAcronym(e.target.value)}
                                    id="acronym"
                                    type="text"
                                    label="Short name / Acronym"
                                />
                            </FormControl>

                            <TextField
                                margin='dense'
                                fullWidth
                                id="outlined-multiline-static"
                                label={<><span>Compendium <span className='text-danger'>*</span></span></>}
                                multiline
                                value={compendium}
                                onChange={(e) => setCompendium(e.target.value)}
                                rows={7}
                            />

                            <FormControl fullWidth margin='dense' variant="outlined">
                                <InputLabel id="demo-simple-type">Type</InputLabel>
                                <Select
                                    labelId="demo-simple-type"
                                    id="demo-simple-type-select"
                                    value={moduleType}
                                    label="Type"
                                    onChange={(e) => setModuleType(e.target.value)}
                                >
                                    {
                                        moduleTypes.map((type, index) => (
                                            <MenuItem key={index} value={type.id}>{ type.name }</MenuItem>
                                        ))
                                    }
                                </Select>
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
                        
                        <button type="button" onClick={() => ProcessModalFunc()} disabled={
                            !name ||
                            !acronym ||
                            !compendium ||
                            !moduleType ||
                            isFetching
                        } className={`btn btn-${ httpMethod === 'POST' ? 'primary' : 'warning' } elevation-1`}>
                            <i className='fas fa-save mr-2'></i> { httpMethod === 'POST' ? 'Save' : 'Save Changes' }
                        </button>
                    </>
                }
            />
        </>
    )
}

export default ModalModule;
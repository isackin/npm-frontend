/* global $ */
import { useEffect, useState } from 'react'
import useShowToaster from '../../../../../../hooks/useShowToaster';
import { useNavigate } from 'react-router-dom';
import useGetToken from '../../../../../../hooks/useGetToken';
import axios from 'axios';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { FormControl, InputLabel, MenuItem, OutlinedInput, Select, TextField } from '@mui/material';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import ModalTemplate from '../../../../components/ModalTemplate';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';

const ModalCertificate = ({ data, httpMethod, modalOpenId, id, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const [name, setName] = useState('');
    const [header, setHeader] = useState('');
    const [header1, setHeader1] = useState('');
    const [header2, setHeader2] = useState('');
    const [body, setBody] = useState('');
    const [isFetching, setIsFetching] = useState(false);
    const [module, setModule] = useState('');
    const [modules, setModules] = useState([]);

    useEffect(() => {
        GetModules();

        if(data && modalOpenId === id) {
            setName(data.name);
            setHeader(data.header);
            setHeader1(data.header_1);
            setHeader2(data.header_2);
            setBody(data.body);
            setModule(data.course_module_id);
        }
        return () => {};
    }, [data]);

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`certificate_toast_${id}`);
            setMethod(httpMethod === "POST" ? 'POSTING...' : 'UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('module', module);
            formData.append('name', name);
            formData.append('header', header);
            formData.append('header_1', header1);
            formData.append('header_2', header2);
            formData.append('body', body);
            formData.append('httpMethod', httpMethod);
            if(data) formData.append('documentId', id);

            const response = await axios.post(`${url}/admin/trainings/create_or_update_certificate`, formData, {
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
            $(`#certificate_${id}`).modal('hide');
        }
    }

    const GetModules = async () => {
        try {
            setIsFetching(true);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/trainings/get_modules`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            setModules(response.data.modules);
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
        setHeader('');
        setHeader1('');
        setHeader2('');
        setBody('');

        callbackFunction(false);
        $(`#certificate_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' isLoading={true} />

            <ModalTemplate 
                id={`certificate_${id}`}
                size={'xl'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'pt-2 px-4'}
                body={
                    isFetching
                        ? <SkeletonLoader onViewMode="update" />
                        : <>

                            <div className='row'>
                                <div className='col-xl-6'>
                                    <FormControl fullWidth margin='dense' variant="outlined">
                                        <InputLabel id="demo-simple-mod">Module <span className='text-danger'>*</span></InputLabel>
                                        <Select
                                            required
                                            labelId="demo-simple-mod"
                                            id="demo-simple-mod-select"
                                            value={module}
                                            label="Module"
                                            onChange={(e) => setModule(e.target.value)}
                                        >   
                                            {
                                                modules.map((module, index) => (
                                                    <MenuItem key={index} value={module.id}>{ module.name }</MenuItem>
                                                ))
                                            }
                                        </Select>
                                    </FormControl>
                                </div>

                                <div className='col-xl-6'>
                                    <FormControl margin='dense' className='w-100' variant="outlined">
                                        <InputLabel htmlFor="outlined-adornment-cert-name">Name <span className='text-danger'>*</span></InputLabel>
                                        <OutlinedInput
                                            required
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            id="outlined-adornment-cert-name"
                                            type="text"
                                            label="Name"
                                        />
                                    </FormControl>
                                </div>
                            </div>

                            <div className='alert alert-light my-1'>
                                <div className='d-flex align-items-center'>
                                    <span className='fas fa-code text-primary mb-2'></span> 
                                </div>
                                <div><strong>Current Day:</strong> {`{currentDay}`}</div>
                                <div><strong>Date From:</strong> {`{fromDate}`}</div>
                                <div><strong>Date To:</strong> {`{toDate}`}</div>
                                <div><strong>Month:</strong> {`{month}`}</div>
                                <div><strong>Bold Text:</strong> {`{b} content {/b}`}</div>
                                <div><strong>Text Break:</strong> {`{br}`}</div>
                                <div><strong>Training Hours Taken:</strong> {`{trainingHours}`}</div>
                            </div>
                            
                            <TextField
                                margin='dense'
                                fullWidth
                                id="outlined-multiline-static"
                                label={<><span>Header <span className='text-danger'>*</span></span></>}
                                multiline
                                value={header}
                                onChange={(e) => setHeader(e.target.value)}
                                rows={7}
                            />

                            <TextField
                                margin='dense'
                                fullWidth
                                id="outlined-multiline-static-header-1"
                                label={<><span>Header 1 <span className='text-danger'>*</span></span></>}
                                multiline
                                value={header1}
                                onChange={(e) => setHeader1(e.target.value)}
                                rows={7}
                            />

                            <TextField
                                margin='dense'
                                fullWidth
                                id="outlined-multiline-static-header-2"
                                label={<><span>Header 2 <span className='text-danger'>*</span></span></>}
                                multiline
                                value={header2}
                                onChange={(e) => setHeader2(e.target.value)}
                                rows={7}
                            />

                            <TextField
                                margin='dense'
                                fullWidth
                                id="outlined-multiline-static-body"
                                label={<><span>Body <span className='text-danger'>*</span></span></>}
                                multiline
                                value={body}
                                onChange={(e) => setBody(e.target.value)}
                                rows={7}
                            />
                        </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-2' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>       
                        
                        <button type="button" disabled={
                            !module ||
                            !name || 
                            !header || 
                            !header1 || 
                            !header2 || 
                            !body ||
                            isFetching
                        } className={`btn btn-${ httpMethod === 'POST' ? 'primary' : 'warning' } elevation-1`} onClick={() => ProcessModalFunc()}>
                            <i className='fas fa-save mr-2'></i> { httpMethod === 'POST' ? 'Submit' : 'Save Changes' }
                        </button>
                    </>
                }
            />
        </>
    )
}

export default ModalCertificate;
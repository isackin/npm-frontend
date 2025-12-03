/* global $ */
import { useEffect, useState } from 'react'
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import { useNavigate } from 'react-router-dom';
import useGetToken from '../../../../../../hooks/useGetToken';
import axios from 'axios';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { FormControl, InputLabel, MenuItem, OutlinedInput, Select, TextField } from '@mui/material';
import ModalTemplate from '../../../../components/ModalTemplate';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import NMPDataTable from '../../../../components/NMPDataTable/NMPDataTable';
import NoDataFound from '../../../../components/NoDataFound';

const ModalRequirement = ({ data, httpMethod, id, modalOpenId, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState('');
    const [type, setType] = useState('');
    const [requiredStatus, setRequiredStatus] = useState('');
    const [isFetching, setIsFetching] = useState(false);
    const [modules, setModules] = useState([]);
    const [selectedRows, setSelectedRow] = useState([]);

    useEffect(() => {
        if(modalOpenId === id && data) {
            handleTypeChange(data.isBasic ?? '');
            setName(data.name ?? '');
            setDescription(data.description ?? '');
            setStatus(data.status ?? '');
            setRequiredStatus(data.isRequired ?? '');

            if(data.for_modules?.length > 0) {
                data.for_modules.forEach((d, _) => setSelectedRow(data => [...data, d.course_module_id]));
            }
        }
    }, [data, modalOpenId, id]);

    const GetModules = async () => {
        try {
            setIsFetching(true);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/trainings/get_modules`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            const processedData = response.data.modules.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setModules(processedData);
        } catch(error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    const handleTypeChange = (value) => {
        value === "NO" ? GetModules() : setModules([]);
        setType(value);
    }

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`requirement_toast_${id}`);
            setMethod(httpMethod === "POST" ? 'POSTING...' : 'UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('name', name);
            formData.append('description', description);
            formData.append('requiredStatus', requiredStatus);
            formData.append('type', type);
            formData.append('httpMethod', httpMethod);

            selectedRows.forEach((id) => formData.append('module[]', id));

            if(data) {
                formData.append('documentId', id);
                formData.append('status', status);
            }

            const response = await axios.post(`${url}/admin/trainings/create_or_update_requirement`, formData, {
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
            $(`#requirement_${id}`).modal('hide');
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        setModules([]);
        setName('');
        setDescription('');
        setStatus('');
        setType('');
        setRequiredStatus('');
        setSelectedRow([]);
        $(`#requirement_${id}`).modal('hide');
    }

    const tableColumns = [
        {
            name: "Module",
            selector: row => row.name,
            sortable: true
        },
        {
            name: "Acronym",
            selector: row => row.acronym,
            sortable: true
        }
    ];

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' isLoading={true} />

            <ModalTemplate 
                size={'md'}
                id={`requirement_${id}`}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-2'}
                body={
                    <>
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

                        <TextField
                            margin='dense'
                            fullWidth
                            id="outlined-multiline-static"
                            label={<><span>Description <span className='text-danger'>*</span></span></>}
                            multiline
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={7}
                        />

                        {
                            httpMethod === 'UPDATE' && <>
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

                        <div className='row'>
                            <div className='col-xl-6'>
                                <FormControl fullWidth margin='dense' variant="outlined">
                                    <InputLabel id="demo-simple-required">Required <span className='text-danger'>*</span></InputLabel>
                                    <Select
                                        labelId="demo-simple-required"
                                        id="demo-simple-required"
                                        value={requiredStatus}
                                        label={<>Required <span className='text-danger'>*</span></>}
                                        onChange={(e) => setRequiredStatus(e.target.value)}
                                    >
                                        <MenuItem value="YES">YES</MenuItem>
                                        <MenuItem value="NO">NO</MenuItem>
                                    </Select>
                                </FormControl>
                            </div>

                            <div className='col-xl-6'>
                                <FormControl fullWidth margin='dense' variant="outlined">
                                    <InputLabel id="demo-simple-type">Type <span className='text-danger'>*</span></InputLabel>
                                    <Select
                                        labelId="demo-simple-type"
                                        id="demo-simple-type"
                                        value={type}
                                        label={<>Type <span className='text-danger'>*</span></>}
                                        onChange={(e) => handleTypeChange(e.target.value)}
                                    >
                                        <MenuItem value="YES">BASIC</MenuItem>
                                        <MenuItem value="NO">SPECIFIC</MenuItem>
                                    </Select>
                                </FormControl>
                            </div>

                            {
                                type === "NO" &&
                                <div className='col-xl-12 mt-2'>
                                    {
                                        isFetching 
                                            ? <SkeletonLoader onViewMode="update" />
                                            : modules.length > 0
                                                ? <NMPDataTable 
                                                    progressPending={isFetching}
                                                    columns={tableColumns}  
                                                    isRowDisabled={(_) => {
                                                        return data.has_data_count > 0;
                                                    }}
                                                    data={modules}
                                                    isDense={true}
                                                    selectableRows={true}
                                                    selectedRows={selectedRows}
                                                    onSelectedRowsChange={(ids) => {
                                                        const normalized = Array.isArray(ids) ? ids.map(Number) : [];
                                                        setSelectedRow(normalized);
                                                    }}
                                                /> : <NoDataFound message="No modules found." />
                                    }
                                </div>
                            }
                        </div>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>       
                        
                        <button type="button" onClick={() => ProcessModalFunc()} disabled={
                            !name ||
                            !description ||
                            !requiredStatus ||
                            !type ||
                            (type === "NO" && selectedRows.length <= 0) ||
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

export default ModalRequirement;
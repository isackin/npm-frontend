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
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';

const ModalTrainingFee = ({ data, httpMethod, modalOpenId, id, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [isFetching, setIsFetching] = useState(true);
    const [status, setStatus] = useState('');
    const [module, setModule] = useState('');

    const [categories, setCategories] = useState([]);
    const [modules, setModules] = useState([]);

    useEffect(() => {
        FetchPreData();

        if(modalOpenId === id && data) {
            setName(data.name);
            setAmount(data.amount);
            setCategory(data.training_fee_category_id);
            setModule(data.course_module_id);
            setStatus(data.status);
        }

        return () => {};
    }, [data]);

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`training_toast_fee_${id}`);
            setMethod(httpMethod === "POST" ? 'POSTING...' : 'UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('name', name);
            formData.append('amount', amount);
            formData.append('category', category);
            formData.append('module', module);
            formData.append('httpMethod', httpMethod);

            if(data) {
                formData.append('documentId', id);
                formData.append('status', status);
            }

            const response = await axios.post(`${url}/admin/trainings/create_or_update_training_fee`, formData, {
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
            $(`#training_fee_${id}`).modal('hide');
        }
    }

    const FetchPreData = async () => {
        try {
            setIsFetching(true);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/trainings/get_training_fees/get_training_fees_predata`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            
            const processedData = response.data.modules.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setModules(processedData);
            setCategories(response.data.categories);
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
        setAmount('');
        setCategory('');
        setStatus('');
        setModule('');
        setIsFetching(false);
        setCategories([]);
        
        callbackFunction(false);
        $(`#training_fee_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' isLoading={true} />

            <ModalTemplate 
                id={`training_fee_${id}`}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'pt-2 px-4'}
                body={
                    isFetching
                        ? <SkeletonLoader onViewMode='update' />
                        : <>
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
                                <InputLabel htmlFor="amount">Amount <span className='text-danger'>*</span></InputLabel>
                                <OutlinedInput
                                    required
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    id="amount"
                                    type="number"
                                    label="Amount"
                                />
                            </FormControl>

                            <FormControl fullWidth margin='dense' variant="outlined">
                                <InputLabel id="demo-simple-category">Category <span className='text-danger'>*</span></InputLabel>
                                <Select
                                    required
                                    labelId="demo-simple-category"
                                    id="demo-simple-category"
                                    value={category}
                                    label="category"
                                    onChange={(e) => setCategory(e.target.value)}
                                >   
                                    {
                                        categories.map((category, index) => (
                                            <MenuItem key={index} value={category.id}>{ category.name }</MenuItem>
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
                            !amount ||
                            !category ||
                            !module ||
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

export default ModalTrainingFee;
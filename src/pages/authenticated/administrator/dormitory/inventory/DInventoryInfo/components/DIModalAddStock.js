/* global $ */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import { FormControl, InputLabel, OutlinedInput } from '@mui/material';
import axios from 'axios';
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../../../hooks/useGetToken';
import useShowSubmitLoader from '../../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../../hooks/useShowToaster';
import ModalTemplate from '../../../../../components/ModalTemplate';

const DIModalAddStock = ({ data, id, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const [stock, setStock] = useState('');

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`stock_toast_${id}`);
            setMethod('POSTING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('stock', stock);
            formData.append('dormitoryInventoryId', data);

            const response = await axios.post(`${url}/admin/dormitory/get_inventories/create_dormitory_inventory_stock`, formData, {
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
            $(`#add_stock_${id}`).modal('hide');
        }
    }

    const handleClose = () => {
        callbackFunction();
        $(`#add_stock_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={callbackFunction} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate 
                id={`add_stock_${id}`}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-1 pb-2'}
                body={
                    <>
                        <FormControl fullWidth margin='dense' variant="outlined">
                            <InputLabel htmlFor="stock">Stock <span className='text-danger'>*</span></InputLabel>
                            <OutlinedInput
                                required
                                value={stock}
                                onChange={(e) => setStock(e.target.value)}
                                id="stock"
                                type="number"
                                label="Stock"
                            />
                        </FormControl>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>

                        <button type="button" onClick={() => ProcessModalFunc()} disabled={ !stock } className={`btn btn-primary elevation-1`}>
                            <i className='fas fa-save mr-2'></i> Save
                        </button>
                    </>
                }
            />
        </>
    )
}

export default DIModalAddStock;
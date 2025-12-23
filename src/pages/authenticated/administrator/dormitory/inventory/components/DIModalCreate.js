/* global $ */
import React, { useState } from 'react'
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import ModalTemplate from '../../../../components/ModalTemplate';
import { FormControl, InputLabel, MenuItem, OutlinedInput, Select, TextField } from '@mui/material';
import usePhotoToBase64 from '../../../../../../hooks/usePhotoToBase64';
import axios from 'axios';

const DIModalCreate = ({ data, httpMethod, id, modalTitle, callbackFunction }) => {
    const { GenerateBase64 } = usePhotoToBase64();
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId, toastStatus } = useShowToaster();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [stock, setStock] = useState('');
    const [filename, setFilename] = useState(null);
    const [isConsumable, setIsConsumable] = useState('');

    const ProcessModalFunc = async () => {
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
            formData.append('description', description);
            formData.append('stock', stock);
            formData.append('isConsumable', isConsumable);
            formData.append('filename', filename);
            formData.append('httpMethod', httpMethod);

            const response = await axios.post(`${url}/admin/dormitory/create_or_update_dormitory_inventory`, formData, {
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
            $(`#dormitory_item_${id}`).modal('hide');
        }
    }

    const handleClose = () => {
        callbackFunction();
        $(`#dormitory_item_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={callbackFunction} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate 
                id={`dormitory_item_${id}`}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-1 pb-2'}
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

                        <TextField
                            fullWidth
                            margin='dense'
                            required
                            label="Attach Item Photo"
                            variant="outlined"
                            type="file"
                            slotProps={{ 
                                input: {
                                    inputProps: {
                                        accept: "image/*"
                                    },
                                },
                            }}
                            onChange={async (e) => await GenerateBase64(e.target.files[0]).then((base64) => setFilename(base64))}
                            focused
                        />

                        <TextField
                            fullWidth
                            margin='dense'
                            required
                            rows={5}
                            label="Description"
                            variant="outlined"
                            type="text"
                            value={description}
                            multiline
                            onChange={(e) => setDescription(e.target.value)}
                        />

                        <FormControl fullWidth margin="dense">
                            <InputLabel id="demo-simple-isConsumable-label">Consumable <span className='text-danger'>*</span></InputLabel>
                            <Select
                                required
                                labelId="demo-simple-isConsumable-label"
                                id="demo-simple-isConsumable"
                                value={isConsumable}
                                label="Consumable"
                                onChange={(e) => setIsConsumable(e.target.value)}
                            >
                                <MenuItem value="YES">YES</MenuItem>
                                <MenuItem value="NO">NO</MenuItem>
                            </Select>
                        </FormControl>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>

                        <button type="button" onClick={() => ProcessModalFunc()} disabled={ !name || !filename || !stock || !description || !isConsumable } className={`btn btn-primary elevation-1`}>
                            <i className='fas fa-save mr-2'></i> Save
                        </button>
                    </>
                }
            />
        </>
    )
}

export default DIModalCreate;
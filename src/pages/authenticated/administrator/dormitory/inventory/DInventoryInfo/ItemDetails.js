import axios from 'axios';
import React, { useEffect, useState } from 'react';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../../hooks/useGetToken';
import { Link, useNavigate } from 'react-router-dom';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import usePhotoToBase64 from '../../../../../../hooks/usePhotoToBase64';
import { FormControl, InputLabel, MenuItem, OutlinedInput, Select, TextField } from '@mui/material';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';

const ItemDetails = ({ control_number, callbackFunction }) => {
    const { url, urlWithoutToken } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const [itemDetails, setItemDetails] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const [viewMode, setViewMode] = useState('view');
    const { GenerateBase64 } = usePhotoToBase64();

    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId, toastStatus } = useShowToaster();

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [filename, setFilename] = useState(null);
    const [isConsumable, setIsConsumable] = useState('');

    const GetRequestInfo = async (isInitialLoad) => {
        try {
            callbackFunction(false);

            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/dormitory/get_inventories`, {
                'controlNumber': control_number
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = response.data.dormInventory;

            setName(data.name);
            setDescription(data.description);
            setIsConsumable(data.is_consumable);

            setItemDetails(data);
            callbackFunction(data.id);
        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        } finally {
            setIsFetching(false);
        }
    }

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`item_toast_${control_number}`);
            setMethod('UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('name', name);
            formData.append('description', description);
            formData.append('filename', filename);
            formData.append('isConsumable', isConsumable);
            formData.append('httpMethod', "UPDATE");
            formData.append('documentId', itemDetails.id);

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
        }
    }

    useEffect(() => {
        GetRequestInfo(true);
        return () => {};
    }, [control_number]);

    return (
        <>
            <Toast callbackFunction={() => {
                setViewMode('view');
                GetRequestInfo(true);
            }} />
            <SubmitLoadingAnim cls='loader' />

            <section className="content">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-xl-12 px-0">
                            <div className="card border-0 rounded-0 shadow-none m-0 bg-white">
                                <div className="card-body pt-0">
                                    {
                                        isFetching
                                            ? <SkeletonLoader onViewMode={'update'} />
                                            : <>
                                                <div className="d-flex border-bottom border-light justify-content-end align-items-center mt-1 mb-3 py-2 px-4">
                                                    <div>
                                                        <button onClick={() => setViewMode('view')} className={`text--fontPos13--xW8hS py-0 btn btn-${ viewMode === 'view' ? 'primary elevation-1' : 'default' }`}>
                                                            <i className="fas fa-eye mr-1"></i> View Mode
                                                        </button>
                                                        <button onClick={() => setViewMode('update')} className={`text--fontPos13--xW8hS py-0 btn btn-${ viewMode === 'update' ? 'primary elevation-1' : 'default' } ml-1`}>
                                                            <i className="fas fa-edit mr-1"></i> Update Mode
                                                        </button>
                                                    </div>
                                                </div>

                                                {
                                                    viewMode === 'view' 
                                                    ? <div className="row">
                                                        <div className="col-xl-4 mb-2 text-center">
                                                            <Link to={`${urlWithoutToken}/dormitory/inventory/${itemDetails.filename}`} target='_blank'>
                                                                <img className='img-fluid' alt='' src={`${urlWithoutToken}/dormitory/inventory/${itemDetails.filename}`} />
                                                            </Link>
                                                        </div>

                                                        <div className="col-xl-8">
                                                            <div className="row px-3 mb-2 border-bottom border-light pb-1">
                                                                <div className="col-xl-12 text-bold">Control Number:</div>
                                                                <div className="col-xl-12">{ itemDetails.control_number }</div>
                                                            </div>

                                                            <div className="row px-3 mb-2 border-bottom border-light pb-1">
                                                                <div className="col-xl-12 text-bold">Stock:</div>
                                                                <div className="col-xl-12">{ itemDetails.stock_count }</div>
                                                            </div>

                                                            <div className="row px-3 mb-2 border-bottom border-light pb-1">
                                                                <div className="col-xl-12 text-bold">Available Stock:</div>
                                                                <div className="col-xl-12">{ itemDetails.available_stock }</div>
                                                            </div>

                                                            <div className="row px-3 mb-2 border-bottom border-light pb-1">
                                                                <div className="col-xl-12 text-bold">Consumable:</div>
                                                                <div className={`col-xl-12 text-bold text-${itemDetails.is_consumable === 'YES' ? 'primary' : 'danger'}`}>{ itemDetails.is_consumable }</div>
                                                            </div>

                                                            <div className="row px-3 mb-2 border-bottom border-light pb-1">
                                                                <div className="col-xl-12 text-bold">Name:</div>
                                                                <div className="col-xl-12">{ itemDetails.name }</div>
                                                            </div>

                                                            <div className="row px-3 pt-1">
                                                                <div className="col-xl-12 text-bold">Description:</div>
                                                                <div className="col-xl-12">{ itemDetails.description }</div>
                                                            </div>
                                                        </div>
                                                    </div> : <>
                                                        <div className="row">
                                                            <div className="col-xl-4">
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
                                                            </div>

                                                            <div className="col-xl-4">
                                                                <TextField
                                                                    fullWidth
                                                                    margin='dense'
                                                                    label="Item Photo"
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
                                                            </div>

                                                            <div className="col-xl-4">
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
                                                            </div>

                                                            <div className="col-xl-12">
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
                                                                    onChange={(e) => setDescription(e)}
                                                                />
                                                            </div>
                                                        </div>

                                                        <button type="button" onClick={() => ProcessModalFunc()} disabled={ !name || !description } className={`btn btn-warning elevation-1 mt-3`}>
                                                            <i className='fas fa-save mr-2'></i> Save Changes
                                                        </button>
                                                    </>
                                                }
                                                
                                            </>
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default ItemDetails;
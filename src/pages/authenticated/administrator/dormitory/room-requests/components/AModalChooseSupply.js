/* global $ */
import { useNavigate } from 'react-router-dom';
import ModalTemplate from '../../../../components/ModalTemplate';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { useEffect, useState } from 'react';
import axios from 'axios';
import useGetToken from '../../../../../../hooks/useGetToken';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';

const AModalChooseSupply = ({ id, data, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const [isFetching, setIsFetching] = useState(true);
    const [availableSupplies, setAvailableSupplies] = useState([]);
    const navigate = useNavigate();

    const [supply, setSupply] = useState('');

    const handleClose = () => {
        callbackFunction(false);
        $(`#choose_supply_${id}`).modal('hide');
    }

    const GetAvailableSupplies = async () => {
        try {
            setIsFetching(true);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/dormitory/create-walk-in-request/get_available_supplies`, {}, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setAvailableSupplies(response.data.availableSupplies);
        } catch (error) {
            return console.log(error);
            
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    const AddToRequest = () => {}

    useEffect(() => {
        GetAvailableSupplies(true);
        return () => {};
    }, [id]);

    return (
        <>
            <ModalTemplate 
                id={`choose_supply_${id}`}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-1 pb-2'}
                body={
                    <>
                        {
                            isFetching
                                ? <SkeletonLoader onViewMode={'update'} />
                                : <>
                                    <FormControl fullWidth margin="dense">
                                        <InputLabel id="demo-simple-supply-label">Supply <span className='text-danger'>*</span></InputLabel>
                                        <Select
                                            required
                                            labelId="demo-simple-supply-label"
                                            id="demo-simple-supply"
                                            value={supply}
                                            label="Supply"
                                            onChange={(e) => setSupply(e.target.value)}
                                        >
                                            {
                                                availableSupplies.map((a, i) => (
                                                    <MenuItem key={i} value={a.id}>{ a.name }</MenuItem>
                                                ))
                                            }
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

                        {
                            !isFetching &&
                            <button type="button" onClick={() => AddToRequest()} disabled={ !supply } className="btn btn-primary elevation-1">
                                <i className='fas fa-plus mr-2'></i> Add
                            </button>
                        }
                    </>
                }
            />
        </>
    )
}

export default AModalChooseSupply;
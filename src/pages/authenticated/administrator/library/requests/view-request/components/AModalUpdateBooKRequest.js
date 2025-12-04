/* global $ */
import { useEffect, useState } from 'react';
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import ModalTemplate from '../../../../../components/ModalTemplate';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';

const AModalUpdateBookRequest = ({ data, id, modalTitle, callbackFunction }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const [showMore, setShowMore] = useState(true);
    const [status, setStatus] = useState('');

    useEffect(() => {
        console.log(data);
        setStatus(data.status);
    }, [data]);

    const handleClose = () => {
        callbackFunction(false);
        setShowMore(true);
        setStatus('');
        $(`#update_book_request_${id}`).modal('hide');
    }

    return (
        <>
            <ModalTemplate 
                id={`update_book_request_${id}`}
                size={'md'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-3 bg-light'}
                body={
                    <>
                        <FormControl fullWidth margin='dense' variant="outlined">
                            <InputLabel id="demo-simple-status">Status <span className='text-danger'>*</span> </InputLabel>
                            <Select
                                required
                                labelId="demo-simple-status"
                                id="demo-simple-select"
                                value={status}
                                label="Status"
                                onChange={(e) => setStatus(e.target.value)}
                            >
                                <MenuItem disabled={ status === "PENDING" } value="PENDING">PENDING</MenuItem>

                                {
                                    ['PENDING'].includes(data.status) &&
                                    <>
                                        <MenuItem disabled={ status === "APPROVED" } value="APPROVED">APPROVE</MenuItem>
                                        <MenuItem disabled={ status === "REJECTED" } value="REJECTED">REJECT</MenuItem>
                                    </>
                                }
                            </Select>
                        </FormControl>        
                    </>
                }
                footer={
                    <button type='button' className='btn btn-default elevation-1 mr-2' onClick={() => handleClose()}>
                        <i className='fas fa-times text-danger mr-2'></i> Close
                    </button>
                }
            />
        </>
    )
}

export default AModalUpdateBookRequest;
/* global $ */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ModalTemplate from '../../../../../components/ModalTemplate';
import useShowSubmitLoader from '../../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../../hooks/useShowToaster';
import useGetToken from '../../../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import { FormControl, InputLabel, OutlinedInput } from '@mui/material';
import useDownloadBlob from '../../../../../../../hooks/useDownloadBlob';

const ModalAddBookCopy = ({ data, modalTitle, id, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const [copies, setCopies] = useState('');
    const { Generate } = useDownloadBlob();

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`add_book_copy_toastt_${id}`);
            setMethod('POSTING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('copies', copies);
            if(data) formData.append('bookId', data);

            const response = await axios.post(`${url}/admin/books/create_book_copies`, formData, {
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setProgress(percent);
                    }
                },
                headers: {
                    Authorization: `Bearer ${token}`
                },
                responseType: 'blob'
            });

            Generate(response.data, 'application/pdf', `BOOK-${id}-COPIES.pdf`);

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage("You've added a book copy.");
        } catch(error) {
            return console.log(error);
            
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
            $(`#add_book_copy_${id}`).modal('hide');
        }
    }


    const handleClose = () => {
        callbackFunction();
        $(`#add_book_copy_${id}`).modal('hide');
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' isLoading={true} />

            <ModalTemplate 
                id={`add_book_copy_${id}`}
                size={'md'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pb-2 pt-2'}
                body={
                    <>
                        <FormControl fullWidth margin='dense' variant="outlined">
                            <InputLabel htmlFor="name">Copies <span className='text-danger'>*</span></InputLabel>
                            <OutlinedInput
                                required
                                value={copies}
                                onChange={(e) => setCopies(e.target.value)}
                                id="name"
                                type="number"
                                label="Copies"
                            />
                        </FormControl>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>       
                        
                        <button type="button" disabled={ !copies } className={`btn btn-primary elevation-1`} onClick={() => ProcessModalFunc()}>
                            <i className='fas fa-save mr-2'></i> Save
                        </button>
                    </>
                }
            />
        </>
    )
}

export default ModalAddBookCopy;
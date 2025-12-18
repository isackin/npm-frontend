/* global $ */
import { useNavigate } from 'react-router-dom';
import useDateFormat from '../../../../../../hooks/useDateFormat';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../../hooks/useGetToken';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import axios from 'axios';
import ModalTemplate from '../../../../components/ModalTemplate';
import { Divider } from '@mui/material';

const AModalViewFinalRequest = ({ data, id, callbackFunction }) => {
    const { formatDateToReadable, countDays } = useDateFormat();
    const { url } = useSystemURLCon();
    console.log(data);
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId, toastStatus } = useShowToaster();

    const SubmitRequest = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`walkin_toast`);
            setMethod('POSTING...');

            const token = getToken('csrf-token');
            const formData = new FormData();

            formData.append('borrower', data.borrower.id);
            formData.append('type', 'WALK-IN');
            formData.append('fromDate', data.from.format('YYYY-MM-DD'));
            formData.append('toDate', data.to.format('YYYY-MM-DD'));
            formData.append('purpose', data.purpose);
            
            data.books.forEach((s, index) => {
                formData.append(`data[${index}][bookId]`, s.book.id)
                formData.append(`data[${index}][preferredBookCopy]`, s.preferredBookCopy)
            });

            const response = await axios.post(`${url}/admin/books/create_walkin_request`, formData, {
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
        } catch (error) {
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
            $(`#request_preview_${id}`).modal('hide');
        }
    }

    const handleClose = () => {
        callbackFunction(false);
        $(`#request_preview_${id}`).modal('hide');
    }

    return (
        <>
            <SubmitLoadingAnim cls='loader' place='IN' />
            <Toast callbackFunction={() => callbackFunction(toastStatus === 'success')} />

            <ModalTemplate 
                id={`request_preview_${id}`}
                size={'md'}
                header={
                    <span className="modal-title">
                        <strong>Request Preview</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-3'}
                body={
                    <>
                        <div className="row">
                            <div className="col-xl-3 text-bold">Borrower:</div>
                            <div className="col-xl-9">
                                {`${data.borrower.fname} ${data.borrower.mname ?? ''} ${data.borrower.lname ?? ''} ${data.borrower.suffix ?? ''}`}
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-xl-3 text-bold">Date Range:</div>
                            <div className="col-xl-9">
                                {`${formatDateToReadable(data.from.format('YYYY-MM-DD'))} to ${formatDateToReadable(data.to.format('YYYY-MM-DD'))} ${countDays(data.from, data.to)}`}
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-xl-3 text-bold">Purpose:</div>
                            <div className="col-xl-9">{ data.purpose }</div>
                        </div>

                        <div className="row mt-3">
                            <div className="col-xl-12">
                                <div className="alert alert-light bg-white mb-0 shadow-sm">
                                    <div className='text-bold mb-1'>Requesting</div>

                                    {
                                        data.books.map((b, i) => (
                                            <>
                                                <div key={i} className={`py-1 ${(i < data.books.length - 1) && 'border-bottom border-light'}`}>
                                                    <div>{ b.book.catalog.title }</div>
                                                    <div><span className="text-muted">Preferred Copy: </span>{ b.preferredBookCopy ?? <span className="text-muted">-- None --</span> }</div>
                                                </div>
                                            </>
                                        ))
                                    }
                                </div>
                            </div>
                        </div>
                    </>
                }
                footer={
                    <>
                        <button type='button' onClick={() => handleClose()} className='btn btn-sm btn-default elevation-1 mr-1'>
                            <i className='fas fa-times text-danger mr-1'></i> Close
                        </button>

                        <button type="button" onClick={() => SubmitRequest()} className={`btn btn-sm btn-primary btn-md elevation-1`}>
                            <i className='fas fa-save mr-1'></i> Save
                        </button>
                    </>
                }
            />
        </>
    )
}

export default AModalViewFinalRequest;
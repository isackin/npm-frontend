/* global $ */

import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useGetToken from "../../../../../hooks/useGetToken";
import useShowSubmitLoader from "../../../../../hooks/useShowSubmitLoader";
import useShowToaster from "../../../../../hooks/useShowToaster";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";

const PaymentModal = ({ id, penalty, callbackFunction }) => {

    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const [loading, setLoading] = useState(true);
    if (!penalty) return null;

    const handleClose = () => {
        if (callbackFunction) callbackFunction();
        $(`#payment_modal_${id}`).modal('hide');
    };

    const amount = Number(penalty.inv_amount || 0);
    const book = penalty.over_due_book && penalty.over_due_book[0] ? penalty.over_due_book[0] : {};

    const ProcessPayment = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`request_book_toast_${id}`);

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('inv_reference_number', Math.random());
            formData.append('inv_id', penalty.inv_id);
            formData.append('inv_trace_number', penalty.inv_trace_number);
            const response = await axios.post(`${url}/invoices/update/penalties`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch (error) {

            if (error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            $(`#payment_modal_${id}`).modal('hide');
            setShowLoader(false);
        }
    }

    return (
        <>
            <Toast callbackFunction={handleClose} />
            <SubmitLoadingAnim cls="loader" />
            <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`payment_modal_${id}`}>
                <div className="modal-dialog">
                    <div className="modal-content rounded">
                        <div className='modal-body px-4 pt-4'>
                            <div className="px-5">
                                <img src="/system-images/nmp-banner.jpg" className="img-fluid" alt="NMP" />
                            </div>

                            <div className="text-center mt-3 text-bold h6">LIBRARY PENALTY PAYMENT</div>

                            <div className='row mt-4'>
                                <div className='col-xl-12 text-left mb-3'>
                                    <div className="row">
                                        <div className='col-6 pb-1 text-bold'>Trace Number: </div>
                                        <div className="col-6">{penalty.inv_trace_number || '--'}</div>
                                    </div>
                                    <div className="row">
                                        <div className='col-6 pb-1 text-bold'>Penalty Type:</div>
                                        <div className="col-6">{book.book_status || '--'}</div>
                                    </div>

                                    <div className="row">
                                        <div className='col-12 pb-1 text-bold'>Details: </div>
                                        <div className="col-12">{penalty.inv_details || 'No details provided.'}</div>
                                    </div>

                                    <div className="alert alert-light m-0 mt-2">
                                        <div className="row text-danger">
                                            <div className='col-4 pb-0'>Total Penalty</div>
                                            <div className="col-6 text-right">
                                                ₱{amount.toLocaleString('en-us', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className='modal-footer py-1'>
                            <button type='button' className='btn btn-default border mr-1' onClick={handleClose}>
                                <i className='fas fa-times text-danger mr-2'></i> Close
                            </button>

                            <button type="button" className='btn btn-primary elevation-1' onClick={() => { ProcessPayment() }}>
                                <div className="d-flex align-items-center">
                                    <span className="material-icons-outlined mr-1" >
                                        credit_card
                                    </span>
                                    <span>Pay Now</span>
                                </div>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default PaymentModal;
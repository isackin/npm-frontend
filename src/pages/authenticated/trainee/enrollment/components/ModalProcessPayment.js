/* global $ */
import axios from 'axios';
import useGetToken from '../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import { useNavigate } from 'react-router-dom';
import useShowToaster from '../../../../../hooks/useShowToaster';
import useDateFormat from '../../../../../hooks/useDateFormat';
import useCountDaysWithoutSunday from '../../../../../hooks/useCountDaysWithoutSunday';
import { useState } from 'react';

const ModalProcessPayment = ({ data, dataReference, callbackFunction, id, from }) => {
    const { formatDateToReadable } = useDateFormat();
    const { countDays } = useCountDaysWithoutSunday();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    let Total = 0;
    

    const Process = async () => {
        try {
            setProgress(0);
            setShowLoader(true);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`process_training_payment_toast_${id}`);

            const token = getToken('csrf-token');
            const formData = new FormData();
            const refNo = Math.random();

            data.forEach((fee, index) => {
                formData.append(`training_id[training_id][${index}]`, fee.selected_course.enrolled_course);
                formData.append(`training_id[invoice_id][${index}]`, fee.invoice_id);
                formData.append(`training_id[ref_Number][${index}]`, refNo);
                formData.append(`training_id[type][${index}]`, 'ONLINE');
                formData.append(`training_id[amount][${index}]`, Total);
            });

            const response = await axios.post(`${url}/enrollment/update_invoice_trainings`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch (error) {
            return
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            $(`#process_training_payment_${id}`).modal('hide');
            setShowLoader(false);
        }
    }

    const handleClose = () => {
        callbackFunction();
        $(`#process_training_payment_${id}`).modal('hide');
    }

    const calculateSubTotal = (dataItem) => {
        // Handle new single fee structure
        if (dataItem.fee?.amount) {
            return Number(dataItem.fee.amount);
        }
        
        // Handle old multiple fees structure
        if (dataItem.fees) {
            return (
                Number(dataItem.fees.training_miscellaneous_fee?.amount || 0) +
                Number(dataItem.fees.training_id_fee?.amount || 0) +
                Number(dataItem.fees.training_fee?.amount || 0) +
                Number(dataItem.fees.training_ctc_fee?.amount || 0) +
                Number(dataItem.fees.training_assessment_fee?.amount || 0)
            );
        }
        
        return 0;
    };

    return (
        <>
            <Toast callbackFunction={() => callbackFunction()} />
            <SubmitLoadingAnim cls='loader'/>

            <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`process_training_payment_${id}`}>
                <div className="modal-dialog">
                    <div className="modal-content rounded-0">
                        <div className='modal-body px-4 pt-4'>
                            <div className="px-5">
                                <img src="/system-images/nmp-banner.jpg" className="img-fluid" />
                            </div>   

                            <div className="text-center mt-3 text-bold h6">TRAINING PAYMENT</div>

                            <div className='row mt-4'>
                                {
                                    data.map((dataItem, index) => {
                                        const subTotal = calculateSubTotal(dataItem);
                                        Total += subTotal;

                                        console.log("Subtotal:", subTotal);
                                        return dataItem ? <>
                                            <div className={`col-xl-12 text-left ${index !== data.length - 1 && 'mb-3'}`}>
                                                <div className="row">
                                                    <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'} text-bold`}>Module</div>
                                                    <div className="col-xl-8">{dataItem.training.course_module} ({dataItem.training.course_acronym})</div>
                                                </div>

                                                <div className="row">
                                                    <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'} text-bold`}>Mod Code</div>
                                                    <div className="col-xl-8">{dataItem.training.course_id}</div>
                                                </div>

                                                <div className="row">
                                                    <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'} text-bold`}>Description</div>
                                                    <div className="col-xl-8">{dataItem.training.course_compendium}</div>
                                                </div>

                                                <div className="row">
                                                    <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'} text-bold`}>Training Type</div>
                                                    <div className="col-xl-8">{dataItem.training.course_module_type}</div>
                                                </div>

                                                <div className="row">
                                                    <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'} text-bold`}>Schedule</div>
                                                    <div className="col-xl-8">
                                                        {formatDateToReadable(dataItem.schedules.schedule_from)} to {formatDateToReadable(dataItem.schedules.schedule_to)} ({ countDays(dataItem.schedules.schedule_from, dataItem.schedules.schedule_to)} days)
                                                    </div>
                                                </div>

                                                <div className="alert alert-light m-0 mt-2">
                                                    {/* New single fee structure */}
                                                    {dataItem.fee ? (
                                                        <div className="row text-muted">
                                                            <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'}`}>
                                                                {dataItem.fee.name}
                                                                {dataItem.fee.category_name && (
                                                                    <small className="d-block" style={{fontSize: '11px'}}>
                                                                        ({dataItem.fee.category_name})
                                                                    </small>
                                                                )}
                                                            </div>
                                                            <div className="col-xl-8 text-right">
                                                                {Number(dataItem.fee.amount) === 0 ? "FREE"
                                                                : Number(dataItem.fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        /* Old multiple fees structure */
                                                        <>
                                                            <div className="row text-muted">
                                                                <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'}`}>Course Fee</div>
                                                                <div className="col-xl-8 text-right">
                                                                    {Number(dataItem.fees.training_fee.amount) === 0 ? "FREE"
                                                                    : Number(dataItem.fees.training_fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                            </div>

                                                            <div className="row text-muted">
                                                                <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'}`}>Miscellaneous Fee</div>
                                                                <div className="col-xl-8 text-right">{Number(dataItem.fees.training_miscellaneous_fee.amount) === 0 ? "FREE"
                                                                    : Number(dataItem.fees.training_miscellaneous_fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                            </div>

                                                            <div className="row text-muted">
                                                                <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'}`}>ID Fee</div>
                                                                <div className="col-xl-8 text-right">{Number(dataItem.fees.training_id_fee.amount) === 0 ? "FREE"
                                                                    : Number(dataItem.fees.training_id_fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                            </div>

                                                            <div className="row text-muted">
                                                                <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'}`}>Assessment Fee</div>
                                                                <div className="col-xl-8 text-right">{Number(dataItem.fees.training_assessment_fee.amount) === 0 ? "FREE"
                                                                    : Number(dataItem.fees.training_assessment_fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                            </div>

                                                            <div className="row text-muted">
                                                                <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'}`}>CTC Fee</div>
                                                                <div className="col-xl-8 text-right">{Number(dataItem.fees.training_ctc_fee.amount) === 0 ? "FREE"
                                                                    : Number(dataItem.fees.training_ctc_fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                            </div>
                                                        </>
                                                    )}

                                                    <div className="row text-danger">
                                                        <div className={`col-xl-4 pb-0`}>Sub-Total</div>
                                                        <div className="col-xl-8 text-right">₱{Number(subTotal) === 0 ? "FREE"
                                                            : Number(subTotal).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </> : <></>;
                                    })
                                }
                            </div>

                            <div className="row pb-1 mt-3" style={{ fontSize: '17px' }}>
                                <div className="col-xl-4">GRAND TOTAL</div>
                                <div className="col-xl-8 text-bold text-right">₱{Number(Total).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                            </div>
                        </div>

                        <div className='modal-footer py-1'>
                            <button type='button' className='btn btn-default border mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-2'></i> Close
                            </button>

                            <button type="button" onClick={() => Process()} className={`btn btn-primary elevation-1`}>
                                <i className='fas fa-save mr-2'></i> Proceed
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ModalProcessPayment;

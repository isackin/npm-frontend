/* global $ */
import axios from 'axios';
import useGetToken from '../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import { useNavigate } from 'react-router-dom';
import useShowToaster from '../../../../../hooks/useShowToaster';
import useDateFormat from '../../../../../hooks/useDateFormat';
import useCountDaysWithoutSunday from '../../../../../hooks/useCountDaysWithoutSunday';

const ModalProcessPayment = ({ data, dataReference, callbackFunction, id, from }) => {
    const { formatDateToReadable } = useDateFormat();
    const { countDays } = useCountDaysWithoutSunday();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    let total = 0;
    let subTotals = [];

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
                formData.append(`training_id[training_id][${index}]`, fee);
                formData.append(`training_id[invoice_id][${index}]`, dataReference.find((d) => d.id === fee).invoice.id);
                formData.append(`training_id[ref_Number][${index}]`, refNo);
                formData.append(`training_id[type][${index}]`, 'ONLINE');
                formData.append(`training_id[amount][${index}]`, subTotals[index]);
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

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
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
                                    data.map((d, index) => {
                                        const training = dataReference.find((dr) => dr.id === d);
                                        const subTotal = training && (Number(training.training.training_miscellaneous_fee.amount) +
                                                         Number(training.training.training_id_fee_id.amount) +
                                                         Number(training.training.training_id_fee.amount) +
                                                         Number(training.training.training_ctc_fee.amount) +
                                                         Number(training.training.training_assessment_fee.amount));
                                        total += subTotal;
                                        subTotals.push(training && subTotal);

                                        return training ? <>
                                            <div className={`col-xl-12 text-left ${index !== data.length - 1 && 'mb-3'}`}>
                                                <div className="row">
                                                    <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'} text-bold`}>Module</div>
                                                    <div className="col-xl-8">{training.training.module.name} ({training.training.module.acronym})</div>
                                                </div>

                                                <div className="row">
                                                    <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'} text-bold`}>Mod Code</div>
                                                    <div className="col-xl-8">{training.training.module.id}</div>
                                                </div>

                                                <div className="row">
                                                    <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'} text-bold`}>Description</div>
                                                    <div className="col-xl-8">{training.training.module.compendium}</div>
                                                </div>

                                                <div className="row">
                                                    <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'} text-bold`}>Training Type</div>
                                                    <div className="col-xl-8">{training.training.module_type.name}</div>
                                                </div>

                                                <div className="row">
                                                    <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'} text-bold`}>Schedule</div>
                                                    <div className="col-xl-8">
                                                        {formatDateToReadable(training.training_schedule.training_schedule_from)} to {formatDateToReadable(training.training_schedule.training_schedule_to)} ({ countDays(training.training_schedule.training_schedule_from, training.training_schedule.training_schedule_to)} days)
                                                    </div>
                                                </div>

                                                <div className="alert alert-light m-0 mt-2">
                                                    <div className="row text-muted">
                                                        <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'}`}>Course Fee</div>
                                                        <div className="col-xl-8 text-right">{Number(training.training.training_id_fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                    </div>

                                                    <div className="row text-muted">
                                                        <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'}`}>Miscellaneous Fee</div>
                                                        <div className="col-xl-8 text-right">{Number(training.training.training_miscellaneous_fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                    </div>

                                                    <div className="row text-muted">
                                                        <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'}`}>ID Fee</div>
                                                        <div className="col-xl-8 text-right">{Number(training.training.training_id_fee_id.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                    </div>

                                                    <div className="row text-muted">
                                                        <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'}`}>Assessment Fee</div>
                                                        <div className="col-xl-8 text-right">{Number(training.training.training_assessment_fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                    </div>

                                                    <div className="row text-muted">
                                                        <div className={`col-xl-4 ${from === "BATCH" ? 'pb-0' : 'pb-1'}`}>CTC Fee</div>
                                                        <div className="col-xl-8 text-right">{Number(training.training.training_ctc_fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                    </div>

                                                    <div className="row text-danger">
                                                        <div className={`col-xl-4 pb-0`}>Sub-Total</div>
                                                        <div className="col-xl-8 text-right">₱{Number(subTotal).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </> : <></>;
                                    })
                                }
                            </div>

                            <div className="row pb-1 mt-3" style={{ fontSize: '17px' }}>
                                <div className="col-xl-4">GRAND TOTAL</div>
                                <div className="col-xl-8 text-bold text-right">₱{Number(total).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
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

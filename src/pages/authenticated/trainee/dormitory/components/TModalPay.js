/* global $ */
import { Box, FormControl, InputLabel, OutlinedInput, Radio } from '@mui/material';
import { useEffect, useState } from 'react';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../hooks/useShowToaster';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../hooks/useGetToken';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import ModalTemplate from './../../../components/ModalTemplate';

const TModalPay = ({ id, data, isModalOpen, dataRef, callbackFunction, from }) => {
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const [radioIndex, setRadioIndex] = useState(0);
    const [days, setDays] = useState('');

    useEffect(() => {
        if(days === '') {
            setDays(data.invoice_balance === null 
                ? data.invoice_completedays
                : Number(data.invoice_completedays) - Number(data.invoice_days)
            );
        }
    }, [isModalOpen]);

    const handleClose = () => {
        callbackFunction(false);
        setDays('');
        $(`#pay_modal_${id}`).modal('hide');
    }

    const SubmitPayment = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`pay_modal_toast_${id}`);

            const token = getToken('csrf-token');
            const formData = new FormData();

            formData.append('id', data.id);
            formData.append('total_cost', Number(days) * dataRef.dormitory_room.room_cost);
            formData.append('ref_number', Math.random(8));
            formData.append('number_of_days_to_pay', days);
            formData.append('payment_type', 'ONLINE');
            formData.append('httpMethod', data.invoice_days === null ? 'UPDATE' : 'POST');

            const response = await axios.post(`${url}/dormitories/dormitory_payment_request`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch (error){
            // return console.log("error.response: .... ", error);
            
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            setDays('');
            setShowLoader(false);
            $(`#pay_modal_${id}`).modal('hide');
        }
    };

    return (
        <>
            <Toast callbackFunction={() => handleClose()}/>
            <SubmitLoadingAnim cls="loader" />
            <ModalTemplate
                id={`pay_modal_${id}`}
                size={'md'}
                bodyClassName={'px-4'}
                header={
                    <div className="text-bold">Review Payment Details</div>
                }
                body={
                    <>
                    <div className='row'>
                                <div className='col-xl-9 text-bold'>Room Cost</div>
                                <div className='col-xl-3 text-right'>₱{ dataRef.dormitory_room.room_cost }</div>
                            </div>

                            <Box component="section" className='py-2 px-4 mt-3' sx={{ 
                                border: `1px dashed ${radioIndex === 0 ? '#aaaaaa' : '#ddd'}`, 
                                background: radioIndex === 0 ? '#fffaaa' : '#fff'
                            }}>
                                <div className='row'>
                                    <div className='col-2'>
                                        <Radio onChange={() => {
                                            setDays(data.invoice_balance === null ? data.invoice_completedays : Number(data.invoice_completedays) - Number(data.invoice_days));
                                            setRadioIndex(0);
                                        }} checked={radioIndex === 0} />
                                    </div>

                                    <div className='col-10 pt-1'>
                                        <div className={`text-bold ${from === "TABLE" && 'mb-1'}`}>Full Payment</div>
                                        <div>
                                            { 
                                                data.invoice_balance === null ? data.invoice_completedays : Number(data.invoice_completedays) - Number(data.invoice_days)
                                            } days
                                        </div>
                                    </div>
                                </div>
                            </Box>

                            <Box component="section" className='py-1 px-4' sx={{ 
                                border: `1px dashed ${radioIndex === 1 ? '#aaaaaa' : '#ddd'}`, 
                                background: radioIndex === 1 ? '#fffaaa' : '#fff'
                            }}>
                                <div className='row'>
                                    <div className='col-2'>
                                        <Radio onChange={() => {
                                            setRadioIndex(1);
                                        }} checked={radioIndex === 1} />
                                    </div>

                                    <div className='col-10' style={{ paddingTop: from === "TABLE" ? '11px' : '7px' }}>
                                        <div className='text-bold'>Partial Payment</div>
                                        {
                                            radioIndex === 1 &&
                                            <div>
                                                <FormControl margin='dense' size='small' variant="outlined" className='bg-light'>
                                                    <InputLabel htmlFor={`days_${id}`}>Days { radioIndex === 1 && <span className='text-danger'>*</span>}</InputLabel>
                                                    <OutlinedInput
                                                        required={radioIndex === 1}
                                                        value={days}
                                                        onChange={(e) => setDays(e.target.value > 0 && e.target.value <= (Number(data.invoice_completedays) - Number(data.invoice_days)) ? e.target.value : '')}
                                                        id={`days_${id}`}
                                                        type="number"
                                                        label="Days"
                                                    />
                                                </FormControl>
                                            </div>
                                        }
                                    </div>
                                </div>
                            </Box>

                            <div className="alert alert-light m-0 mt-2 py-4">
                                <div className="row">
                                    <div className="col-xl-4 text-bold">Total</div>
                                    <div className="col-xl-8 text-bold text-right" style={{ fontSize: "30px" }}>₱{
                                        Number (Number(days) * dataRef.dormitory_room.room_cost).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                    }</div>
                                </div>
                            </div>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-2'></i> Close
                            </button>
                                    
                            <button type="button" disabled={!days} onClick={() => SubmitPayment()} className="btn btn-primary elevation-1">
                                Confirm Payment
                            </button>
                    </>
                }
            />
            {/* <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`pay_modal_${id}`}>
                <div className="modal-dialog modal-md">
                    <div className="modal-content text-dark rounded-0">
                        <div className="modal-header text-bold">Review Payment Details</div>
                        <div className="modal-body px-4">    
                            <div className='row'>
                                <div className='col-xl-9 text-bold'>Room Cost</div>
                                <div className='col-xl-3 text-right'>₱{ dataRef.dormitory_room.room_cost }</div>
                            </div>

                            <Box component="section" className='py-2 px-4 mt-3' sx={{ 
                                border: `1px dashed ${radioIndex === 0 ? '#aaaaaa' : '#ddd'}`, 
                                background: radioIndex === 0 ? '#fffaaa' : '#fff'
                            }}>
                                <div className='row'>
                                    <div className='col-2'>
                                        <Radio onChange={() => {
                                            setDays(data.invoice_balance === null ? data.invoice_completedays : Number(data.invoice_completedays) - Number(data.invoice_days));
                                            setRadioIndex(0);
                                        }} checked={radioIndex === 0} />
                                    </div>

                                    <div className='col-10 pt-1'>
                                        <div className={`text-bold ${from === "TABLE" && 'mb-1'}`}>Full Payment</div>
                                        <div>
                                            { 
                                                data.invoice_balance === null ? data.invoice_completedays : Number(data.invoice_completedays) - Number(data.invoice_days)
                                            } days
                                        </div>
                                    </div>
                                </div>
                            </Box>

                            <Box component="section" className='py-1 px-4' sx={{ 
                                border: `1px dashed ${radioIndex === 1 ? '#aaaaaa' : '#ddd'}`, 
                                background: radioIndex === 1 ? '#fffaaa' : '#fff'
                            }}>
                                <div className='row'>
                                    <div className='col-2'>
                                        <Radio onChange={() => {
                                            setRadioIndex(1);
                                        }} checked={radioIndex === 1} />
                                    </div>

                                    <div className='col-10' style={{ paddingTop: from === "TABLE" ? '11px' : '7px' }}>
                                        <div className='text-bold'>Partial Payment</div>
                                        {
                                            radioIndex === 1 &&
                                            <div>
                                                <FormControl margin='dense' size='small' variant="outlined" className='bg-light'>
                                                    <InputLabel htmlFor={`days_${id}`}>Days { radioIndex === 1 && <span className='text-danger'>*</span>}</InputLabel>
                                                    <OutlinedInput
                                                        required={radioIndex === 1}
                                                        value={days}
                                                        onChange={(e) => setDays(e.target.value > 0 && e.target.value <= (Number(data.invoice_completedays) - Number(data.invoice_days)) ? e.target.value : '')}
                                                        id={`days_${id}`}
                                                        type="number"
                                                        label="Days"
                                                    />
                                                </FormControl>
                                            </div>
                                        }
                                    </div>
                                </div>
                            </Box>

                            <div className="alert alert-light m-0 mt-2 py-4">
                                <div className="row">
                                    <div className="col-xl-4 text-bold">Total</div>
                                    <div className="col-xl-8 text-bold text-right" style={{ fontSize: "30px" }}>₱{
                                        Number (Number(days) * dataRef.dormitory_room.room_cost).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                    }</div>
                                </div>
                            </div>
                        </div>

                        <div className='modal-footer py-1'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-2'></i> Close
                            </button>
                                    
                            <button type="button" disabled={!days} onClick={() => SubmitPayment()} className="btn btn-primary elevation-1">
                                Confirm Payment
                            </button>
                        </div>
                    </div>
                </div>
            </div> */}
        </>
    )
}

export default TModalPay;
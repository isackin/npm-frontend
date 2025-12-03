/* global $ */
import useDateFormat from "../../../../../hooks/useDateFormat";
import ModalTemplate from './../../../components/ModalTemplate';

const TShowBillingStatement = ({ id, data, modalTitle, callbackFunction }) => {
    const { formatDateToReadable } = useDateFormat();

    const handleClose = () => {
        callbackFunction(false);
        $(`#por_${id}`).modal('hide');
    }
    
    return (
        <>
        <ModalTemplate
                id={`por_${id}`}
                size={'md'}
                bodyClassName={'px-4 pt-4'}
                body={
                    <>
                        <div className="px-5">
                                <img src="/system-images/nmp-banner.jpg" className="img-fluid" />
                            </div>   

                            <div className="text-center my-3 text-bold h6">TRANSACTION RECEIPT</div>

                            <div className="row pb-1">
                                <div className="col-4 text-bold">Trace Number</div>
                                <div className="col-8">{data.trace_number}</div>
                            </div>

                            {
                                data.payment_type === "ONLINE" && <div className="row pb-1">
                                    <div className="col-4 text-bold">Reference Number</div>
                                    <div className="col-8">{data.invoice_reference}</div>
                                </div>
                            }

                            <div className="row pb-1">
                                <div className="col-4 text-bold">Payment Type</div>
                                <div className="col-8">{data.payment_type}</div>
                            </div>

                            <div className="row pb-1">
                                <div className="col-4 text-bold">Date of Payment</div>
                                <div className="col-8">{formatDateToReadable(data.created_at, true)}</div>
                            </div>
                    
                            <div className="alert alert-light m-0 mt-3">
                                <div className="row pb-1 text-muted">
                                    <div className="col-xl-4">Days</div>
                                    <div className="col-xl-8 text-right">{data.invoice_days}</div>
                                </div>

                                <div className="row pb-1 text-muted text-bold">
                                    <div className="col-xl-4">Total Amount</div>
                                    <div className="col-xl-8 text-right">₱{Number(data.invoice_amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                </div>
                            </div>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-1'></i> Close
                            </button>
                    </>
                }
            />
            {/* <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`por_${id}`}>
                <div className="modal-dialog modal-md">
                    <div className="modal-content shadow">
                        <div className="modal-body px-4 pt-4">
                            <div className="px-5">
                                <img src="/system-images/nmp-banner.jpg" className="img-fluid" />
                            </div>   

                            <div className="text-center my-3 text-bold h6">TRANSACTION RECEIPT</div>

                            <div className="row pb-1">
                                <div className="col-4 text-bold">Trace Number</div>
                                <div className="col-8">{data.trace_number}</div>
                            </div>

                            {
                                data.payment_type === "ONLINE" && <div className="row pb-1">
                                    <div className="col-4 text-bold">Reference Number</div>
                                    <div className="col-8">{data.invoice_reference}</div>
                                </div>
                            }

                            <div className="row pb-1">
                                <div className="col-4 text-bold">Payment Type</div>
                                <div className="col-8">{data.payment_type}</div>
                            </div>

                            <div className="row pb-1">
                                <div className="col-4 text-bold">Date of Payment</div>
                                <div className="col-8">{formatDateToReadable(data.created_at, true)}</div>
                            </div>
                    
                            <div className="alert alert-light m-0 mt-3">
                                <div className="row pb-1 text-muted">
                                    <div className="col-xl-4">Days</div>
                                    <div className="col-xl-8 text-right">{data.invoice_days}</div>
                                </div>

                                <div className="row pb-1 text-muted text-bold">
                                    <div className="col-xl-4">Total Amount</div>
                                    <div className="col-xl-8 text-right">₱{Number(data.invoice_amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                </div>
                            </div>
                        </div>

                        <div className='modal-footer StyledReceipt py-1'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-1'></i> Close
                            </button>
                        </div>
                    </div>
                </div>
            </div> */}
        </>
    )
}

export default TShowBillingStatement;
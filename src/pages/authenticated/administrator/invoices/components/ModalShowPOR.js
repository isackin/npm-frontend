import useCountDaysWithoutSunday from "../../../../../hooks/useCountDaysWithoutSunday";
import useDateFormat from "../../../../../hooks/useDateFormat";
import ModalTemplate from "../../../components/ModalTemplate";

/* global $ */
const ModalShowPOR = ({ id, data, modalTitle, callbackFunction }) => {
    const { formatDateToReadable } = useDateFormat();
    const { countDays } = useCountDaysWithoutSunday();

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

                        <div className="text-center mt-3 text-bold h6">TRANSACTION RECEIPT</div>

                        <div className="row mt-4">
                            <div className="col-4 text-bold">Name</div>
                            <div className="col-8">{data.trainee.fname} {data.trainee.mname ?? ''} {data.trainee.lname} {data.trainee.suffix ?? ''}</div>
                        </div>

                        <div className="row">
                            <div className="col-4 text-bold">Trace Number</div>
                            <div className="col-8">{data.traceNumber}</div>
                        </div>

                        {
                            data.type === "ONLINE" && <div className="row">
                                <div className="col-4 text-bold">Reference Number</div>
                                <div className="col-8">{data.refNumber}</div>
                            </div>
                        }

                        <div className="row">
                            <div className="col-4 text-bold">Payment Type</div>
                            <div className="col-8">{data.type}</div>
                        </div>
                        
                        <hr style={{ borderStyle: 'dashed' }} />

                        <div className="row mt-3">
                        {
                                data.invoices.map((invoice, index) => (
                                    <div className={`col-xl-12 text-left ${index !== data.invoices.length - 1 && 'mb-3'}`}>
                                        {
                                            data.for === "EI" 
                                                ? <>
                                                    <div className="row pb-1">
                                                        <div className="col-xl-4 text-bold">Module</div>
                                                        <div className="col-xl-8">{invoice.invoice.training.training.module.name} ({invoice.invoice.training.training.module.acronym})</div>
                                                    </div>

                                                    <div className="row pb-1">
                                                        <div className="col-xl-4 text-bold">Mod Code</div>
                                                        <div className="col-xl-8">{invoice.invoice.training.training.module.id}</div>
                                                    </div>

                                                    <div className="row pb-1">
                                                        <div className="col-xl-4 text-bold">Description</div>
                                                        <div className="col-xl-8">{invoice.invoice.training.training.module.compendium}</div>
                                                    </div>

                                                    <div className="row pb-1">
                                                        <div className="col-xl-4 text-bold">Training Type</div>
                                                        <div className="col-xl-8">{invoice.invoice.training.training.module_type.name}</div>
                                                    </div>

                                                    <div className="row pb-1">
                                                        <div className="col-xl-4 text-bold">Schedule</div>
                                                        <div className="col-xl-8">
                                                            {formatDateToReadable(invoice.invoice.training.training_schedule.training_schedule_from)} to {formatDateToReadable(invoice.invoice.training.training_schedule.training_schedule_to)} ({ countDays(invoice.invoice.training.training_schedule.training_schedule_from, invoice.invoice.training.training_schedule.training_schedule_to)} days)
                                                        </div>
                                                    </div>

                                                    <div className="alert alert-light m-0 mt-2">
                                                        {
                                                            invoice.invoice.training && 
                                                            <>
                                                                <div className="row pb-1 text-muted">
                                                                    <div className="col-xl-4">Course Fee</div>
                                                                    <div className="col-xl-8 text-right">{Number(invoice.invoice.training.training.training_id_fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                                </div>

                                                                <div className="row pb-1 text-muted">
                                                                    <div className="col-xl-4">Miscellaneous Fee</div>
                                                                    <div className="col-xl-8 text-right">{Number(invoice.invoice.training.training.training_miscellaneous_fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                                </div>

                                                                <div className="row pb-1 text-muted">
                                                                    <div className="col-xl-4">ID Fee</div>
                                                                    <div className="col-xl-8 text-right">{Number(invoice.invoice.training.training.training_id_fee_id.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                                </div>

                                                                <div className="row pb-1 text-muted">
                                                                    <div className="col-xl-4">Assessment Fee</div>
                                                                    <div className="col-xl-8 text-right">{Number(invoice.invoice.training.training.training_assessment_fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                                </div>

                                                                <div className="row pb-1 text-muted">
                                                                    <div className="col-xl-4">CTC Fee</div>
                                                                    <div className="col-xl-8 text-right">{Number(invoice.invoice.training.training.training_ctc_fee.amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                                </div>
                                                            </>
                                                            
                                                        }

                                                        <div className="row pb-1 text-danger">
                                                            <div className="col-xl-4">Sub-Total</div>
                                                            <div className="col-xl-8 text-right">₱{Number(invoice.invoice.invoice_amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                        </div>
                                                    </div>
                                                </> : <>
                                                    <div className="row pb-1">
                                                        <div className="col-xl-4 text-bold">Room</div>
                                                        <div className="col-xl-8">{invoice.invoice.room.room_name}</div>
                                                    </div>

                                                    <div className="row pb-1">
                                                        <div className="col-xl-4 text-bold">Room Details</div>
                                                        <div className="col-xl-8">{invoice.invoice.room.room_description}</div>
                                                    </div>

                                                    <div className="row pb-1">
                                                        <div className="col-xl-4 text-bold">Type</div>
                                                        <div className="col-xl-8">{invoice.invoice.room.room_type}</div>
                                                    </div>

                                                    <div className="row pb-1">
                                                        <div className="col-xl-4 text-bold">For</div>
                                                        <div className="col-xl-8">{invoice.invoice.room.room_for_type}</div>
                                                    </div>

                                                    <div className="row pb-1">
                                                        <div className="col-xl-4 text-bold">Daily Cost</div>
                                                        <div className="col-xl-8">{invoice.invoice.room.room_cost}</div>
                                                    </div>

                                                    <div className="row pb-1">
                                                        <div className="col-xl-4 text-bold">Date Range</div>
                                                        <div className="col-xl-8">
                                                            {formatDateToReadable(invoice.invoice.tenant.tenant_from_date)} to {formatDateToReadable(invoice.invoice.tenant.tenant_to_date)} ({ countDays(invoice.invoice.tenant.tenant_from_date, invoice.invoice.tenant.tenant_to_date, []) - 1} days)
                                                        </div>
                                                    </div>

                                                    <div className="alert alert-light m-0 mt-2">
                                                        <div className="row pb-1 text-muted">
                                                            <div className="col-xl-4">Paid Amount</div>
                                                            <div className="col-xl-8 text-right">{Number(invoice.invoice.invoice_amount).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })} (for {invoice.invoice.invoice_days ?? 0} days)</div>
                                                        </div>

                                                        <div className="row text-muted">
                                                            <div className="col-xl-4 text-danger">Balance</div>
                                                            <div className="col-xl-8 text-danger text-right">{Number(invoice.invoice.invoice_balance).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                        </div>
                                                    </div>
                                                </>
                                        }
                                    </div>
                                ))
                        }
                        </div>

                        <div className="row pb-1 mt-3" style={{ fontSize: '17px' }}>
                            <div className="col-xl-4">GRAND TOTAL</div>
                            <div className="col-xl-8 text-bold text-right">₱{Number(data.sum).toLocaleString('en-us', { currency: 'USA', minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        </div>
                    </>
                }
                footerClassName={'StyledReceipt py-1'}
                footer={
                    <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                        <i className='fas fa-times text-danger mr-1'></i> Close
                    </button>
                }
            />
        </>
    )
}

export default ModalShowPOR;
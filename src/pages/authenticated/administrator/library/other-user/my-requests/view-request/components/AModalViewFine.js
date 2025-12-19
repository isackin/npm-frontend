/* global $ */
import ModalTemplate from "../../../../../../components/ModalTemplate";
import usePayNow from "../../../../../../../../hooks/usePayNow";

const AModalViewFine = ({ data, id, callbackFunction }) => {
    const { Pay } = usePayNow();

    console.log(data);
    

    const handleClose = () => {
        callbackFunction(false);
        $(`#view_fine_${id}`).modal('hide');
    }

    const PayNow = async () => {
        await Pay(data.amount, `http://localhost:3000/welcome/admin/library/my-requests/view/${data.book_res.trace_number}`);
    }

    return (
        <>
            <ModalTemplate 
                id={`view_fine_${id}`}
                size={'md'}
                bodyClassName={'px-4 pt-4'}
                body={
                    <>
                        <div className="px-5">
                            <img src="/system-images/nmp-banner.jpg" className="img-fluid" />
                        </div>   

                        <div className="text-center mt-3 text-bold h6">BOOK RESERVATION FINE</div>
                        
                        <div className="row mt-4">
                            <div className="col-4 text-bold">Trace Number</div>
                            <div className="col-8">{data.trace_number}</div>
                        </div>

                        <div className="row">
                            <div className="col-4 text-bold">Status</div>
                            <div className="col-8">{data.status}</div>
                        </div>

                        {
                            data.reference_number && 
                            <>
                                <div className="row">
                                    <div className="col-4 text-bold">Type</div>
                                    <div className="col-8">{data.payment_type}</div>
                                </div>

                                <div className="row">
                                    <div className="col-4 text-bold">Reference Number</div>
                                    <div className="col-8">{data.reference_number}</div>
                                </div>
                            </>
                        }

                        <div className="row">
                            <div className="col-4 text-bold">Amount</div>
                            <div className="col-8">₱{ Number(data.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }</div>
                        </div>

                        <div className="row">
                            <div className="col-4 text-bold">Details</div>
                            <div className="col-8">{data.details}</div>
                        </div>

                        <div className="row mt-3">
                            <div className="col-xl-12">
                                <div className="alert alert-light bg-white mb-0 shadow-sm">
                                    <div className='text-bold mb-1'>For</div>

                                    {
                                        data.selected_books.map((b, i) => (
                                            <>
                                                <div key={i} className={`py-1 ${(i < data.selected_books.length - 1) && 'border-bottom border-light'}`}>
                                                    <div>{ b.book_reservation.books.catalog.title }</div>
                                                    <div>
                                                        <span className="text-muted">
                                                            { !b.book_reservation.books.pdf_copy && b.book_reservation.book.unique_identifier }
                                                        </span>
                                                    </div>

                                                    <div className="w-100 text-bold d-flex align-items-center text-muted">
                                                        <img className='mr-2' src='/system-images/15d4793a-150f-47e0-9a61-b8d0557d7ae5_removalai_preview.png' height={20} style={{ 
                                                            transform: 'rotate(-5deg)',
                                                            opacity: '0.5'
                                                        }} /> 
                                                        <span className='mt-2'>{ b.remarks }</span>
                                                    </div>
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
                        <button type='button' className='btn btn-sm btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-1'></i> Close
                        </button>

                        {
                            data.status === "PENDING" &&
                            <button type='button' className='btn btn-sm btn-primary elevation-1 mr-1' onClick={() => PayNow()}>
                                <i className='fas fa-credit-card mr-1'></i> Pay
                            </button>
                        }
                    </>
                }
            />
        </>
    )
}

export default AModalViewFine;
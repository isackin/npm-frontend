/* global $ */
import { useRef } from 'react';
import ModalTemplate from '../../../../../components/ModalTemplate';
import { QRCodeSVG } from 'qrcode.react';
import { useReactToPrint } from "react-to-print";
import './ModalViewBookCopyQr.css';
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';

const ModalViewBookCopyQr = ({ data, modalTitle, id, callbackFunction }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const qrCodeRef = useRef(null);

    const handlePrint = useReactToPrint({
        documentTitle: 'Title',
        contentRef: qrCodeRef,
    });

    const handleClose = () => {
        callbackFunction();
        $(`#view_book_copy_qr_${id}`).modal('hide');
    }

    return (
        <>
            <ModalTemplate 
                id={`view_book_copy_qr_${id}`}
                size={'md'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={' text-center bg-light'}
                body={
                    <>
                        <div ref={qrCodeRef} className="print-container" style={{ padding: '10px' }}>
                            <img src={`${urlWithoutToken}/qr/book/${data.qr}`} className='img-fluid' />
                        </div>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>   

                        <button type='button' className='btn btn-primary elevation-1' onClick={() => handlePrint()}>
                            <i className='fas fa-print mr-2'></i> Print
                        </button>   
                    </>
                }
            />
        </>
    )
}

export default ModalViewBookCopyQr;
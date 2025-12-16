/* global $ */
import { useRef } from 'react';
import ModalTemplate from '../../../../../components/ModalTemplate';
import { QRCodeCanvas } from 'qrcode.react';

const ModalViewBookCopyQr = ({ data, modalTitle, id, callbackFunction }) => {
    const qrCodeRef = useRef(null);

    console.log(data);
    

    const downloadQRCode = () => {
        const canvas = qrCodeRef.current?.querySelector('canvas');
        if (canvas) {
            const image = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = image;
            link.download = `${data.unique_identifier}-qrcode.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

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
                        <div ref={qrCodeRef}>
                            <QRCodeCanvas value={data.unique_identifier} size={300} marginSize={3} />
                        </div>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>   

                        <button type='button' className='btn btn-primary elevation-1' onClick={() => downloadQRCode()}>
                            <i className='fas fa-download mr-2'></i> Download
                        </button>   
                    </>
                }
            />
        </>
    )
}

export default ModalViewBookCopyQr;
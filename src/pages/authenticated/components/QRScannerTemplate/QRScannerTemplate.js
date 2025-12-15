/* global $ */
import { useState } from 'react';
import ModalTemplate from '../ModalTemplate';
import { Scanner } from '@yudiel/react-qr-scanner';

const QRScannerTemplate = ({ callbackFunction, id }) => {
    const [paused, setIsPaused] = useState(false);

    const handleScan = (detectedCodes) => {
        detectedCodes.forEach(code => {
            setIsPaused(true);
            callbackFunction(code.rawValue);
            return $(`#qr_code_scanner_${id}`).modal('hide');
        });
    };

    const handleClose = () => {
        setIsPaused(true);
        callbackFunction(false);
        $(`#qr_code_scanner_${id}`).modal('hide');
    }

    return (
        <>
            <ModalTemplate 
                id={`qr_code_scanner_${id}`}
                size={'md'}
                header={
                    <span className="modal-title">
                        <strong>QR Code Scanner</strong>
                    </span>
                }
                bodyClassName={'pt-3 px-4'}
                body={
                    <>
                        <Scanner
                            onScan={handleScan}
                            onError={(error) => {}}
                            paused={paused}
                            components={{
                                torch: true,
                                zoom: true,
                                finder: true
                            }}
                        />
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>    
                    </>
                }
            />
        </>
    )
}

export default QRScannerTemplate;
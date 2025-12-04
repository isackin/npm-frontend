/* global $ */
import { useState } from 'react';
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import ModalTemplate from '../../../../../components/ModalTemplate';

const AModalUpdateBookRequest = ({ data, id, modalTitle, callbackFunction }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const [showMore, setShowMore] = useState(true);

    const handleClose = () => {
        callbackFunction(false);
        setShowMore(true);
        $(`#update_book_request_${id}`).modal('hide');
    }

    return (
        <>
            <ModalTemplate 
                id={`update_book_request_${id}`}
                size={'lg'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-3 bg-light'}
                body={
                    <>
                    
                    </>
                }
                footer={
                    <button type='button' className='btn btn-default elevation-1 mr-2' onClick={() => handleClose()}>
                        <i className='fas fa-times text-danger mr-2'></i> Close
                    </button>
                }
            />
        </>
    )
}

export default AModalUpdateBookRequest;
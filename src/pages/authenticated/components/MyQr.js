/* global $ */
import useSystemURLCon from '../../../hooks/useSystemURLCon';
import ModalTemplate from './ModalTemplate';

const MyQr = ({ data, id, callbackFunction }) => {
    const { urlWithoutToken } = useSystemURLCon();

    const handleClose = () => {
        callbackFunction();
        $(`#my_qr_${id}`).modal('hide');
    }

    return (
        <>
            <ModalTemplate 
                id={`my_qr_${id}`}
                size={'md'}
                header={<strong className='small text-bold'>My Qr</strong>}
                body={
                    <div className='text-center mb-2'>
                        <img src={`${urlWithoutToken}/qr/user/${data}`} className='img-fluid'/>
                    </div>
                }
                footer={
                    <button className='btn btn-default elevation-1 btn-sm' onClick={() => handleClose()}>
                        <i className='fas fa-times text-danger mr-1'></i> CLOSE
                    </button>
                }
            />
        </>
    )
}

export default MyQr;
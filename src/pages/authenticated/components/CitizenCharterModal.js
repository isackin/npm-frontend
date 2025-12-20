/* global $ */
import ModalTemplate from './ModalTemplate';

const CitizenCharterModal = ({ id, callbackFunction }) => {
    const handleClose = () => {
        callbackFunction();
        $(`#citizen_charter_${id}`).modal('hide');
    }

    return (
        <>
            <ModalTemplate 
                id={`citizen_charter_${id}`}
                size={'xl'}
                header={<strong className='small text-bold'>Citizen's Charter</strong>}
                body={
                    <div className='text-center mb-2'>
                        <img src='/system-images/CC-Registration-NMP-2.jpg' className='img-fluid'/>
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

export default CitizenCharterModal;
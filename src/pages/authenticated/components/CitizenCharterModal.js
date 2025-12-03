import ModalTemplate from './ModalTemplate';

const CitizenCharterModal = ({ id }) => {
    return (
        <>
            <ModalTemplate 
                id={id}
                size={'xl'}
                header={<strong className='small text-bold'>Citizen's Charter</strong>}
                body={
                    <div className='text-center mb-2'>
                        <img src='/system-images/CC-Registration-NMP-2.jpg' className='img-fluid'/>
                    </div>
                }
                footer={
                    <button className='btn btn-default elevation-1 btn-sm' data-dismiss="modal">
                        <i className='fas fa-times text-danger mr-1'></i> CLOSE
                    </button>
                }
            />
        </>
    )
}

export default CitizenCharterModal;
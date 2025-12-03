/* global $ */
import ModalTemplate from '../../../../components/ModalTemplate';
import ACreateOrUpdateUserForm from './ACreateOrUpdateUserForm';

const ModalCreateUser = ({ data, id, modalTitle, callbackFunction }) => {

    return (
        <>
            <ModalTemplate 
                id={`user_${id}`}
                size={'xl'}
                header={
                    <span className="modal-title">
                        <div style={{ lineHeight: '20px' }} className='text-left'>
                            <strong>{ modalTitle }</strong>
                            { id > 0 && 
                                <><br />UID#: { id }</> 
                            }
                        </div>
                    </span>
                }
                bodyClassName={'pt-2 px-4'}
                body={
                    <ACreateOrUpdateUserForm 
                        data={data}
                        httpMethod="POST"
                        id={id}
                        callbackFunction={callbackFunction}
                    />
                }
            />
        </>
    )
}

export default ModalCreateUser;
/* global $ */
import { Button, DialogTitle } from "@mui/material";
import ModalTemplate from "../../components/ModalTemplate";


export default function ConfirmationModal({ id, title, message, type, callbackFunction }) {
    const handleClose = () => {
        $(`#ConfirmationModal_${id}`).modal('hide');
    }
    const handleConfirm = () => {
        if (callbackFunction) {
            callbackFunction();
            $(`#ConfirmationModal_${id}`).modal('hide');
        }
        handleClose();
    };
    return (
        <ModalTemplate
            id={`ConfirmationModal_${id}`}
            size={'md'}
            headerClassName={'border-0'}
            header={
            <>
                <div className="mt-2"><strong>{title}</strong></div>
            </>
            }
            bodyClassName={'text-dark text-center pt-0'}
            body={
                <>
                    <div className="text-center w-100">
                        <DialogTitle className='pb-4'>
                            <div className='shadow-lg rounded-circle mx-auto' style={{ width: 120, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {type === "delete"
                                    ? <span className="material-icons-outlined text-danger" style={{ fontSize: "70px" }}>warning</span>
                                    : <span className="material-icons-outlined text-success" style={{ fontSize: "70px" }}>check_circle</span>
                                }
                            </div>
                        </DialogTitle>
                    </div>
                    <h6><span className="text-bold text-center">{message}</span></h6>
                </>

            }
            footer={
                <>
                    <Button
                        size="small"
                        type='button'
                        color="error"
                        variant="contained"
                        className='btn btn-default border mr-2'
                        onClick={() => handleClose()}
                    > Close
                    </Button>
                    <Button
                        size="small"
                        variant='contained'
                        color='success'
                        onClick={() => handleConfirm()}
                    >
                        confirm
                    </Button>
                </>
            }
        />
    );
}
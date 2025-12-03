/* global $ */
import useCountDaysWithoutSunday from "../../../../../../hooks/useCountDaysWithoutSunday";
import useDateFormat from "../../../../../../hooks/useDateFormat";
import ModalTemplate from "../../../../components/ModalTemplate";

const ModalShowTrainingInfo = ({ data, id, modalTitle, callbackFunction = () => {} }) => {
    const { formatDateToReadable } = useDateFormat();
    const { countDays } = useCountDaysWithoutSunday();

    const handleClose = () => {
        callbackFunction();
        $(`#training_info_${id}`).modal('hide');
    }

    return (
        <>
            <ModalTemplate 
                size={'lg'}
                id={`training_info_${id}`}
                headerClassName={'py-3'}
                header={
                    <span className="modal-title">
                        <div style={{ lineHeight: '20px' }} className='text-left'>
                            <strong>{ modalTitle }</strong>
                            { id > 0 && 
                                <><br />ID#: { id }</> 
                            }
                        </div>
                    </span>
                }
                bodyClassName={'px-4 pt-2'}
                body={
                    <div className="row">
                        <div className={`col-xl-12 text-left`}>
                            <div className="row border-bottom pb-2">
                                <div className="col-xl-4 text-bold">Module:</div>
                                <div className="col-xl-8">{data.invoice ? data.invoice.training.training.module.name : data.training.main.name.module.name} ({data.invoice ? data.invoice.training.training.module.acronym : data.training.main.name.module.acronym})</div>
                            </div>

                            <div className="row border-bottom py-2">
                                <div className="col-xl-4 text-bold">Mod Code:</div>
                                <div className="col-xl-8">{data.invoice ? data.invoice.training.training.module.id : data.training.main.name.module.id}</div>
                            </div>

                            <div className="row border-bottom py-2">
                                <div className="col-xl-4 text-bold">Description:</div>
                                <div className="col-xl-8">{data.invoice ? data.invoice.training.training.module.compendium : data.training.main.name.module.compendium}</div>
                            </div>

                            <div className="row border-bottom py-2">
                                <div className="col-xl-4 text-bold">Training Type:</div>
                                <div className="col-xl-8">{data.invoice ? data.invoice.training.training.module_type.name : data.training.main.name.moduleType.name}</div>
                            </div>

                            <div className="row pt-2">
                                <div className="col-xl-4 text-bold">Schedule:</div>
                                <div className="col-xl-8">{
                                    formatDateToReadable(
                                        data.invoice 
                                            ? data.invoice.training.training_schedule.training_schedule_from 
                                            : data.training.schedule.training_schedule_from
                                    )
                                } to {
                                    formatDateToReadable(
                                        data.invoice 
                                            ? data.invoice.training.training_schedule.training_schedule_to 
                                            : data.training.schedule.training_schedule_to
                                    )
                                } ({ countDays(
                                        data.invoice 
                                            ? data.invoice.training.training_schedule.training_schedule_from 
                                            : data.training.schedule.training_schedule_from, 
                                        data.invoice 
                                            ? data.invoice.training.training_schedule.training_schedule_to 
                                            : data.training.schedule.training_schedule_to
                                )} days)</div>
                            </div>
                        </div>
                    </div>
                }
                footer={
                    <button type='button' className='btn btn-default elevation-1' onClick={() => handleClose()}>
                        <i className='fas fa-times text-danger mr-1'></i> Close
                    </button>
                }
            />
        </>
    )
}

export default ModalShowTrainingInfo;
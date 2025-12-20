/* global $ */
import ModalTemplate from './../../../components/ModalTemplate';
import { Chip } from '@mui/material';
import useDateFormat from './../../../../../hooks/useDateFormat';
import DragDropFileInput from '../../../components/DragDropFileInput';
import useSystemURLCon from './../../../../../hooks/useSystemURLCon';

const ModalPreview = ({data, id, requirement, file, schedule, fee, totalfee , callbackFunction, onFileChange}) => {
    const { formatDateToReadable } = useDateFormat();
    const { url, urlWithoutToken } = useSystemURLCon();
    console.log("param:", requirement);

    const handleClose = () => {
        $(`#preview${id}`).modal('hide');
    }

    const handleSubmitEnrollment = () => {
        $(`#preview${id}`).modal('hide');
        if (callbackFunction) {
            callbackFunction();
        }
    };
    return (
        <>
        <ModalTemplate 
                id={`preview${id}`}
                size={'xl'}
                headerClassName={'bg-info'}
                header={<strong className=''>View For Verification Training</strong>}
                bodyClassName={'text-dark'}
                body={
                    <>
                    <div className="row">
                      <div className="col-xl-8 col-12 mb-4 mb-xl-0">
                        <div className="p-3 border-bottom h-100 d-flex flex-column justify-content-between">
                          <div className="row border-bottom mb-3 align-items-center">
                            <div className="col-8 d-flex align-items-center">
                              <strong>
                                {data?.course_module?.name} ({data?.course_module?.acronym})
                              </strong>
                            </div>
                            <div className="col-4 text-right">
                              <span className={`badge badge-light text-primary text-bold`}>
                                Batch No. {schedule.batch_number}
                              </span>
                            </div>
                          </div>
                          <div className="row mt-3">
                            <div className="col-md-8 col-12 mb-2 mb-md-0">
                              <div className="row">
                                <div className="col-12 mb-2">
                                  <span className="text-bold" style={{ fontSize: "16px" }}>
                                    Schedule:
                                  </span>
                                </div>
                                <div className="col-12 d-flex flex-wrap align-items-center mb-1">
                                  <span className="text-bold mr-2">Training Date:</span>
                                  <span className="text-bold text-muted mr-3">
                                    {formatDateToReadable(schedule.from_date)} - {formatDateToReadable(schedule.to_date)}
                                  </span>
                                  <span className=" text-normal">
                                  <strong className='text-bold'>learning type:  </strong> {schedule.schedule_preference}
                                  </span>
                                </div>
                                <div className="col-12 d-flex flex-wrap">
                                  <div className="mr-3 mb-2">
                                    <b>Venue: </b>{schedule.venue}
                                  </div>
                                  <div className="mb-2">
                                    <b>Room: </b>{schedule.room}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="col-md-4 col-12 text-right text-primary d-flex align-items-center justify-content-md-end justify-content-start mt-2 mt-md-0">
                              <span className="text-primary">
                                {schedule.slot} slots
                              </span>
                            </div>
                          </div>
                          <div className="row mt-2">
                            <div className="col-12 p-0 d-flex flex-wrap align-items-center">
                              <Chip
                                className="mr-2 mb-1"
                                label={`${data.daily_hours} Hours Daily`}
                                size="small"
                                variant="outlined"
                              />
                              <Chip
                                className="mr-2 mb-1"
                                label={data?.status}
                                size="small"
                                variant="contained"
                                color="info"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-xl-4 col-12">
                        <div className="mt-3 h-100 d-flex flex-column">
                            <div className="text-bold mb-2">Training Fees Breakdown</div>
                            <div className="fee-breakdown">
                                {fee?.map((fee, index) => (
                                    <div key={index} className="d-flex justify-content-between align-items-center py-1">
                                        <span className="text-muted">{fee?.name}:</span>
                                        <span className="font-weight-bold">{fee?.amount}</span>
                                    </div>
                                ))}
                                <hr className="my-2" />
                                <div className="d-flex justify-content-between align-items-center py-1">
                                    <span className="text-bold">Total:</span>
                                    <span className="font-weight-bold text-primary">{totalfee}</span>
                                </div>
                            </div>
                        </div>
                      </div>
                    </div>
                        <div className=' p-3'>
                            <span className='text-bold' style={{fontSize:'16px'}}>Requirements:</span>
                        </div>
                    <div className="row p-3">
                        {requirement.map((reqItem, index) => {
                            const uploaded = Array.isArray(file)
                                ? file.find(f => f.requirement_id === reqItem.requirement_id)
                                : null;

                            const displayFileName = reqItem.trainee_file
                                ? reqItem.trainee_file
                                : uploaded?.file?.name || '';

                            let previewUrl = null;
                            if (reqItem.trainee_file) {
                                previewUrl = reqItem.requirement_isBasic === "NO"
                                    ? `${urlWithoutToken}/training_requirement_files/${reqItem.trainee_file}`
                                    : `${urlWithoutToken}/trainee-files/${reqItem.trainee_file}`;
                            } else if (uploaded?.file instanceof File) {
                                previewUrl = URL.createObjectURL(uploaded.file);
                            }

                            return (
                                <div className="col-xl-3" key={index}>
                                    <div className="file-input-wrapper h-100 d-flex flex-column">
                                        <div className="mb-2">
                                            <div className="text-bold">{reqItem.requirement_name}</div>
                                            <small className="text-muted d-block">
                                                {reqItem.requirement_description || 'No additional notes'}
                                            </small>
                                        </div>
                                        <DragDropFileInput
                                            id={reqItem.requirement_id}
                                            fileName={displayFileName}
                                            disabled={false}
                                            filePreviewUrl={previewUrl}
                                            onChange={(newFile) => {
                                                if (!onFileChange) return;
                                                onFileChange({
                                                    file: newFile,
                                                    requirement_id: reqItem.requirement_id,
                                                    requirement_isBasic: reqItem.requirement_isBasic
                                                });
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    </>
                }
                footer={
                    <>
                        <button 
                            type='button' 
                            className='btn btn-default border mr-1' 
                            onClick={handleClose}
                        >
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>
                        <button 
                            type='button' 
                            className='btn btn-primary' 
                            onClick={handleSubmitEnrollment}
                        >
                            <i className='fas fa-paper-plane mr-2'></i> Submit Enrollment
                        </button>
                    </>
                }
            />
        </>
    )
}

export default ModalPreview;
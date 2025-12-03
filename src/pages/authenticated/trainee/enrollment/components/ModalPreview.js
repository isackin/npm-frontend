/* global $ */
import ModalTemplate from './../../../components/ModalTemplate';
import { Chip } from '@mui/material';
import Timeline from '@mui/lab/Timeline';
import TimelineItem, { timelineItemClasses } from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import useDateFormat from './../../../../../hooks/useDateFormat';
import DragDropFileInput from '../../../components/DragDropFileInput';
import useSystemURLCon from './../../../../../hooks/useSystemURLCon';
import { useEffect } from 'react';

const ModalPreview = ({data, id, requirement, file, schedule, fee, totalfee , callbackFunction}) => {
    const { formatDateToReadable } = useDateFormat();
    const { urlWithoutToken } = useSystemURLCon();
        
    const handleClose = () => {
        callbackFunction();
        $(`#preview${id}`).modal('hide');
    }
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
                      <div className="col-xl-12 col-sm-12 d-flex justify-content-between">
                        <div className="col-xl-8 col-sm-12">
                        <div className='p-3 border-bottom'>
                            <div className='border-bottom d-flex align-itmes-center justify-content-between'>
                                <strong>{data?.course_module?.name}/(.)\</strong>
                                <div className="text-right">
                                    <span className={`badge'badge-light text-primary text-bold'}`}>
                                        Batch No. {schedule.batch_number}
                                    </span>
                                </div>
                            </div>
                            
                            <div className="mt-3 d-flex justify-content-between align-items-center">
                                <div>
                                    <div className='mt-2'>
                                        <span className='text-bold' style={{fontSize:'16px'}}>Schedule:</span>
                                    </div>
                                    <div className="mt-2">
                                        <div>
                                        <span className='text-bold'>Training Date:</span>
                                        </div>
                                        <span className='text-bold text-muted'>{formatDateToReadable(schedule.training_schedule_from)} - {formatDateToReadable(schedule.training_schedule_to)} </span>
                                        <Chip className='ml-3 text-normal' label={`${schedule.training_schedule_preference}`} color='success' size="small" variant="contained" />
                                    </div>
                                    <div className="d-flex">
                                        <div className="mr-3">
                                            <b className="">Venue: </b>{schedule.training_venue}
                                        </div>
                                        <div>
                                            <b className="">Room: </b> {schedule.training_room}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right text-primary">
                                    <span className={`text-primary'}`}>
                                        {schedule.training_schedule_slot} slots
                                    </span>
                                </div>
                            </div>
                            <div className="col-xl-12 p-0 mt-1">          
                                <Chip className='mr-2' label={`${data.daily_hours} Hours Daily`} size="small" variant="outlined" />
                                <Chip className='mr-2' label={data?.status}  size="small" variant="contained" color='info'/>
                            </div>
                        </div>
                        </div>
                        <div className="col-xl-4 ">
                            <div className="mt-3">
                            <div className="text-bold mb-2">Training Fees Breakdown</div>
                            <div className="fee-breakdown">
                                {fee?.map((fee, index) => {
                                    return <div key={index} className="d-flex justify-content-between align-items-center py-1">
                                        <span className="text-muted">{fee?.name}:</span>
                                        <span className="font-weight-bold">{fee?.amount}</span>
                                    </div>
                                })}
                                <hr className="my-2" />
                                <div className="d-flex justify-content-between align-items-center py-1">
                                    <span className="text-bold">Total:</span>
                                    <span className="font-weight-bold text-primary">{totalfee}</span>
                                </div>
                            </div>
                        </div>
                        </div>
                        </div>
                        </div>
                        <div className='p-3'>
                            <span className='text-bold' style={{fontSize:'16px'}}>Requirements:</span>
                        </div>
                    <div className="row px-3 pt-0">
                        {requirement.map((r, index) => {                                     
                            return <div className="col-xl-3 mb-2">
                                <div className="file-input-wrapper h-100 d-flex flex-column">
                                    <div className="mb-2">
                                        <div className="text-bold">{r.requirement_name}</div>
                                    </div>
                                    <DragDropFileInput
                                        id={r.requirement_id}
                                        fileName={r.trainee_file || file.find((rfile, _) => r.requirement_id === rfile.requirement_id)?.file.name}
                                        disabled={r.requirement_isBasic === "YES" && r.trainee_file !== null}
                                        filePreviewUrl={ 
                                            r.trainee_file
                                                ? r.requirement_isBasic === "NO" 
                                                    ? `${urlWithoutToken}/training_requirement_files/${r.trainee_file}`
                                                    : `${urlWithoutToken}/trainee-files/${r.trainee_file}`
                                                : file.find((rfile, _) => r.requirement_id === rfile.requirement_id)?.file_preview
                                        }
                                    />
                                </div>
                            </div>
                        })}
                    </div>
                    </>
                }
                footer={
                    <button type='button' className='btn btn-default border mr-1' onClick={() => handleClose()}>
                        <i className='fas fa-times text-danger mr-2'></i> Close
                    </button>
                }
            />
        </>
    )
}

export default ModalPreview;
/* global $ */
import { useEffect, useState } from 'react';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { Accordion, AccordionDetails, AccordionSummary, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import useDateFormat from '../../../../../../hooks/useDateFormat';
import { Link } from 'react-router-dom';
import ModalTemplate from '../../../../components/ModalTemplate';

const ModalShowTraineeInfo = ({ data, id, modalTitle, callbackFunction }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const [expanded, setExpanded] = useState(`panel1_${id}`);
    const { formatDateToReadable } = useDateFormat();
    const [showMore, setShowMore] = useState([]);
    
    const handleChange = (panel) => (_, isExpanded) => {
        setExpanded(isExpanded ? panel : false);
    };

    useEffect(() => {
        data.trainee.additional_trainee_info.trainee_registration_file.map((b, i) => {
            setShowMore(s => [...s, {
                'reqIndex' : i,
                'show' : true
            }]);
        });

        return () => {};
    }, [data]);

    const handleClose = () => {
        callbackFunction(false);
        $(`#trainee_info_${id}`).modal('hide');
    }

    return (
        <>
            <ModalTemplate 
                id={`trainee_info_${id}`}
                size={'lg'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'bg-light'}
                body={
                    <>
                        <Accordion defaultExpanded disableGutters={true} expanded={expanded === `panel1_${id}`} onChange={handleChange(`panel1_${id}`)}>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel1bh-content" id={`panel1bh-header_${id}`}>
                                <Typography component="span" sx={{ width: '50%', flexShrink: 0 }}>
                                    <i className='fas fa-user mr-2'></i> Basic Information
                                </Typography>
                            </AccordionSummary>

                            <AccordionDetails>
                                <div className="row">
                                    <div className="col-xl-5 mb-2 text-center">
                                        <img src={`${urlWithoutToken}/user_images/${data.trainee.profile_picture}`} className="img-fluid w-100" alt="" loading='lazy' />
                                    </div>

                                    <div className="col-xl-7 text-left">
                                        <div className="row border-bottom pb-2">
                                            <div className="col-xl-4 text-bold">First name:</div>
                                            <div className="col-xl-8">{data.trainee.fname}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Middle name:</div>
                                            <div className="col-xl-8">{data.trainee.mname ?? '--'}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Last name:</div>
                                            <div className="col-xl-8">{data.trainee.lname ?? '--'}</div>
                                        </div>

                                        { data.trainee.suffix && data.trainee.suffix !== 'null' && <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Suffix:</div>
                                            <div className="col-xl-8">{(data.trainee.suffix ?? '--')}</div>
                                        </div> }

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Gender:</div>
                                            <div className="col-xl-8">{data.trainee.gender}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Birthday:</div>
                                            <div className="col-xl-8">{formatDateToReadable(data.trainee.birthdate)}</div>
                                        </div>

                                        <div className="row pt-2">
                                            <div className="col-xl-4 text-bold">Email:</div>
                                            <div className="col-xl-8">{data.trainee.email}</div>
                                        </div>
                                    </div>
                                </div>
                            </AccordionDetails>
                        </Accordion>

                        <Accordion disableGutters={true} expanded={expanded === `panel2_${id}`} onChange={handleChange(`panel2_${id}`)}>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel2bh-content" id={`panel2bh-header_${id}`}>
                                <Typography component="span" sx={{ width: '50%', flexShrink: 0 }}>
                                    <i className='fas fa-user-circle mr-2'></i> General Information
                                </Typography>
                            </AccordionSummary>

                            <AccordionDetails>
                                <div className="row">
                                    <div className="col-xl-12 text-left">
                                        <div className="row border-bottom pb-2">
                                            <div className="col-xl-4 text-bold">Status:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.general_info.gen_info_status}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Seafarer's Registration Number:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.general_info.gen_info_srn}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Citizenship:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.general_info.gen_info_citizenship}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Civil Status:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.general_info.gen_info_civil_status}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Current Address:</div>
                                            <div className="col-xl-8">
                                                <div className='mb-1'><strong>Region:</strong> {data.trainee.additional_trainee_info.general_info.gen_info_region}</div> 
                                                <div className='mb-1'><strong>Province:</strong> {data.trainee.additional_trainee_info.general_info.gen_info_province ?? '--'}</div> 
                                                <div className='mb-1'><strong>Municipality:</strong> {data.trainee.additional_trainee_info.general_info.gen_info_municipality ?? '--'}</div> 
                                                <div className='mb-1'><strong>Barangay:</strong> {data.trainee.additional_trainee_info.general_info.gen_info_barangay ?? '--'}</div> 
                                                <div className='mb-1'><strong>House #:</strong> {data.trainee.additional_trainee_info.general_info.gen_info_house_no ?? '--'}</div> 
                                                <div><strong>Postal Code:</strong> {data.trainee.additional_trainee_info.general_info.gen_info_postal}</div> 
                                            </div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Birthplace:</div>
                                            <div className="col-xl-8">
                                                <div className='mb-1'><strong>Region:</strong> {data.trainee.additional_trainee_info.general_info.gen_info_birthplace_region}</div> 
                                                <div className='mb-1'><strong>Province:</strong> {data.trainee.additional_trainee_info.general_info.gen_info_birthplace_province ?? '--'}</div> 
                                                <div className='mb-1'><strong>Municipality:</strong> {data.trainee.additional_trainee_info.general_info.gen_info_birthplace_municipality ?? '--'}</div> 
                                                <div><strong>Barangay:</strong> {data.trainee.additional_trainee_info.general_info.gen_info_birthplace_barangay ?? '--'}</div>   
                                            </div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Facebook:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.general_info.gen_info_facebook}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Landline:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.general_info.gen_info_landline}</div>
                                        </div>

                                        <div className="row pt-2">
                                            <div className="col-xl-4 text-bold">Contacts:</div>
                                            <div className="col-xl-8">
                                                <div className='mb-1'><strong>Phone #1:</strong> {data.trainee.additional_trainee_info.general_info.gen_info_number_one}</div> 
                                                <div className='mb-1'><strong>Phone #2:</strong> {data.trainee.additional_trainee_info.general_info.gen_info_number_two ?? '--'}</div> 
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </AccordionDetails>
                        </Accordion>

                        <Accordion disableGutters={true} expanded={expanded === `panel3_${id}`} onChange={handleChange(`panel3_${id}`)}>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel3bh-content" id={`panel3bh-header_${id}`}>
                                <Typography component="span" sx={{ width: '50%', flexShrink: 0 }}>
                                    <i className='fas fa-user-graduate mr-2'></i> Educational Attainment
                                </Typography>
                            </AccordionSummary>

                            <AccordionDetails>
                                <div className="row">
                                    <div className="col-xl-12 text-left">
                                        <div className="row border-bottom pb-2">
                                            <div className="col-xl-4 text-bold">School:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.educational_attainment.main_school.school_name}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Course:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.educational_attainment.main_course.course_name}</div>
                                        </div>

                                        <div className="row pt-2">
                                            <div className="col-xl-4 text-bold">Date Graduated:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.educational_attainment.school_graduated}</div>
                                        </div>
                                    </div>
                                </div>
                            </AccordionDetails>
                        </Accordion>

                        <Accordion disableGutters={true} expanded={expanded === `panel4_${id}`} onChange={handleChange(`panel4_${id}`)}>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel4bh-content" id={`panel4bh-header_${id}`}>
                                <Typography component="span" sx={{ width: '50%', flexShrink: 0 }}>
                                    <i className='fas fa-voicemail mr-2'></i> Contact Person Information
                                </Typography>
                            </AccordionSummary>

                            <AccordionDetails>
                                <div className="row">
                                    <div className="col-xl-12 text-left">
                                        <div className="row border-bottom pb-2">
                                            <div className="col-xl-4 text-bold">Name:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.contact.person_name}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Address:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.contact.person_address}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Email:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.contact.person_email}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Contacts:</div>
                                            <div className="col-xl-8">
                                                <div className='mb-1'><strong>Phone #1:</strong> {data.trainee.additional_trainee_info.contact.person_number_one}</div> 
                                                <div className='mb-1'><strong>Phone #2:</strong> {data.trainee.additional_trainee_info.contact.person_number_two ?? '--'}</div> 
                                            </div>
                                        </div>

                                        <div className="row pt-2">
                                            <div className="col-xl-4 text-bold">Relationship:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.contact.person_relationship}</div>
                                        </div>
                                    </div>
                                </div>
                            </AccordionDetails>
                        </Accordion>

                        <Accordion disableGutters={true} expanded={expanded === `panel5_${id}`} onChange={handleChange(`panel5_${id}`)}>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel5bh-content" id={`panel5bh-header_${id}`}>
                                <Typography component="span" sx={{ width: '50%', flexShrink: 0 }}>
                                    <i className='fas fa-ship mr-2'></i> Shipboard Experience
                                </Typography>
                            </AccordionSummary>

                            <AccordionDetails>
                                <div className="row">
                                    <div className="col-xl-12 text-left">
                                        <div className="row border-bottom pb-2">
                                            <div className="col-xl-4 text-bold">Status:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.latest_shipboard_attainment.ship_status}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Date of Disembarkment:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.latest_shipboard_attainment.ship_date_of_disembarkment ? formatDateToReadable(data.trainee.additional_trainee_info.latest_shipboard_attainment.ship_date_of_disembarkment) : '--'}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Landline:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.latest_shipboard_attainment.ship_landline ?? '--'}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">License:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.latest_shipboard_attainment.ship_license ?? '--'}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Manning:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.latest_shipboard_attainment.ship_manning ?? '--'}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Contact #:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.latest_shipboard_attainment.ship_number ?? '--'}</div>
                                        </div>

                                        <div className="row border-bottom py-2">
                                            <div className="col-xl-4 text-bold">Principal:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.latest_shipboard_attainment.ship_principal ?? '--'}</div>
                                        </div>

                                        <div className="row pt-2">
                                            <div className="col-xl-4 text-bold">Rank:</div>
                                            <div className="col-xl-8">{data.trainee.additional_trainee_info.latest_shipboard_attainment.ship_rank ?? '--'}</div>
                                        </div>
                                    </div>
                                </div>
                            </AccordionDetails>
                        </Accordion>

                        <Accordion disableGutters={true} expanded={expanded === `panel6_${id}`} onChange={handleChange(`panel6_${id}`)}>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel6bh-content" id={`panel6bh-header_${id}`}>
                                <Typography component="span" sx={{ width: '50%', flexShrink: 0 }}>
                                    <i className='fas fa-file-archive mr-2'></i> Registration File Requirements
                                </Typography>
                            </AccordionSummary>

                            <AccordionDetails>
                                <div className="row">
                                    <div className="col-xl-12 text-left">
                                        {
                                            data.trainee.additional_trainee_info.trainee_registration_file.map((r, index) => (
                                                <div className={`row pb-2 ${ index === 0 ? 'pb-2' : index === data.trainee.additional_trainee_info.trainee_registration_file.length - 1 ? 'pt-2' : 'py-2' }`} key={index}>
                                                    <div className="col-xl-12">
                                                        <strong>
                                                            <span className='text-muted mr-2'>{ index + 1 }.</span> 
                                                            {r.requirement_info.name}
                                                        </strong><br/>
                                                        <div className='text-muted' style={{ lineHeight: '18px' }}>
                                                            {  
                                                                String(r.requirement_info.description).length > 300 
                                                                    ? <>
                                                                        { String(r.requirement_info.description).substring(0, showMore.find((s, _) => s.reqIndex === index && !s.show) ? r.requirement_info.description.length : 297) } 
                                                                        <Link to="" onClick={() => {
                                                                            const data = showMore.find((s, _) => s.reqIndex === index);

                                                                            setShowMore(prevItems => prevItems.map(item => 
                                                                                item.reqIndex === index ? { ...item, show: !data.show } : item
                                                                            ));
                                                                        }} className="ml-2 text-primary">
                                                                            { showMore.find((s, _) => s.reqIndex === index && !s.show) ? 'Read less' : ' ... Read more' }
                                                                        </Link>
                                                                    </> : r.requirement_info.description
                                                            }
                                                        </div>
                                                    </div>
                                                    <div className="col-xl-12 text-center bg-light mt-2">
                                                        {
                                                            r.uploaded_file
                                                                ? <Link target='_blank' to={`${urlWithoutToken}/trainee-files/${r.uploaded_file}`}>
                                                                    <img className='img-fluid' src={`${urlWithoutToken}/trainee-files/${r.uploaded_file}`} />
                                                                </Link> : <div className='my-3'>
                                                                    <span className='material-icons-outlined text-danger' style={{ fontSize: '60px' }}>error_outline</span><br/>
                                                                    <span className='text-danger'>No requirement submitted.</span>
                                                                </div> 
                                                        }
                                                    </div>
                                                </div>
                                            ))
                                        }
                                    </div>
                                </div>
                            </AccordionDetails>
                        </Accordion>
                    </>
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

export default ModalShowTraineeInfo;
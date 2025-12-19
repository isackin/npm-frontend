/* global $ */
import useSystemURLCon from '../../../../hooks/useSystemURLCon';
import useDateFormat from '../../../../hooks/useDateFormat';
import { Divider } from '@mui/material';
import { Link } from 'react-router-dom';
import './TraineeInfo.css';
import NoDataFound from '../../components/NoDataFound';

const TraineeInfo = ({ trainee, isTrainee = true }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const { formatDateToReadable } = useDateFormat();

    console.log(trainee);

    const CopyToClipboard = async (text) => {
        await navigator.clipboard.writeText(text).then(() => {
            alert('Text Copied!');
        });
    }

    return (
        <>
            <div className='row'>
                <div className='col-xl-12 text-center hero-container py-5 mb-3'>
                    <img src={`${urlWithoutToken}/user_images/${trainee.profile_picture}`} className="rounded-circle border border-light shadow-sm" height={150} alt="" loading='lazy' />
                    <div className='mt-3'>
                        <strong className='h4 text-bold'>{ trainee.fname + ' ' + (trainee.mname ?? '') + ' ' + (trainee.lname ?? '') + ' ' + (trainee.suffix ?? '') }</strong><br />
                        { trainee.email }
                    </div>
                </div>

                <div className={`col-xl-${isTrainee ? 6 : 12}`}>
                    <div className='card border elevation-0'>
                        <div className='card-header py-1 text-bold bg-light'>
                            Account Information
                        </div>

                        <div className='card-body p-0'>
                            <div className='row py-1'>
                                <div className='col-xl-3 pl-4 text-bold text-muted'>Fullname</div>
                                <div className='col-xl-9 px-4'>{ trainee.fname + ' ' + (trainee.mname ?? '') + ' ' + (trainee.lname ?? '') + ' ' + (trainee.suffix ?? '') }</div>
                            </div><Divider />

                            <div className='row py-1'>
                                <div className='col-xl-3 pl-4 text-bold text-muted'>Email</div>
                                <div className='col-xl-9 px-4'>{ trainee.email }</div>
                            </div><Divider />

                            <div className='row py-1'>
                                <div className='col-xl-3 pl-4 text-bold text-muted'>Date of Birth</div>
                                <div className='col-xl-9 px-4'>{ trainee.birthdate ? formatDateToReadable(trainee.birthdate) : '--' }</div>
                            </div><Divider />

                            <div className='row py-1'>
                                <div className='col-xl-3 pl-4 text-bold text-muted'>Gender</div>
                                <div className='col-xl-9 px-4'>
                                    <div className='d-flex align-items-center'>
                                        <span className={`material-icons-outlined text-${trainee.gender === "MALE" ? 'primary' : 'danger'} mr-1`}>
                                            { String(trainee?.gender).toLowerCase() }
                                        </span>
                                        { trainee?.gender }
                                    </div> 
                                </div>
                            </div><Divider />

                            <div className='row py-1'>
                                <div className='col-xl-3 pl-4 text-bold text-muted'>Role</div>
                                <div className='col-xl-9 px-4'>{ trainee.role }</div>
                            </div><Divider />
                            
                            <div className='row py-1'>
                                <div className='col-xl-3 pl-4 text-bold text-muted'>Created at</div>
                                <div className='col-xl-9 px-4'>{ formatDateToReadable(trainee.created_at) }</div>
                            </div><Divider />

                            <div className='row py-1'>
                                <div className='col-xl-3 pl-4 text-bold text-muted'>Account Verification</div>

                                <div className={`col-xl-9 px-4 text-${trainee.email_verified_at ? 'success' : 'danger'}`}>
                                    { trainee.email_verified_at ? 'Verified' : 'Not Yet Verified'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {
                        isTrainee &&
                        <>
                            <div className='card border elevation-0'>
                                <div className='card-header py-1 text-bold bg-light'>
                                    Latest Shipboard Experience
                                </div>

                                <div className='card-body p-0'>
                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Status</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.latest_shipboard_attainment?.ship_status ?? '--'}</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>License</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.latest_shipboard_attainment?.ship_license ?? '--'}</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Rank</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.latest_shipboard_attainment?.ship_rank ?? '--'}</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Disembarkment Date</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.latest_shipboard_attainment?.ship_date_of_disembarkment ? formatDateToReadable(trainee.additional_trainee_info?.latest_shipboard_attainment?.ship_date_of_disembarkment) : '--'}</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Principal</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.latest_shipboard_attainment?.ship_principal ?? '--'}</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Manning</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.latest_shipboard_attainment?.ship_manning ?? '--'}</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Contact #</div>
                                        <div className='col-xl-9 pl-4 pr-2 d-flex align-items-center justify-content-between'>
                                            { trainee.additional_trainee_info?.latest_shipboard_attainment?.ship_number ?? '' }
                                            <Link to="#" onClick={() => CopyToClipboard(trainee.additional_trainee_info?.latest_shipboard_attainment?.ship_number ?? '')}><i className='far fa-copy mr-3'></i></Link>
                                        </div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Landline</div>
                                        <div className='col-xl-9 pl-4 pr-2 d-flex align-items-center justify-content-between'>
                                            { trainee.additional_trainee_info?.latest_shipboard_attainment?.ship_landline ?? '' }
                                            <Link to="#" onClick={() => CopyToClipboard(trainee.additional_trainee_info?.latest_shipboard_attainment?.ship_landline ?? '')}><i className='far fa-copy mr-3'></i></Link>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className='card border elevation-0'>
                                <div className='card-header py-1 text-bold bg-light'>
                                    Educational Attainment
                                </div>

                                <div className='card-body p-0'>
                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>School</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.educational_attainment?.main_school?.school_name ?? '--' }</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Course</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.educational_attainment?.main_course?.course_name ?? '--' }</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Year Graduated</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.educational_attainment?.school_graduated ?? '--' }</div>
                                    </div>
                                </div>
                            </div>
                        </>
                    }
                </div>
                
                {
                    isTrainee &&
                    <>
                        <div className='col-xl-6'>
                            <div className='card border elevation-0'>
                                <div className='card-header py-1 text-bold bg-light'>
                                    General Information
                                </div>

                                <div className='card-body p-0'>
                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Status</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.general_info?.gen_info_status ?? '--' }</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>SRN</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.general_info?.gen_info_srn ?? '--'}</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Citizenship</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.general_info?.gen_info_citizenship ?? '--' }</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Civil Status</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.general_info?.gen_info_civil_status ?? '--' }</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Home Address</div>
                                        <div className='col-xl-9 px-4'>
                                            { trainee.additional_trainee_info?.general_info?.gen_info_house_no ?? '--' }, { trainee.additional_trainee_info?.general_info?.gen_info_region ?? '--' }, { trainee.additional_trainee_info?.general_info?.gen_info_province ?? '--' }, { trainee.additional_trainee_info?.general_info?.gen_info_municipality ?? '--' }, { trainee.additional_trainee_info?.general_info?.gen_info_barangay ?? '--' }, { trainee.additional_trainee_info?.general_info?.gen_info_postal ?? '--' }
                                        </div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Birthplace</div>
                                        <div className='col-xl-9 px-4'>
                                            { trainee.additional_trainee_info?.general_info?.gen_info_birthplace_region ?? '--' }, { trainee.additional_trainee_info?.general_info?.gen_info_birthplace_province ?? '--' }, { trainee.additional_trainee_info?.general_info?.gen_info_birthplace_municipality ?? '--' }, { trainee.additional_trainee_info?.general_info?.gen_info_birthplace_barangay ?? '--' }
                                        </div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Contact #1</div>
                                        <div className='col-xl-9 pl-4 pr-2 d-flex align-items-center justify-content-between'>
                                            { trainee.additional_trainee_info?.general_info?.gen_info_number_one ?? '--' }
                                            <Link to="#" onClick={() => CopyToClipboard(trainee.additional_trainee_info?.general_info?.gen_info_number_one ?? '--')}><i className='far fa-copy mr-3'></i></Link>
                                        </div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Contact #2</div>
                                        <div className='col-xl-9 pl-4 pr-2 d-flex align-items-center justify-content-between'>
                                            { trainee.additional_trainee_info?.general_info?.gen_info_number_two ?? '--' }
                                            <Link to="#" onClick={() => CopyToClipboard(trainee.additional_trainee_info?.general_info?.gen_info_number_two ?? '--')}><i className='far fa-copy mr-3'></i></Link>
                                        </div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Landline</div>
                                        <div className='col-xl-9 pl-4 pr-2 d-flex align-items-center justify-content-between'>
                                            { trainee.additional_trainee_info?.general_info?.gen_info_landline ?? '--' }
                                            <Link to="#" onClick={() => CopyToClipboard(trainee.additional_trainee_info?.general_info?.gen_info_landline ?? '--')}><i className='far fa-copy mr-3'></i></Link>
                                        </div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Facebook Link</div>
                                        <div className='col-xl-9 pl-4 pr-2 d-flex align-items-center justify-content-between'>
                                            { trainee.additional_trainee_info?.general_info?.gen_info_facebook ?? '--' }
                                            <Link to="#" onClick={() => CopyToClipboard(trainee.additional_trainee_info?.general_info?.gen_info_facebook ?? '--')}><i className='far fa-copy mr-3'></i></Link>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className='card border elevation-0'>
                                <div className='card-header py-1 text-bold bg-light'>
                                    Emergency Contact
                                </div>

                                <div className='card-body p-0'>
                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Fullname</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.contact?.person_name ?? '--' }</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Address</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.contact?.person_address ?? '--' }</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Relationship</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.contact?.person_relationship ?? '--' }</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Email</div>
                                        <div className='col-xl-9 px-4'>{ trainee.additional_trainee_info?.contact?.person_email ?? '--' }</div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Contact #1</div>
                                        <div className='col-xl-9 pl-4 pr-2 d-flex align-items-center justify-content-between'>
                                            { trainee.additional_trainee_info?.contact?.person_number_one ?? '--' }
                                            <Link to="#" onClick={() => CopyToClipboard(trainee.additional_trainee_info?.contact?.person_number_one ?? '--')}><i className='far fa-copy mr-3'></i></Link>
                                        </div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Contact #2</div>
                                        <div className='col-xl-9 pl-4 pr-2 d-flex align-items-center justify-content-between'>
                                            { trainee.additional_trainee_info?.contact?.person_number_two ?? '--' }
                                            <Link to="#" onClick={() => CopyToClipboard(trainee.additional_trainee_info?.contact?.person_number_two ?? '--')}><i className='far fa-copy mr-3'></i></Link>
                                        </div>
                                    </div><Divider />

                                    <div className='row py-1'>
                                        <div className='col-xl-3 pl-4 text-bold text-muted'>Landline</div>
                                        <div className='col-xl-9 pl-4 pr-2 d-flex align-items-center justify-content-between'>
                                            { trainee.additional_trainee_info?.contact?.person_landline ?? '--' }
                                            <Link to="#" onClick={() => CopyToClipboard(trainee.additional_trainee_info?.contact?.person_landline ?? '--')}><i className='far fa-copy mr-3'></i></Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className='col-xl-12'>
                            <div className='card border elevation-0 mb-0'>
                                <div className='card-header py-1 text-bold bg-light'>
                                    Registration Requirements
                                </div>

                                <div className='card-body p-0'>
                                    <div className='row'>
                                        {
                                            trainee.additional_trainee_info?.trainee_registration_file?.length > 0
                                                ? trainee.additional_trainee_info?.trainee_registration_file?.map((req, index) => (
                                                    <div className='col-xl-3' key={index}>
                                                        <div className='row py-2'>
                                                            <div className='col-xl-12 pl-4 text-bold'><span className='mr-1 text-muted'>{ index + 1 }.</span> { req.requirement?.name }</div>
                                                            <div className='col-xl-12 my-2 px-4 text-center'>
                                                                {
                                                                    req.filename 
                                                                    ? <div className='requirementUploaded'>
                                                                        <Link target='_blank' to={`${urlWithoutToken}/${req.requirement?.isBasic === "YES" ? 'trainee-files' : 'training_?_files'}/${req.filename}`}>
                                                                            <img src={`${urlWithoutToken}/${req.requirement?.isBasic === "YES" ? 'trainee-files' : 'training_requirement_files'}/${req.filename}`} className='img-fluid' alt="" loading='lazy' />
                                                                        </Link>
                                                                    </div> : '--'
                                                                }
                                                            </div>
                                                        </div>
                                                    </div>
                                                )) : <div className="col-xl-12">
                                                    <NoDataFound message="No requirements submitted." />
                                                </div>
                                        }
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                }
            </div>
        </>
    )
}

export default TraineeInfo;
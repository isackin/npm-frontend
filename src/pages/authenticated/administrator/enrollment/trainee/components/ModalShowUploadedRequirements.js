/* global $ */
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import ModalRequirementRemark from './ModalRequirementRemark';
import { Link, useNavigate } from 'react-router-dom';
import { Badge, CircularProgress } from '@mui/material';
import { useEffect, useState } from 'react';
import ModalTemplate from '../../../../components/ModalTemplate';
import TabTemplate from '../../../../components/TabTemplate';
import useGetToken from '../../../../../../hooks/useGetToken';
import axios from 'axios';

const ModalShowUploadedRequirements = ({ data, id, modalTitle, callbackFunction }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const [noRemarksBtn, setNoRemarksBtn] = useState([]);
    const [showMore, setShowMore] = useState([]);
    const [locked, setLocked] = useState([]);
    const [tabId, setTabId] = useState(0);
    const [generatingLockStatus, setGeneratingLockStatus] = useState(false);
    const [isFetching, setIsFetching] = useState(false);

    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();

    useEffect(() => {
        if(data) {
            setIsFetching(true);
            setShowMore([]);
            setLocked([]);
            setNoRemarksBtn([]);

            data.requirements.map((b, i) => {
                setShowMore(s => [...s, {
                    'reqIndex' : i,
                    'show' : true
                }]);

                setLocked(s => [...s, { 
                    requirement_id: b.id,
                    locked: b.locked ?? 'N',
                    changing: 'false'
                }]);

                setNoRemarksBtn(n => [...n, { id: b.id, withValue: b.remarks }]);
            });
        }
    }, [data]);

    const ProcessLockStatus = async (isLocked, id, isBasic) => {
        try {
            setGeneratingLockStatus(true);

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('locked', isLocked);
            formData.append('documentId', id);
            formData.append('isBasic', isBasic);

            await axios.post(`${url}/admin/enrollment/lock_requirement`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            const a = locked.map((l, _) => l.requirement_id === id ? { 
                locked: isLocked === 'Y' ? 'N' : 'Y',
                requirement_id: id,
                changing: 'false'
            } : l);
            setLocked(a);
        } catch (error) {
            return console.log(error);
            
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setGeneratingLockStatus(false);
        }
    }

    const handleClose = () => {
        callbackFunction();
        setTabId(0);
        setIsFetching(true);
        setGeneratingLockStatus(false);
        setNoRemarksBtn([]);
        $(`#trainee_application_requirements_${id}`).modal('hide');
    }

    return (
        <>
            <ModalTemplate 
                id={`trainee_application_requirements_${id}`}
                size={'lg'}
                header={
                    <span className="modal-title text-dark">
                        <div style={{ lineHeight: '20px' }} className='text-left'>
                            <strong>{ modalTitle }</strong>
                            { id > 0 && 
                                <><br />ID#: { id }</> 
                            }
                        </div>
                    </span>
                }
                bodyClassName={'bg-light'}
                body={
                    <>
                        <TabTemplate 
                            disabled={generatingLockStatus}
                            centered={false}
                            variant='scrollable'
                            tabs={[
                                {
                                    icon: "contact_page",
                                    label: "BASIC",
                                    index: 0
                                },
                                {
                                    icon: "priority_high",
                                    label: "SPECIFIC",
                                    index: 1
                                }
                            ]}
                            callbackFunction={(e) => setTabId(e)}
                        />

                        {
                            data.requirements.filter((r, _) => r.requirement_info.isBasic === (tabId === 0 ? 'YES' : 'NO')).map((r, index) => (
                                <div key={index}>
                                    {
                                        !["ENROLLED", "COMPLETED"].includes(data.training.main.info.enrolled_course_status) && 
                                        <ModalRequirementRemark 
                                            id={r.id} 
                                            data={{
                                                remarks: noRemarksBtn.find((b, _) => b.id === r.id)?.withValue,
                                                isBasic: r.requirement_info.isBasic
                                            }}
                                            modalTitle={`Remarks for ${ r.requirement_info.name }`} 
                                            callbackFunction={(e) => {
                                                setNoRemarksBtn(noRemarksBtn.filter(btn => btn.id !== e.id));
                                                const a = locked.map((l, _) => l.requirement_id === e.id ? { locked: 'N' } : l);
                                                setLocked(a);
                                                setNoRemarksBtn(n => [...n, { id: e.id, withValue: e.withValue }]);
                                            }}
                                        />
                                    }

                                    <div className='card rounded-0 mb-2'>
                                        <div className='card-header py-2 rounded-0'>
                                            <div className='row'>
                                                <div className='col-xl-5 text-bold text-truncate'>
                                                    <div className='pt-1'>
                                                        <span className='text-muted mr-2'>{ index + 1 }.</span> 
                                                        {r.requirement_info.name}
                                                    </div>
                                                </div>

                                                {
                                                    !['', null].includes(r.uploaded_file) && 
                                                    <div className='col-xl-7 text-right'>
                                                        {/* lock button */}
                                                        <button disabled={generatingLockStatus || !noRemarksBtn.find(btn => btn.id === r.id && (btn.withValue === null || btn.withValue === ''))} onClick={() => {
                                                            const a = locked.map((l, _) => l.requirement_id === r.id ? { changing: 'true' } : l);
                                                            setLocked(a);
                                                            ProcessLockStatus(locked.find((l, _) => l.requirement_id === r.id)?.locked, r.id, r.requirement_info.isBasic);
                                                        }} className='btn btn-sm btn-default rounded-lg mr-1'>
                                                            {
                                                                generatingLockStatus && locked.find((l, _) => l.requirement_id === r.id)?.changing !== 'false'
                                                                    ? <div className='d-flex align-items-center'>
                                                                        <CircularProgress enableTrackSlot size="21px" className='mb-0' />
                                                                    </div> : <>
                                                                        <span className={`fas mr-2 fa-${locked.find((l, _) => l.requirement_id === r.id)?.locked === 'Y' ? 'unlock' : 'lock'} text-${locked.find((l, _) => l.requirement_id === r.id)?.locked === 'Y' ? 'success' : 'danger'}`}></span>
                                                                        Set as {locked.find((l, _) => l.requirement_id === r.id)?.locked === 'Y' ? 'Changeable' : 'Locked'}
                                                                    </>
                                                            }
                                                        </button>
                                                        
                                                        {/* remarks buttton */}
                                                        {
                                                            !["ENROLLED", "COMPLETED"].includes(data.training.main.info.enrolled_course_status) && 
                                                            <Badge invisible={noRemarksBtn.find(btn => btn.id === r.id && (btn.withValue === null || btn.withValue === ''))} badgeContent="!" anchorOrigin={{vertical: 'top', horizontal: 'right' }} color='error'>
                                                                <button disabled={generatingLockStatus} type='button' data-toggle="modal" data-target={`#trainee_application_requirement_remark_${r.id}`} className='btn btn-sm btn-default rounded-lg'>
                                                                    <i className='fas fa-edit mr-1 text-danger'></i> Remarks
                                                                </button>
                                                            </Badge>
                                                        }
                                                    </div>
                                                }
                                            </div>

                                            <div className='row mt-2'>
                                                <div className='col-xl-12 text-muted' style={{ lineHeight: '18px' }}>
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
                                        </div>

                                        <div className='card-body text-center py-2'>
                                            {
                                                r.uploaded_file 
                                                    ? <Link target='_blank' to={`${urlWithoutToken}/${r.requirement_info.isBasic === "NO" ? 'training_requirement_files' : 'trainee-files'}/${r.uploaded_file}`}>
                                                        <img className='img-fluid' src={`${urlWithoutToken}/${r.requirement_info.isBasic === "NO" ? 'training_requirement_files' : 'trainee-files'}/${r.uploaded_file}`} />
                                                    </Link> : <div className='my-3'>
                                                        <span className='material-icons-outlined text-danger' style={{ fontSize: '60px' }}>error_outline</span><br/>
                                                        <span className='text-danger'>No requirement submitted.</span>
                                                    </div> 
                                            }
                                            
                                        </div>
                                    </div>
                                </div>
                            ))
                        }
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

export default ModalShowUploadedRequirements;
/* global $ */
import ModalTemplate from '../../components/ModalTemplate';
import useDateFormat from '../../../../hooks/useDateFormat';
import { Checkbox, TextField } from '@mui/material';
import useGetCurrentUser from '../../../../hooks/useGetCurrentUser';
import { useEffect, useState } from 'react';
import SkeletonLoader from '../../components/SkeletonLoader/SkeletonLoader';
import dayjs from 'dayjs';
import useShowSubmitLoader from '../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../hooks/useShowToaster';
import axios from 'axios';
import useSystemURLCon from '../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';

const AModalSubmitCSM = ({ data, id, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();

    const { formatDateToReadable } = useDateFormat();
    const { userData } = useGetCurrentUser();
    const [isFetching, setIsFetching] = useState(true);
    const [ccAnswer, setCCAnswer] = useState(Array(3).fill(''));
    const [sqdAnswer, setSQDAnswer] = useState(Array(9).fill(''));
    const [suggestion, setSuggestion] = useState('');
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const handleClose = () => {
        callbackFunction(false);
        setIsFetching(true);
        $(`#submit_csm_${id}`).modal('hide');
    }

    useEffect(() => {
        if(userData) {
            setIsFetching(false);
        }
    }, [userData]);

    const CCs = (index, value, choice, isSelected) => {
        return (
            <div className={`alert mb-0 py-0 alert-${isSelected ? 'light text-bold' : 'default'}`} style={{ 
                zIndex: 9999,
                boxShadow: isSelected ? '2px 2px 2px 2px rgba(0, 0, 0, 0.04)' : 'none'
             }}>
                <Checkbox
                    checked={isSelected}
                    value={value}
                    onChange={(e, checked) => {
                        const val = checked ? value : '';
                        let newCCAnswer = [...ccAnswer];
                        newCCAnswer[index] = val;
                        
                        if (index === 0) {
                            if (value === 4 && checked) {
                                newCCAnswer[1] = 5;
                                newCCAnswer[2] = 4;
                            } 
                            
                            else if (value !== 4 && checked || (value === 4 && !checked)) {
                                newCCAnswer[1] = '';
                                newCCAnswer[2] = '';
                            } 
                        }
                        
                        setCCAnswer(newCCAnswer);
                    }}
                /> <span className='ml-1'>{ value + '. ' + choice }</span>
            </div>
        );
    }

    const SQDs = (index, value, isSelected) => {
        return (
            <Checkbox checked={isSelected} value={value} onChange={(e, checked) => {
                const val = checked ? value : '';
                const fillAnswer = sqdAnswer.map((e, i) => i === index ? val : e);
                setSQDAnswer(fillAnswer);
            }} />
        );
    }
    
    const SQDOption = [
        'I am satisfied with the service that I availed.',
        'I spent a reasonable amount of time for my transaction.',
        'This office followed the transaction’s requirements and steps based on the information provided.',
        'The steps (including payment) I needed to do for my transaction were easy and simple.',
        'I easily found information about my transaction from the office or its website.',
        'I paid a reasonable amount of fees for my transaction.',
        'I feel the office was fair to everyone, or “walang palakasan”, during my transaction.',
        'I was treated courteously by the staff,and (if asked for help) the staff was helpful.',
        'I got what I needed from the government office, or (if denied) denial of request was sufficiently explained to me.'
    ];

    const SubmitCSM = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`csm_toast_${id}`);
            setMethod('POSTING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            ccAnswer.forEach((e) => formData.append('ccAnswer[]', e));
            sqdAnswer.forEach((e) => formData.append('sqdAnswer[]', e));
            formData.append('suggestion', suggestion);
            formData.append('service', data.service);
            formData.append('refNumber', data.refNumber);

            const response = await axios.post(`${url}/admin/submit-csm`, formData, {
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setProgress(percent);
                    }
                },
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch(error) {
            return console.log(error);

            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            setShowLoader(false);
            $(`#submit_csm_${id}`).modal('hide');
        }
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' isLoading={true} />

            <ModalTemplate 
                id={`submit_csm_${id}`}
                size={'xl'}
                bodyClassName={'px-4 py-4'}
                header={
                    <span className="modal-title">
                        <strong>Submit Client Satisfaction Measurement</strong>
                    </span>
                }
                body={
                    <>
                        <div className="text-center">
                            <img src="/system-images/DEPARTMENT OF MIGRANT WORKERS (1).png" height={150} />
                            <h5 className='text-bold mt-3'>CLIENT SATISFACTION MEASUREMENT</h5>
                        </div>
                        
                        {
                            isFetching
                                ? <SkeletonLoader onViewMode={'update'} />
                                : <>
                                    <div className='border mb-3 mt-4'>
                                        <div className='row w-100 mx-0'> 
                                            <div className='py-1 col-xl-2 text-bold bg-light border-right border-bottom'>Client Type</div>
                                            <div className='py-1 col-xl-4 pl-3 border-right border-bottom'>
                                                { userData?.role } 
                                            </div>
                                            
                                            <div className='py-1 col-xl-2 text-bold bg-light border-right border-bottom'>Date</div>
                                            <div className='py-1 col-xl-4 pl-3 border-bottom'>
                                                { formatDateToReadable(dayjs().format('YYYY-MM-DD')) } 
                                            </div>
                                        </div>

                                        <div className='row w-100 mx-0'> 
                                            <div className='py-1 col-xl-2 text-bold bg-light border-right'>Sex</div>
                                            <div className='py-1 col-xl-4 pl-3 border-right'>
                                                { userData?.gender } 
                                            </div>

                                            <div className='py-1 col-xl-2 text-bold bg-light border-right'>Service</div>
                                            <div className='py-1 col-xl-4 pl-3'>
                                                { data.service }. Ref#: { data.refNumber }
                                            </div>
                                        </div>
                                    </div>

                                    <div className='mt-3'>
                                        <label>CC1. Which of the following best describes your awareness of a CC?</label>
                                        <div className='w-100 mb-1 rounded py-2'>
                                            { CCs(0, 1, "I know what a CC is and I saw this office’s CC", ccAnswer[0] === 1) }
                                            { CCs(0, 2, "I know what a CC is but I did NOT see this office’s CC.", ccAnswer[0] === 2) }
                                            { CCs(0, 3, "I learned of the CC only when I saw this office’s CC.", ccAnswer[0] === 3) }
                                            { CCs(0, 4, "I do not know what a CC is and I did not see one in this office.", ccAnswer[0] === 4) }
                                        </div>

                                        {
                                            ccAnswer[0] < 4 &&
                                            <>
                                                <label>CC2. If aware of CC (answered 1-3 in CC1), would you say that the CC of this office was…?</label>
                                                <div className='w-100 mb-1 rounded py-2'>
                                                    { CCs(1, 1, "Easy to see.", ccAnswer[1] === 1) }
                                                    { CCs(1, 2, "Somewhat easy to see.", ccAnswer[1] === 2) }
                                                    { CCs(1, 3, "Difficult to see.", ccAnswer[1] === 3) }
                                                    { CCs(1, 4, "Not visible at all.", ccAnswer[1] === 4) }
                                                    { CCs(1, 5, "N/A.", ccAnswer[1] === 5) }
                                                </div>

                                                <label>CC3. If aware of CC (answered codes 1-3 in CC1), how much did the CC help you in your transaction?</label>
                                                <div className='w-100 py-2'>
                                                    { CCs(2, 1, "Helped very much.", ccAnswer[2] === 1) }
                                                    { CCs(2, 2, "Somewhat helped.", ccAnswer[2] === 2) }
                                                    { CCs(2, 3, "Did not help.", ccAnswer[2] === 3) }
                                                    { CCs(2, 4, "N/A.", ccAnswer[2] === 4) }
                                                </div>
                                            </>
                                        }

                                        <div className='w-100 mt-3 table-responsive'>
                                            <table className='table table-sm table-bordered table-striped'>
                                                <thead>
                                                    <tr>
                                                        <th className='text-center' style={{ width: '300px' }}></th>
                                                        <th className='text-center'>Strong Disagree</th>
                                                        <th className='text-center'>Disagree</th>
                                                        <th className='text-center'>Neither Agree nor Disagree</th>
                                                        <th className='text-center'>Agree</th>
                                                        <th className='text-center'>Strongly Agree</th>
                                                        <th className='text-center'>Not Applicable</th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {
                                                        SQDOption.map((sqd, index) => {
                                                            return <tr key={index}>
                                                                <td><strong>SQD{index}.</strong> { sqd }</td>
                                                                <td className='text-center' style={{ verticalAlign: 'middle' }}>{ SQDs(index, 1, sqdAnswer[index] === 1) }</td>
                                                                <td className='text-center' style={{ verticalAlign: 'middle' }}>{ SQDs(index, 2, sqdAnswer[index] === 2) }</td>
                                                                <td className='text-center' style={{ verticalAlign: 'middle' }}>{ SQDs(index, 3, sqdAnswer[index] === 3) }</td>
                                                                <td className='text-center' style={{ verticalAlign: 'middle' }}>{ SQDs(index, 4, sqdAnswer[index] === 4) }</td>
                                                                <td className='text-center' style={{ verticalAlign: 'middle' }}>{ SQDs(index, 5, sqdAnswer[index] === 5) }</td>
                                                                <td className='text-center' style={{ verticalAlign: 'middle' }}>{ SQDs(index, 6, sqdAnswer[index] === 6) }</td>
                                                            </tr>
                                                        })
                                                    }
                                                </tbody>
                                            </table>
                                        </div>

                                        <div>
                                            <TextField
                                                margin='dense'
                                                fullWidth
                                                id="outlined-multiline-static"
                                                label={<><span>Suggestions on how we can further improve our services (optional):</span></>}
                                                multiline
                                                value={suggestion}
                                                placeholder='Aa.'
                                                onChange={(e) => setSuggestion(e.target.value)}
                                                rows={5}
                                            />
                                        </div>
                                    </div>
                                </>
                        }
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>

                        <button type="button" onClick={() => SubmitCSM()} disabled={
                            sqdAnswer.some((e) => e === '') ||
                            (ccAnswer[0] !== 4 && ccAnswer.some((e) => e === '')) ||
                            (ccAnswer[0] === 4 && (ccAnswer[1] !== '' || ccAnswer[2] !== ''))
                        } className={`btn btn-primary elevation-1`}>
                            <i className='fas fa-save mr-2'></i> Submit
                        </button>
                    </>
                }
            />
        </>
    )
}

export default AModalSubmitCSM;
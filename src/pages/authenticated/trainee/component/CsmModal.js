/* global $ */
import { Button } from '@mui/material';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useShowSubmitLoader from '../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../hooks/useShowToaster';
import useGetToken from '../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../hooks/useSystemURLCon';
import ModalTemplate from '../../components/ModalTemplate';
// import useGetToken from '../../../hooks/useGetToken';
// import useShowSubmitLoader from '../../../hooks/useShowSubmitLoader';
// import useShowToaster from '../../../hooks/useShowToaster';
// import useSystemURLCon from '../../../hooks/useSystemURLCon';
// import ModalTemplate from './ModalTemplate';
const CsmModal = ({
    id,
    httpMethod = "GET",
    data,
    isModalOpen,
    method = "default method",
    service = "",
    callbackFunction,
    answer
}) => {
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const [loading, setLoading] = useState(false);
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();

    const [cc1, setCc1] = useState('');
    const [cc2, setCc2] = useState('');
    const [cc3, setCc3] = useState('');
    const [suggestion, setSuggestion] = useState('');

    const sqdQuestions = [
        { key: 'sqd0', text: 'I am satisfied with the service that I availed.' },
        { key: 'sqd1', text: 'I spent a reasonable amount of time for my transaction.' },
        { key: 'sqd2', text: "The office followed the transaction's requirements and steps based on the information provided." },
        { key: 'sqd3', text: 'The steps (including payment) I needed to do for my transaction were easy and simple.' },
        { key: 'sqd4', text: 'I easily found information about my transaction from the office or its website.' },
        { key: 'sqd5', text: 'I paid a reasonable amount of fees for my transaction.' },
        { key: 'sqd6', text: 'I feel the office was fair to everyone, or "walang palakasan", during my transaction.' },
        { key: 'sqd7', text: 'I was treated courteously by the staff, and (if asked for help) the staff was helpful.' },
        { key: 'sqd8', text: 'I got what I needed from the government office, or (if denied) denial of request was sufficiently explained to me.' }
    ];

    const likertOptions = [
        { value: 1, label: 'Strongly Disagree' },
        { value: 2, label: 'Disagree' },
        { value: 3, label: 'Neither Agree nor Disagree' },
        { value: 4, label: 'Agree' },
        { value: 5, label: 'Strongly Agree' },
        { value: 6, label: 'N/A' }
    ];
    useEffect(() => {
        if (answer) {
            setCc1(answer.cc1 || '');
            setCc2(answer.cc2 || '');
            setCc3(answer.cc3 || '');
            setSuggestion(answer.suggestion || '');

            const sqdData = {};
            sqdQuestions.forEach(q => {
                sqdData[q.key] = answer[q.key] || '';
            });
            setSqdAnswers(sqdData);
        }
    }, [answer]);
    const [sqdAnswers, setSqdAnswers] = useState(() => {
        const initial = {};
        sqdQuestions.forEach(q => { initial[q.key] = ''; });
        return initial;
    });

    const handleSqdChange = (key, value) => {
        setSqdAnswers(prev => ({ ...prev, [key]: value }));
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`csm_toast${id}`);
            if (cc1 === '' || Object.values(sqdAnswers).some(val => val === '')) {
                setToastMessage("Please answer all required questions before submitting the survey.");
            }
            const token = getToken('csrf-token');
            const reference_id = id;
            const payload = {
                cc1,
                cc2: (cc1 === 4 ? 5 : cc2),
                cc3: (cc1 === 4 ? 4 : cc3),
                ...sqdAnswers, service, reference_id, suggestion,
            };

            const response = await axios.post(`${url}/client_satisfaction/surveys/create`, payload, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.status === 200) {
                setToastMessage("CSM submitted successfully. Thank you for your feedback!");
                setToastStatus("success");
                setOpenToast(true);
                handleClose();
            }
        } catch (error) {
            return console.log(error);
            if (error?.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
            setShowLoader(false);
            $(`#CSM_${id}`).modal('hide');
            setCc1('');
            setCc2('');
            setCc3('');
            setSuggestion('');
            setSqdAnswers({});
        }
    };
    const handleClose = () => {
        callbackFunction(false);
        setCc1('');
        setCc2('');
        setCc3('');
        setSuggestion('');
        setSqdAnswers('');
        setLoading(false);
        $(`#CSM_${id}`).modal('hide');
    }
    return (
        <>
            <Toast callbackFunction={()=>handleClose()} />
            <SubmitLoadingAnim cls="loader" />
            <ModalTemplate
                id={`CSM_${id}`}
                size={"lg"}
                headerClassName={"text-bold"}
                header={
                    <div className="d-flex justify-content-between align-items-center w-100">
                        <span>Client Satisfaction Measurement</span>
                        {answer && (
                            <span className="badge bg-info">
                                Previously Submitted
                            </span>
                        )}
                    </div>
                }
                bodyClassName={"modal-body"}
                body={
                    <>
                        <div className="modal-body">
                            <div className="d-flex align-items-center border-bottom pb-3">
                                <img src="/system-images/banner-logo.png" className="w-50 h-auto m-auto" alt="" srcSet="" />
                            </div>
                            <div className=' mt-3'>
                                <p className="text-center font-weight-bold">HELP US SERVE YOU BETTER!</p>
                                {answer && (
                                    <div className="alert alert-info">
                                        <div className="d-flex align-items-center">
                                            <span className="material-icons-outlined mr-2">info</span>
                                            <span>This survey was previously submitted on {new Date(answer.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                )}
                                <p>
                                    This Client Satisfaction Measurement (CSM) tracks the customer experience of government offices.
                                    Your feedback on your recently concluded transaction will help this office provide a better service.
                                    Personal information shared will be kept confidential and you always have the option to not answer this form.
                                </p>
                            </div>

                            <hr />

                            <div className="mb-3">
                                <label className="font-weight-bold">CC1. Which of the following best describes your awareness of a CC?</label>
                                <div>
                                    <div className="form-check mt-2 ">
                                        <input
                                            className="form-check-input"
                                            type="radio"
                                            name={`cc1_${id}`}
                                            id={`cc1_1_${id}`}
                                            value={1}
                                            checked={cc1 == 1}
                                            onChange={() => setCc1(1)}
                                            disabled={!!answer}
                                        />
                                        <label className="form-check-label" htmlFor={`cc1_1_${id}`}>I know what a CC is and I saw this office's CC.</label>
                                    </div>
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="radio"
                                            name={`cc1_${id}`}
                                            id={`cc1_2_${id}`}
                                            value={2}
                                            checked={cc1 == 2}
                                            onChange={() => setCc1(2)}
                                            disabled={!!answer}
                                        />
                                        <label className="form-check-label" htmlFor={`cc1_2_${id}`}>I know what a CC is but I did NOT see this office's CC.</label>
                                    </div>
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="radio"
                                            name={`cc1_${id}`}
                                            id={`cc1_3_${id}`}
                                            value={3}
                                            checked={cc1 == 3}
                                            onChange={() => setCc1(3)}
                                            disabled={!!answer}
                                        />
                                        <label className="form-check-label" htmlFor={`cc1_3_${id}`}>I learned of the CC only when I saw this office's CC.</label>
                                    </div>
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="radio"
                                            name={`cc1_${id}`}
                                            id={`cc1_4_${id}`}
                                            value={4}
                                            checked={cc1 == 4}
                                            onChange={() => setCc1(4)}
                                            disabled={!!answer}
                                        />
                                        <label className="form-check-label" htmlFor={`cc1_4_${id}`}>I do not know what a CC is and I did not see one in this office.</label>
                                    </div>
                                </div>
                            </div>

                            {/* Apply the same pattern to CC2 and CC3 */}
                            {(cc1 == 1 || cc1 == 2 || cc1 == 3) && (
                                <>
                                    <div className="mb-3">
                                        <label className="font-weight-bold">CC2. If aware of CC, would you say that the CC of this office was...?</label>
                                        <div>
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="radio"
                                                    name={`cc2_${id}`}
                                                    id={`cc2_1_${id}`}
                                                    value={1}
                                                    checked={cc2 == 1}
                                                    onChange={() => setCc2(1)}
                                                    disabled={!!answer}
                                                />
                                                <label className="form-check-label" htmlFor={`cc2_1_${id}`}>Easy to see</label>
                                            </div>
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="radio"
                                                    name={`cc2_${id}`}
                                                    id={`cc2_2_${id}`}
                                                    value={2}
                                                    checked={cc2 == 2}
                                                    onChange={() => setCc2(2)}
                                                    disabled={!!answer}
                                                />
                                                <label className="form-check-label" htmlFor={`cc2_2_${id}`}>Somewhat easy to see</label>
                                            </div>
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="radio"
                                                    name={`cc2_${id}`}
                                                    id={`cc2_3_${id}`}
                                                    value={3}
                                                    checked={cc2 == 3}
                                                    onChange={() => setCc2(3)}
                                                    disabled={!!answer}
                                                />
                                                <label className="form-check-label" htmlFor={`cc2_3_${id}`}>Difficult to see</label>
                                            </div>
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="radio"
                                                    name={`cc2_${id}`}
                                                    id={`cc2_4_${id}`}
                                                    value={4}
                                                    checked={cc2 == 4}
                                                    onChange={() => setCc2(4)}
                                                    disabled={!!answer}
                                                />
                                                <label className="form-check-label" htmlFor={`cc2_4_${id}`}>Not visible at all</label>
                                            </div>
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="radio"
                                                    name={`cc2_${id}`}
                                                    id={`cc2_5_${id}`}
                                                    value={5}
                                                    checked={cc2 == 5}
                                                    onChange={() => setCc2(5)}
                                                    disabled={!!answer}
                                                />
                                                <label className="form-check-label" htmlFor={`cc2_5_${id}`}>N/A</label>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label className="font-weight-bold">CC3. If aware of CC, how much did the CC help you in your transaction?</label>
                                        <div>
                                            {[1, 2, 3, 4].map(value => (
                                                <div className="form-check" key={value}>
                                                    <input
                                                        className="form-check-input"
                                                        type="radio"
                                                        name={`cc3_${id}`}
                                                        id={`cc3_${value}_${id}`}
                                                        value={value}
                                                        checked={cc3 == value}
                                                        onChange={() => setCc3(value)}
                                                        disabled={!!answer}
                                                    />
                                                    <label className="form-check-label" htmlFor={`cc3_${value}_${id}`}>
                                                        {value === 1 ? 'Helped very much' :
                                                            value === 2 ? 'Somewhat helped' :
                                                                value === 3 ? 'Did not help' : 'N/A'}
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}

                            <hr />

                            <div>
                                <label className="font-weight-bold">Please respond to the following statements:</label>
                                {sqdQuestions.map(q => (
                                    <div key={q.key} className="mb-3 border-bottom pb-2">
                                        <div className="mb-2 font-weight-bold d-flex align-items-center">
                                            <span className='material-icons-outlined'>label_important</span>
                                            <span>{q.text}</span>
                                        </div>
                                        <div>
                                            {likertOptions.map(opt => (
                                                <div className="form-check" key={opt.value}>
                                                    <input
                                                        className="form-check-input"
                                                        type="radio"
                                                        name={`${q.key}_${id}`}
                                                        id={`${q.key}_${opt.value}_${id}`}
                                                        value={opt.value}
                                                        checked={sqdAnswers[q.key] == opt.value}
                                                        onChange={() => handleSqdChange(q.key, opt.value)}
                                                        disabled={!!answer}
                                                    />
                                                    <label className="form-check-label" htmlFor={`${q.key}_${opt.value}_${id}`}>{opt.label}</label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                                <div>
                                    <label>Suggestions</label>
                                    <textarea
                                        className="form-control"
                                        value={suggestion}
                                        onChange={(e) => setSuggestion(e.target.value)}
                                        rows={3}
                                        disabled={!!answer}
                                    />
                                </div>
                            </div>
                        </div>
                    </>
                }
                footer={
                    <>
                        <Button
                            variant='contained'
                            color='error'
                            size='small'
                            onClick={() => handleClose()}
                            type="button"
                            className="mr-2"
                            data-dismiss="modal"
                        >
                            <div className="d-flex align-items-center">
                                <span className='material-icons-outlined mr-2 text-md'>close</span>
                                <span>Close</span>
                            </div>
                        </Button>

                        {!answer && (
                            <Button
                                variant='contained'
                                color='primary'
                                size='small'
                                type="button"
                                className=""
                                onClick={() => handleSubmit()}
                                disabled={cc1 === '' || Object.values(sqdAnswers).some(val => val === '') || loading}
                            >
                                <div className="d-flex align-items-center">
                                    <span className='material-icons-outlined mr-2 text-md'>save</span>
                                    <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                                </div>
                            </Button>
                        )}
                    </>
                }
            />
        </>
    );
}

export default CsmModal;
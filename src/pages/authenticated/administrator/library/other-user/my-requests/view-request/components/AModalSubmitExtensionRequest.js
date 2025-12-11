/* global $ */
import useDateFormat from '../../../../../../../../hooks/useDateFormat';
import ModalTemplate from '../../../../../../components/ModalTemplate';
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import dayjs from 'dayjs';
import { useState } from 'react';
import { FormControl, InputLabel, MenuItem, Select, TextField } from '@mui/material';
import useShowSubmitLoader from '../../../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../../../hooks/useShowToaster';
import axios from 'axios';
import useSystemURLCon from '../../../../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';

const AModalSubmitExtensionRequest = ({ data, id, callbackFunction }) => {
    const { formatDateToReadable, countDays } = useDateFormat();
    const [targetDate, setTargetDate] = useState(null);
    const [purpose, setPurpose] = useState('');
    const [otherPurpose, setOtherPurpose] = useState('');
    const { url } = useSystemURLCon();
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();

    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const handleClose = () => {
        callbackFunction(false);
        setShowLoader(false);
        setTargetDate(null);
        setPurpose('');
        setOtherPurpose('');
        $(`#submit_library_extension_${id}`).modal('hide');
    }

    const purposeList = [
        { id: "reason1", text : "Access required training materials that aren't online" },
        { id: "reason2", text : "Dive deeper into topics covered in class" },
        { id: "reason3", text : "Prepare for exams or certification tests" },
        { id: "reason4", text : "Read case studies and real-world examples" },
        { id: "reason5", text : "Build research and critical-thinking skills" },
        { id: "reason6", text : "Stay current with industry trends and best practices" },
        { id: "reason7", text : "Explore supplementary subjects that broaden skill sets" },
        { id: "reason8", text : "Have a quiet, focused environment for reading" },
        { id: "reason9", text : "Reference specific chapters while working on projects" },
        { id: "reason10", text : "Develop a habit of continuous, self-directed learning" },
        { id: "reason11", text : "Improve vocabulary and professional communication" },
        { id: "reason12", text : "Gain diverse perspectives from authors worldwide" },
        { id: "reason13", text : "Other" }
    ];

    const SubmitRequest = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`submit_library_extension_toast_${id}`);
            setMethod('POSTING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('last_main_date', data.toDate);
            formData.append('date', targetDate.format("YYYY-MM-DD"));
            formData.append('purpose', purpose !== 'reason13' ? purposeList.find((p) => p.id === purpose)?.text : otherPurpose);
            formData.append('service', "LIBRARY");
            formData.append('referenceId', id);

            const response = await axios.post(`${url}/admin/books/get_book_reservation/submit_extension_request`, formData, {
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
            $(`#submit_library_extension_${id}`).modal('hide');
        }
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' place='IN' />

            <ModalTemplate 
                id={`submit_library_extension_${id}`}
                size={'md'}
                header={
                    <span className="modal-title text-bold">Submit Reservation Extension Request</span>
                }
                bodyClassName={'px-4 pt-2 bg-light'}
                body={
                    <div className='row'>
                        <div className="col-xl-12 mb-2">
                            <div className="alert alert-light mb-0">
                                <div className='text-muted text-bold'>Current Date Point</div>
                                <div>{`${formatDateToReadable(data.fromDate)} to ${formatDateToReadable(data.toDate)} ${countDays(data.fromDate, data.toDate)}`}</div>
                            </div>
                        </div>

                        <div className="col-xl-12">
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DemoContainer components={['DatePicker']}>
                                    <DatePicker 
                                        className='bg-white'
                                        minDate={dayjs(data.toDate).add(1, 'day')}
                                        maxDate={dayjs(data.fromDate).add(12, 'day')}
                                        value={targetDate} 
                                        onChange={(e) => setTargetDate(e)} 
                                        label={<p>Target Date <span className='text-danger'>*</span></p>} 
                                        sx={{ width: '100%' }} 
                                    />
                                </DemoContainer>
                            </LocalizationProvider>
                        </div>

                        <div className='col-xl-12 mt-1'>
                            <FormControl className='bg-white' fullWidth margin="dense">
                                <InputLabel id={`demo-simple-purpose-${id}`}>Purpose <span className='text-danger'>*</span></InputLabel>
                                <Select
                                    labelId={`demo-simple-purpose-${id}`}
                                    id={`demo-simple-purpose-${id}`}
                                    value={purpose}
                                    label={<><span>Purpose <span className='text-danger'>*</span></span></>}
                                    onChange={(e) => setPurpose(e.target.value)}
                                >
                                    {
                                        purposeList.map((purpose, index) => (
                                            <MenuItem key={index} value={purpose.id}>{ purpose.text }</MenuItem>
                                        ))
                                    }
                                </Select>
                            </FormControl>
                        </div>

                        {
                            purpose === "reason13" &&
                            <div className="col-xl-12">
                                <TextField
                                    className='bg-white'
                                    margin='dense'
                                    fullWidth
                                    id="outlined-multiline-static-header-1"
                                    label={<><span>Other Purpose <span className='text-danger'>*</span></span></>}
                                    multiline
                                    value={otherPurpose}
                                    onChange={(e) => setOtherPurpose(e.target.value)}
                                    rows={3}
                                    placeholder='Aa.'
                                />
                            </div>
                        }
                    </div>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>

                        <button type="button" disabled={
                            !targetDate || 
                            !purpose || 
                            (purpose === 'reason13' && !otherPurpose)
                        } className={`btn btn-primary elevation-1`} onClick={() => SubmitRequest()}>
                            <i className='fas fa-save mr-2'></i> Submit
                        </button>
                    </>
                }
            />
        </>
    )
}

export default AModalSubmitExtensionRequest;
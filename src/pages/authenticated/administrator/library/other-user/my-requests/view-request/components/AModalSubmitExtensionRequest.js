/* global $ */
import useDateFormat from '../../../../../../../../hooks/useDateFormat';
import ModalTemplate from '../../../../../../components/ModalTemplate';
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { FormControl, InputLabel, MenuItem, Select, TextField } from '@mui/material';
import useShowSubmitLoader from '../../../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../../../hooks/useShowToaster';
import axios from 'axios';
import useSystemURLCon from '../../../../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../../../../hooks/useGetToken';
import { Link, useNavigate } from 'react-router-dom';
import BookCard from '../../../request-book/components/BookCard';

const AModalSubmitExtensionRequest = ({ data, id, callbackFunction }) => {
    const { formatDateToReadable, countDays } = useDateFormat();
    const [targetDate, setTargetDate] = useState([]);
    const [tempData, setTempData] = useState([]);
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
            
            formData.append('userId', data[0].book_res.user_id);
            formData.append('bookResId', data[0].book_res_id);
            formData.append('purpose', purpose !== 'reason13' ? purposeList.find((p) => p.id === purpose)?.text : otherPurpose);
            tempData.forEach((d, i) => {
                formData.append(`bookData[${i}][bookReservationId]`, d.id);
                formData.append(`bookData[${i}][currentToDate]`, d.to_date);
                formData.append(`bookData[${i}][dateOfExtension]`, targetDate[i].format("YYYY-MM-DD"));
            });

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
        }
    }

    useEffect(() => {
        setTempData(data);
        console.log(data);
        
        data.forEach((_) => setTargetDate(prev => [...prev, null]));
    }, [data]);

    return (
        <>
            <SubmitLoadingAnim cls='loader' place='IN' />

            <ModalTemplate 
                id={`submit_library_extension_${id}`}
                size={'lg'}
                header={
                    <span className="modal-title text-bold">Submit Reservation Extension Request</span>
                }
                bodyClassName={'px-4 pt-2 bg-light'}
                body={
                    <>
                        <Toast callbackFunction={() => handleClose()} />

                        <div className='row'>
                            <div className='col-xl-12 mt-2'>
                                <label className='form-label'>Extending Books:</label>

                                <div className="row mt-1">
                                    {
                                        tempData.map((books, index) => (
                                            <>
                                                <div className="col-xl-6 mb-1 bookCardContainer" key={index}>
                                                    <div className='mb-2'>
                                                        <div className='text-bold text-muted' style={{ lineHeight: '10px' }}>Before Date</div>
                                                        <span style={{ fontSize: '12px' }}>{`${formatDateToReadable(books.from_date)} to ${formatDateToReadable(books.to_date)} ${countDays(books.from_date, books.to_date)}`}</span>
                                                    
                                                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                            <DemoContainer components={['DatePicker']}>
                                                                <DatePicker 
                                                                    className='bg-white'
                                                                    minDate={dayjs(books.to_date).add(1, 'day')}
                                                                    maxDate={dayjs(data.from_date).add(13, 'day')}
                                                                    value={targetDate[index]} 
                                                                    onChange={(e) => setTargetDate(targetDate.map((d, i) => i === index ? e : d))} 
                                                                    label={<p>Target Date <span className='text-danger'>*</span></p>} 
                                                                    sx={{ width: '100%' }} 
                                                                />
                                                            </DemoContainer>
                                                        </LocalizationProvider> 
                                                    </div>

                                                    <div>
                                                        <BookCard 
                                                            selectedBook={Array(books.books)}
                                                            book={books.books}
                                                            processType={'VIEW'}
                                                            callbackFunction={(e) => {}}
                                                            modalCallbackFunction={() => null}  
                                                            index={index}                                    
                                                        />

                                                        <div className='middle' style={{ 
                                                            marginTop: '90px'
                                                        }}>
                                                            <div className='bg-white rounded-circle elevation-1'>
                                                                <Link className='d-flex align-items-center p-1' onClick={() => {
                                                                    if(tempData.length <= 1) {
                                                                        return window.alert("Can't submit extend request without included books.");
                                                                    } else {
                                                                        setTargetDate(targetDate.filter((d, i) => i !== index));
                                                                        setTempData(tempData.filter((b, _) => b.id !== books.id));
                                                                    }
                                                                }}>
                                                                    <span title='Cancel Book' className="material-icons-outlined text-danger">cancel</span>
                                                                </Link>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                        ))
                                    }
                                </div>
                            </div>

                            <div className='col-xl-12'>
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
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>

                        <button type="button" disabled={
                            !targetDate || 
                            !purpose || 
                            (purpose === 'reason13' && !otherPurpose) ||
                            tempData.length <= 0 ||
                            targetDate.some((d, i) => d === null)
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
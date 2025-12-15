/* global $ */
import React, { useEffect, useState } from 'react'
import ModalTemplate from '../../../../../components/ModalTemplate';
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import dayjs from 'dayjs';
import { Accordion, AccordionDetails, AccordionSummary, FormControl, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material';
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import { Link, useNavigate } from 'react-router-dom';
import useShowSubmitLoader from '../../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../../hooks/useShowToaster';
import useGetToken from '../../../../../../../hooks/useGetToken';
import axios from 'axios';
import BookCard from './BookCard';

const LRBModalRequestBook = ({ id, data, modalTitle, callbackFunction }) => {
    const { getToken, removeToken } = useGetToken();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [showMore, setShowMore] = useState([]);
    const [toDate, setToDate] = useState(null);
    const [fromDate, setFromDate] = useState(null);
    const [purpose, setPurpose] = useState('');
    const [otherPurpose, setOtherPurpose] = useState('');

    const navigate = useNavigate();

    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId, toastStatus } = useShowToaster();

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

    const handleClose = () => {
        setShowMore([]);
        callbackFunction(toastStatus && toastStatus === "success");
        setFromDate(null);
        setToDate(null);
        setPurpose('');
        setOtherPurpose('');
        $(`#request_book_${id}`).modal('hide');
    }

    useEffect(() => {
        data.forEach((book) => setShowMore(s => [...s, { 'book_id' : book.id, 'show' : true }]));
    }, [data]);

    const SubmitRequest = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`walkin_toast`);
            setMethod('POSTING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('type', 'ONLINE');
            formData.append('fromDate', fromDate.format('YYYY-MM-DD'));
            formData.append('toDate', toDate.format('YYYY-MM-DD'));
            formData.append('purpose', purpose !== 'reason13' ? purposeList.find((p) => p.id === purpose)?.text : otherPurpose);
    
            data.forEach((s, index) => {
                formData.append(`data[${index}][bookId]`, s.id)
                formData.append(`data[${index}][preferredBookCopy]`, s.preferredBookCopy)
            });

            const response = await axios.post(`${url}/admin/books/create_walkin_request`, formData, {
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
        } catch (error) {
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
            $(`#request_book_${id}`).modal('hide');
        }
    }

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' isLoading={true} />

            <ModalTemplate 
                id={`request_book_${id}`}
                size={'lg'}
                header={
                    <div className='modal-title'>
                        <strong>{ modalTitle }</strong>
                    </div>
                }
                bodyClassName={'bg-light px-4'}
                body={
                    <>
                        <div className="row">
                            <div className="col-xl-6 mb-1">
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <DemoContainer components={['DatePicker']}>
                                        <DatePicker 
                                            className='bg-white'
                                            minDate={dayjs().add(1, 'day')}
                                            value={fromDate} 
                                            onChange={(e) => setFromDate(e)} 
                                            label={<p>From <span className='text-danger'>*</span></p>} 
                                            sx={{ width: '100%' }} 
                                        />
                                    </DemoContainer>
                                </LocalizationProvider>
                            </div>

                            <div className="col-xl-6 mb-1">
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <DemoContainer components={['DatePicker']}>
                                        <DatePicker 
                                            className='bg-white'
                                            minDate={fromDate}
                                            maxDate={fromDate ? fromDate.add(7, 'day') : null}
                                            value={toDate} 
                                            onChange={(e) => setToDate(e)} 
                                            label={<p>To <span className='text-danger'>*</span></p>} 
                                            sx={{ width: '100%' }} 
                                        />
                                    </DemoContainer>
                                </LocalizationProvider>
                            </div>

                            <div className={`col-xl-12 ${purpose !== "reason13" && 'mb-2'}`}>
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
                                <div className="col-xl-12 mb-2">
                                    <TextField
                                        className='bg-white'
                                        margin='dense'
                                        fullWidth
                                        id="outlined-multiline-static-header-1"
                                        label={<><span>Other Purpose <span className='text-danger'>*</span></span></>}
                                        multiline
                                        value={otherPurpose}
                                        placeholder='Aa.'
                                        onChange={(e) => setOtherPurpose(e.target.value)}
                                        rows={3}
                                    />
                                </div>
                            }
                        </div>
                        
                        <label htmlFor="" className='form-label'>Requesting:</label>

                        <div className="row mt-2">
                            {
                                data.map((book, index) => (
                                    <div className="col-xl-4 mb-1 bookCardContainer" key={index}>
                                        <BookCard 
                                            selectedBook={Array(book)}
                                            book={book}
                                            processType={'VIEW'}
                                            callbackFunction={(e) => {}}
                                            modalCallbackFunction={() => null}  
                                            index={index}                                    
                                        />
                                    </div>
                                )) 
                            }
                        </div>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>   

                        <button type="button" onClick={() => SubmitRequest()} disabled={
                            !fromDate ||
                            !toDate ||
                            !purpose ||
                            (purpose === 'reason13' && !otherPurpose)
                        } className={`btn btn-primary btn-md elevation-1`}>
                            <i className='fas fa-save'></i> Submit
                        </button>
                    </>
                }
            />
        </>
    )
}

export default LRBModalRequestBook;
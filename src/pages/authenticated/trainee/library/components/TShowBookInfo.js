/* global $ */
import { Button, FormControl, InputLabel, MenuItem, Select, TextField } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import axios from 'axios';
import dayjs from "dayjs";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ConfirmationModal from "../../component/ConfirmationModal";
import useGetToken from './../../../../../hooks/useGetToken';
import useShowSubmitLoader from './../../../../../hooks/useShowSubmitLoader';
import useShowToaster from './../../../../../hooks/useShowToaster';
import useSystemURLCon from './../../../../../hooks/useSystemURLCon';
import './cart.css';

const TShowBookInfo = ({ id, callbackFunction, isModalOpen }) => {
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { url } = useSystemURLCon();
    const [cartData, setCartData] = useState([]);
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();

    const [toDate, setToDate] = useState(null);
    const [fromDate, setFromDate] = useState(dayjs().add(1, 'day'));
    const [purpose, setPurpose] = useState('');
    const [otherPurpose, setOtherPurpose] = useState('');


    const handleClose = () => {
        callbackFunction(false);
        // setShowMore(false);
        $(`#book_info`).modal('hide');
    }
    //batch request
    const ProcessRequest = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`request_book_toast_${0}`);

            const token = getToken('csrf-token');
            const formData = new FormData();
            id.forEach((i) => formData.append('book_id[]', i));
            formData.append('from', fromDate);
            formData.append('to', toDate);
            formData.append('purpose', purpose === "reason13" ? otherPurpose : purposeList.find((p) => p.id === purpose)?.text);
            const response = await axios.post(`${url}/libraries/request_books`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch (error) {
            // return console.log(error);

            if (error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            setFromDate(null);
            setToDate(null);
            setPurpose('');
            setOtherPurpose('');
            $(`#book_info`).modal('hide');
            setShowLoader(false);

        }
    }
    const purposeList = [
        { id: "reason1", text: "Access required training materials that aren't online" },
        { id: "reason2", text: "Dive deeper into topics covered in class" },
        { id: "reason3", text: "Prepare for exams or certification tests" },
        { id: "reason4", text: "Read case studies and real-world examples" },
        { id: "reason5", text: "Build research and critical-thinking skills" },
        { id: "reason6", text: "Stay current with industry trends and best practices" },
        { id: "reason7", text: "Explore supplementary subjects that broaden skill sets" },
        { id: "reason8", text: "Have a quiet, focused environment for reading" },
        { id: "reason9", text: "Reference specific chapters while working on projects" },
        { id: "reason10", text: "Develop a habit of continuous, self-directed learning" },
        { id: "reason11", text: "Improve vocabulary and professional communication" },
        { id: "reason12", text: "Gain diverse perspectives from authors worldwide" },
        { id: "reason13", text: "Other" }
    ];
    return (

        <><Toast callbackFunction={() => { callbackFunction() }} /><SubmitLoadingAnim cls="loader" />
            <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`book_info`}>
                <div className="modal-dialog modal-lg modal-dialog-scrollable">
                    <div className="modal-content shadow rounded-0">
                        <div className="modal-header text-bold">
                            <div className="modal-title">
                                Book Details
                            </div>
                        </div>
                        <div className="modal-body bg-light px-4 pt-2">
                            <div className="row">
                                <div className="col-xl-6">
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DemoContainer components={['DatePicker']}>
                                            <DatePicker
                                                minDate={dayjs().add(1, 'day')}
                                                value={fromDate}
                                                onChange={(e) => setFromDate(e)}
                                                label={<p>From Date <span className='text-danger'>*</span></p>}
                                                sx={{ width: '100%' }}
                                            />
                                        </DemoContainer>
                                    </LocalizationProvider>
                                </div>

                                <div className="col-xl-6">
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DemoContainer components={['DatePicker']}>
                                            <DatePicker
                                                defaultValue={dayjs(fromDate).add(5, 'day')}
                                                maxDate={dayjs(fromDate).add(5, 'day')}
                                                minDate={dayjs(fromDate)}
                                                value={toDate}
                                                onChange={(e) => setToDate(e)}
                                                label={<p>To Date <span className='text-danger'>*</span></p>}
                                                sx={{ width: '100%' }}
                                            />
                                        </DemoContainer>
                                    </LocalizationProvider>
                                </div>

                                <div className={`col-xl-12 ${purpose !== "reason13" && 'mb-2'}`}>
                                    <FormControl fullWidth margin="dense">
                                        <InputLabel id={`demo-simple-purpose-${id}`}>
                                            Purpose <span className='text-danger'>*</span>
                                        </InputLabel>
                                        <Select
                                            labelId={`demo-simple-purpose-${id}`}
                                            id={`demo-simple-purpose-${id}`}
                                            value={purpose}
                                            label={<><span>Purpose <span className='text-danger'>*</span></span></>}
                                            onChange={(e) => setPurpose(e.target.value)}
                                            MenuProps={{
                                                PaperProps: {
                                                    style: {
                                                        maxHeight: 300,
                                                        width: 'auto',
                                                        maxWidth: 'calc(100vw - 100px)',
                                                    },
                                                    sx: {
                                                        '& .MuiMenuItem-root': {
                                                            whiteSpace: 'normal !important',
                                                            wordBreak: 'break-word !important',
                                                            minHeight: '48px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                        }
                                                    }
                                                }
                                            }}
                                            sx={{
                                                width: '100%',
                                                '& .MuiSelect-select': {
                                                    backgroundColor: 'white',
                                                    // For the selected value display
                                                    whiteSpace: 'nowrap',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                }
                                            }}
                                        >
                                            {purposeList.map((purpose, index) => (
                                                <MenuItem
                                                    key={index}
                                                    value={purpose.id}
                                                    sx={{
                                                        whiteSpace: 'normal', // Allow text wrapping
                                                        wordBreak: 'break-word',
                                                        lineHeight: 1.3,
                                                        py: 1.5,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        maxWidth: '100%',
                                                    }}
                                                >
                                                    {purpose.text}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </div>

                                {
                                    purpose === "reason13" &&
                                    <div className="col-xl-12 mb-2">
                                        <TextField
                                            margin='dense'
                                            fullWidth
                                            id="outlined-multiline-static-header-1"
                                            label={<><span>Other Purpose <span className='text-danger'>*</span></span></>}
                                            multiline
                                            value={otherPurpose}
                                            onChange={(e) => setOtherPurpose(e.target.value)}
                                            rows={3}
                                            slotProps={{ htmlInput: { maxLength: 200 } }}
                                        />
                                    </div>
                                }
                            </div>
                        </div>

                        <div className='modal-footer py-1'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-1'></i> Close
                            </button>
                            <Button
                                variant="contained" size=""
                                disabled={!fromDate || toDate === null || !purpose || (purpose === "reason13" && !otherPurpose)}
                                type='button' className=' elevation-1 mr-1'
                                data-toggle="modal"
                                data-target={`#ConfirmationModal_${0}`}
                            // onClick={(e) => {
                            //     setIsModalOpen(e);
                            // }}
                            >
                                <i className='fas fa-paper-plane text-white mr-1'></i> Batch Request
                            </Button>
                            <ConfirmationModal
                                type={'Request'}
                                id={0}
                                title="Confirm Batch Request"
                                message={`You are about to Request all the selected books in you cart, Please Confirm.`}
                                callbackFunction={() =>
                                    ProcessRequest()
                                }
                            />
                        </div>

                    </div>
                </div>
            </div >
        </>
    )
}

export default TShowBookInfo;
/* global $ */
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Accordion, AccordionDetails, AccordionSummary, Button, FormControl, InputLabel, MenuItem, Select, TextField, Typography } from "@mui/material";
import { MobileDatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { DemoContainer, DemoItem } from "@mui/x-date-pickers/internals/demo";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import axios from 'axios';
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useGetToken from './../../../../../hooks/useGetToken';
import useShowSubmitLoader from './../../../../../hooks/useShowSubmitLoader';
import useShowToaster from './../../../../../hooks/useShowToaster';
import useSystemURLCon from './../../../../../hooks/useSystemURLCon';
import './cart.css';

const TModalExtension = ({ id, data, callbackFunction, isModalOpen }) => {
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const { url, urlWithoutToken } = useSystemURLCon();
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const [loading, setLoading] = useState(true);

    const [showMore, setShowMore] = useState([]);
    const [expanded, setExpanded] = useState(`panel1_${id}`);

    const [toDate, setToDate] = useState(null);
    const [fromDate, setFromDate] = useState(dayjs().add(1, 'day'));
    const [purpose, setPurpose] = useState('');
    const [otherPurpose, setOtherPurpose] = useState('');
    const [skipBookId, setSkipBookId] = useState([]);
    // console.log("werwrwerwr", data);


    const handleClose = () => {
        callbackFunction(false);
        setLoading(false);
        setToDate(null);
        setPurpose(null);
        $(`#extention_${id}`).modal('hide');
    }


    useEffect(() => {
        if (isModalOpen === true) {
        }
    }, [isModalOpen])


    useEffect(() => {
        data?.requested_books.forEach((d, _) => {
            setShowMore(s => [...s, {
                'book_id': d.book_id,
                'show': true
            }]);
        });
    }, [data]);

    const handleChange = (panel) => (_, isExpanded) => {
        setExpanded(isExpanded ? panel : false);
    };

    //batch request
    const ProcessRequest = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`request_book_toast_${id}`);

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('reference_id', data?.request_id);
            formData.append('purpose', purpose === "reason13" ? otherPurpose : purposeList.find((p) => p.id === purpose)?.text);
            formData.append('date_of_extension', toDate);
            const sample = [];
            data?.requested_books?.forEach((i, index) => {
                sample.push({
                    book_res_id: i?.book_res_id || '',
                    last_main_date: i?.book_to || 'waray sulod it database PO!!!!',
                });
            });

            formData.append('data', JSON.stringify(sample));

            const response = await axios.post(`${url}/libraries/requests/submit_extension`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch (error) {
            return console.log(error);

            if (error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            $(`#extention_${id}`).modal('hide');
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
            <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`extention_${id}`}>
                <div className="modal-dialog modal-lg modal-dialog-scrollable">
                    <div className="modal-content shadow rounded-0">
                        <div className="modal-header text-bold">
                            <div className="modal-title">
                                Extention Request
                            </div>
                        </div>
                        <div className="modal-body bg-light px-4 pt-2">

                            <div className="row">
                                <div className="col-xl-6">
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DemoContainer components={['DatePicker']}>
                                            <DatePicker
                                                defaultValue={dayjs(data?.request_from_date)}
                                                minDate={dayjs(data?.request_from_date)}
                                                disabled
                                                label={<p>From Date <span className='text-danger'>*</span></p>}
                                                sx={{ width: '100%' }}
                                            />
                                        </DemoContainer>
                                    </LocalizationProvider>
                                </div>
                                <div className="col-xl-6 mt-2">
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DemoItem>
                                            <MobileDatePicker
                                                defaultValue={dayjs(data?.request_to_date)}
                                                maxDate={dayjs(data?.request_from_date).add(12, 'day')}
                                                minDate={dayjs(data?.request_to_date).add(1, 'day')}
                                                onChange={(e) => {
                                                    setToDate(e);
                                                }}
                                                value={toDate}
                                                label={<p>Extend <span className='text-danger'>*</span></p>}
                                            />
                                        </DemoItem>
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

                            <Accordion defaultExpanded disableGutters={true} expanded={expanded === `panel1_${id}`} onChange={handleChange(`panel1_${id}`)}>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel1bh-content" id={`panel1bh-header_${id}`}>
                                    <Typography component="span" sx={{ width: '50%', flexShrink: 0 }}>
                                        <i className='fas fa-book mr-2'></i> Extending
                                    </Typography>
                                </AccordionSummary>

                                <AccordionDetails className="pt-0">

                                    {data?.requested_books.map((book, index) => (
                                        <div className={`row pt-2 ${index !== data.length - 1 && 'mb-2'}`}>
                                            <div className="col-xl-4 mb-2 text-center">
                                                <img
                                                    src={`${urlWithoutToken}/book-uploaded-files/image/${book.book_photo}`}
                                                    className="img-fluid rounded shadow"
                                                    alt={`book_alt_${book.book_photo}`}
                                                    style={{ height: '300px', objectFit: 'cover', width: '100%' }}
                                                />
                                            </div>

                                            <div className="col-xl-8">
                                                <div className="row" style={{ marginBottom: '6px' }}>
                                                    <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                        <div className="d-flex text-bold align-items-center justify-content-between">
                                                            Title <span>:</span>
                                                        </div>
                                                    </div>
                                                    <div className="col-xl-8 col-md-6 col-sm-6 col-6">{book.book_name}</div>
                                                </div>

                                                <div className="row" style={{ marginBottom: '6px' }}>
                                                    <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                        <div className="d-flex text-bold align-items-center justify-content-between">
                                                            Category <span>:</span>
                                                        </div>
                                                    </div>
                                                    <div className="col-xl-8 col-md-6 col-sm-6 col-6">{book.book_genre}</div>
                                                </div>

                                                <div className="row" style={{ marginBottom: '6px' }}>
                                                    <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                        <div className="d-flex text-bold align-items-center justify-content-between">
                                                            Author <span>:</span>
                                                        </div>
                                                    </div>
                                                    <div className="col-xl-8 col-md-6 col-sm-6 col-6">{book.book_author || 'N/A'}</div>
                                                </div>

                                                <div className="row" style={{ marginBottom: '6px' }}>
                                                    <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                        <div className="d-flex text-bold align-items-center justify-content-between">
                                                            Edition <span>:</span>
                                                        </div>
                                                    </div>
                                                    <div className="col-xl-8 col-md-6 col-sm-6 col-6">{book.book_edition || 'N/A'}</div>
                                                </div>

                                                <div className="row" style={{ marginBottom: '6px' }}>
                                                    <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                        <div className="d-flex text-bold align-items-center justify-content-between">
                                                            Bibliography <span>:</span>
                                                        </div>
                                                    </div>
                                                    <div className="col-xl-8 col-md-6 col-sm-6 col-6">{book.book_bibliography || 'N/A'}</div>
                                                </div>

                                                <div className="row" style={{ marginBottom: '6px' }}>
                                                    {book?.book_pdf === '' ?
                                                        <>
                                                            <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                                <div className="d-flex text-bold align-items-center justify-content-between">

                                                                    Available Copies <span>:</span>
                                                                </div>
                                                            </div>
                                                            <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                                {book.book_count}
                                                            </div>
                                                        </>
                                                        :
                                                        <>
                                                            <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                                <div className="d-flex text-bold align-items-center justify-content-between">

                                                                    E-BOOK <span>:</span>
                                                                </div>
                                                            </div>
                                                            <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                                {book?.book_pdf !== '' ? 'PDF' : 'BOOK'}
                                                            </div>
                                                        </>
                                                    }
                                                </div>

                                                <div className="alert alert-light mt-3" style={{ lineHeight: '1.30' }}>
                                                    <strong>Description: </strong>
                                                    {
                                                        String(book.book_description).length > 300
                                                            ? <>
                                                                {String(book.book_description).substring(0, showMore.find((s, _) =>
                                                                    s.book_id === book.book_id && !s.show) ? book.book_description.length : 297)}
                                                                <Link to="" onClick={() => {
                                                                    const data = showMore.find((s, _) => s.book_id === book.book_id);
                                                                    setShowMore(prevItems => prevItems.map(item =>
                                                                        item.book_id === book.book_id ? {
                                                                            ...item,
                                                                            show: !data.show
                                                                        } : item
                                                                    ));
                                                                }} className="ml-2 text-primary">
                                                                    {showMore.find((s, _) => s.book_id === book.book_id && !s.show) ? 'Read less' : ' ... Read more'}
                                                                </Link>
                                                            </> : book.book_description
                                                    }
                                                </div>
                                                <div className="row" style={{ marginBottom: '6px' }}>
                                                    <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                        <div className="d-flex text-bold align-items-center justify-content-between">
                                                            Skip <span>:</span>
                                                        </div>
                                                    </div>
                                                    <div className="col-xl-8 col-md-6 col-sm-6 col-6">
                                                        <Button variant="contained" size="small"
                                                            onClick={() => {
                                                                setSkipBookId(book?.request_id)
                                                            }}
                                                            color='error'
                                                            style={{ textTransform: 'none', fontSize: '11px', marginLeft: '8px', fontWeight: '600' }}>
                                                            Skip
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </AccordionDetails>
                            </Accordion>
                        </div>

                        <div className='modal-footer py-1'>
                            <buton type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-1'></i> Close
                            </buton>
                            <Button
                                variant="contained" size=""
                                disabled={!fromDate || toDate === null || !purpose || (purpose === "reason13" && !otherPurpose)}
                                type='button' className=' elevation-1 mr-1' onClick={() => ProcessRequest()}>
                                <i className='fas fa-paper-plane text-white mr-1'></i> Extension Request
                            </Button>
                        </div>

                    </div>
                </div>
            </div>
        </>
    )
}

export default TModalExtension;
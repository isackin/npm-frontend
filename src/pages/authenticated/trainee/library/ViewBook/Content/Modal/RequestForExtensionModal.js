/* global $ */
import { FormControl, InputLabel, MenuItem, Select } from "@mui/material";
import { LocalizationProvider, MobileDatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import axios from "axios";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { useMediaQuery } from "react-responsive";
import { Link, useNavigate } from "react-router-dom";
import useDateFormat from "../../../../../../../hooks/useDateFormat";
import useGetToken from "../../../../../../../hooks/useGetToken";
import useShowSubmitLoader from "../../../../../../../hooks/useShowSubmitLoader";
import useShowToaster from "../../../../../../../hooks/useShowToaster";
import useSystemURLCon from "../../../../../../../hooks/useSystemURLCon";
import ModalTemplate from "../../../../../components/ModalTemplate";

const RequestForExtensionModal = ({ id }) => {
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]);
    const [dataSetter, setDataSetter] = useState([]);
    const { url, urlWithoutToken } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable } = useDateFormat();
    const navigate = useNavigate();
    const [extensionDate, setExtensionDate] = useState([]);
    const [purpose, setPurpose] = useState("");
    const [otherPurpose, setOtherPurpose] = useState("");
    const [toDate, setToDate] = useState(null);
    const [fromDate, setFromDate] = useState(dayjs().add(1, 'day'));


    useEffect(() => {
        GetBooks();
    }, []);

    const GetBooks = async () => {
        try {
            setLoading();
            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/libraries/requests/available_extension`, {
                'trace_number': id
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.status === 200) {
                setData(response.data);
                setDataSetter(response.data.data);
                setExtensionDate(Array(response.data.data.length).fill(null));
                console.log("response", response.data);

            }
        } catch (error) {
            // return console.log(error);

            if (error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
        }
    }
    const handleClose = () => {
        $(`#RequestForExtensionModal_${id}`).modal('hide');
    }

    const isMobile = useMediaQuery({ maxWidth: 768 });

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
    const ProcessRequest = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`request_book_toast_${0}`);

            const token = getToken('csrf-token');
            const formData = new FormData();

            dataSetter.forEach((extension, i) => {
                formData.append(`data[${i}][book_res_id]`, extension?.request_info[0]?.book_reservation_id);
                formData.append(`data[${i}][to_date]`, extension?.request_info[0]?.to_date);
                formData.append(`data[${i}][extension_date]`, extensionDate[i].format('YYYY-MM-DD'));
            });
            formData.append('purpose', purpose === "reason13" ? otherPurpose : purposeList.find((p) => p.id === purpose)?.text);
            formData.append('reference_id', dataSetter[0].request_info[0]?.book_res_id);
            const response = await axios.post(`${url}/libraries/requests/submit_extension`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            console.log(response);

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
            setFromDate(null);
            setToDate(null);
            setPurpose('');
            setOtherPurpose('');
            $(`#RequestForExtensionModal_${id}`).modal('hide');
            setShowLoader(false);

        }
    }
    const removedata = (index) => {
        const UpdateRemove = dataSetter.filter((id, i) => i !== index);
        setDataSetter(UpdateRemove);
        setExtensionDate(extensionDate.filter((id, i) => i !== index));
    };

    const validator = () => {

    }

    return (
        <><Toast callbackFunction={() => { }} /><SubmitLoadingAnim cls="loader" />
            <div>
                <ModalTemplate
                    id={`RequestForExtensionModal_${id}`}
                    size={'lg'}
                    bodyClassName={'bg-light px-4 pt-4'}
                    headerClassName={'p-3'}
                    header={
                        <div className="modal-title text-bold">
                            Request For Extension
                        </div>
                    }
                    body={
                        <>
                            <div className="row">

                                <div className="col-xl-12 col-12">
                                    <div className="d-flex flex-column">
                                        {!loading && data?.data?.length > 0 && (
                                            <>
                                                <FormControl fullWidth variant="outlined">
                                                    <InputLabel id="purpose-label">Purpose</InputLabel>

                                                    <Select
                                                        labelId="purpose-label"
                                                        id="purpose-select"
                                                        value={purpose}
                                                        label="Purpose"
                                                        onChange={(e) => setPurpose(e.target.value)}
                                                    >
                                                        {purposeList.map((purposeItem, index) => (
                                                            <MenuItem
                                                                key={index}
                                                                value={purposeItem.id}
                                                                sx={{
                                                                    whiteSpace: 'normal',
                                                                    wordBreak: 'break-word',
                                                                    py: 1.5,
                                                                }}
                                                            >
                                                                {purposeItem.text}
                                                            </MenuItem>
                                                        ))}
                                                    </Select>
                                                </FormControl>


                                                {purpose === "reason13" && (
                                                    <div className="mt-3">
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            placeholder="Please specify your purpose"
                                                            value={otherPurpose}
                                                            onChange={(e) => setOtherPurpose(e.target.value)}
                                                        />
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>
                                {dataSetter?.map((req, index) => (
                                    <div key={req.id || index} className="col-xl-6 col-md-6 mb-4">
                                        <div className="list-group-item list-group-item-action border-0 py-3 h-100">
                                            <div className="flex-shrink-0 position-relative">
                                                <Link
                                                    target="_blank"
                                                    to={`${urlWithoutToken}/book-uploaded-files/image/${req?.photo || 'default.png'}`}
                                                    className="d-block"
                                                >
                                                    <div className="rounded overflow-hidden position-relative">
                                                        <img
                                                            src={`${urlWithoutToken}/book-uploaded-files/image/${req?.photo || 'default.png'}`}
                                                            alt={req?.title || 'Book cover'}
                                                            className="img-cover"
                                                            style={{ width: isMobile ? '100%' : '350px', height: 'auto', objectFit: 'cover' }}
                                                        />
                                                        <span
                                                            className="text-danger material-icons-outlined position-absolute"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                removedata(index);
                                                            }}
                                                            style={{
                                                                top: '8px',
                                                                right: '8px',
                                                                fontSize: '28px',
                                                                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                                                borderRadius: '50%',
                                                                cursor: 'pointer',
                                                                zIndex: 10
                                                            }}
                                                        >
                                                            highlight_off
                                                        </span>
                                                    </div>
                                                </Link>
                                            </div>
                                            <div className="p-3"></div>
                                            <div className="flex-grow-1">
                                                <h6 className="fw-bold mb-1">{req?.title || 'Untitled Book'}</h6>
                                            </div>

                                            <div className="text-muted mb-1 small d-flex align-items-center">
                                                <span
                                                    className="material-icons-outlined align-text-bottom mr-2 text-primary"
                                                    style={{ fontSize: '14px' }}
                                                >
                                                    add_alert
                                                </span>
                                                <strong>{req?.status || 'Unknown'}</strong>
                                            </div>

                                            <div className="d-flex flex-wrap gap-3 mb-3">
                                                <div className="d-flex align-items-center mr-3">
                                                    <strong className="text-muted d-block mr-2">Borrowed:</strong>
                                                    <span className="fw-semibold">
                                                        {dayjs(req?.request_info?.[0]?.from_date).format('MMM DD')}
                                                    </span>
                                                </div>
                                                <div className="d-flex align-items-center">
                                                    <strong className="text-muted d-block mr-2">Due:</strong>
                                                    <span className="fw-semibold text-danger">
                                                        {dayjs(req?.request_info?.[0]?.to_date).format('MMM DD')}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="row g-3 mt-3">
                                                <div className="col-12">
                                                    <div className="d-flex flex-column">
                                                        <label className="form-label small text-muted mb-1">
                                                            New Extension Date
                                                        </label>
                                                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                            <MobileDatePicker
                                                                // defaultValue={dayjs(req?.request_info?.[0]?.to_date).add(1, 'day')}
                                                                maxDate={dayjs(req?.request_info?.[0]?.from_date).add(12, 'day')}
                                                                minDate={dayjs(req?.request_info?.[0]?.to_date).add(1, 'day')}
                                                                onChange={(e) => setExtensionDate(extensionDate.map((d, q) => q === index ? e : d))}
                                                                value={extensionDate[index]}
                                                                slotProps={{
                                                                    textField: {
                                                                        fullWidth: true,
                                                                        size: "small",
                                                                        variant: "outlined"
                                                                    }
                                                                }}
                                                            />
                                                        </LocalizationProvider>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                        </>
                    }
                    footer={
                        <>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-1'></i> Close
                            </button>
                            {/* count how manny rows, validate if empty disable submit */}
                            <button type='button' disabled={extensionDate.some(w => w === null)} className='btn btn-primary elevation-1 mr-1' onClick={() => ProcessRequest()}>
                                <i className='fas fa-check text-white mr-1'></i> Proceed
                            </button>
                        </>
                    }
                />
            </div>
        </>
    )
}

export default RequestForExtensionModal

// /* global $ */
// import PersonIcon from '@mui/icons-material/Person';
// import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
// import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
// import Checkbox from '@mui/material/Checkbox';
// import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import axios from 'axios';
// import { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import useGetCurrentUser from '../../../../../hooks/useGetCurrentUser';
// import useGetToken from '../../../../../hooks/useGetToken';
// import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
// import useShowToaster from '../../../../../hooks/useShowToaster';
// import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
// import DragDropFileInput from '../../../components/DragDropFileInput';
// import ModalTemplate from '../../../components/ModalTemplate';
// import CustomDateRangePicker from './CustomDateRangePicker';

// const TModalRequestNewDorm = ({ callbackFunction }) => {
//     const [forType, setForType] = useState('');
//     const [roomType, setRoomType] = useState('');
//     const [mc, setMC] = useState(null);
//     const [fromDate, setFromDate] = useState(null);
//     const [purpose, setPurpose] = useState(null);
//     const [toDate, setToDate] = useState(null);
//     const [single_occupancy, setSingle_occupancy] = useState(null);
//     const { url } = useSystemURLCon();
//     const { getToken, removeToken } = useGetToken();
//     const navigate = useNavigate();
//     const { userData } = useGetCurrentUser();
//     const { setOpenToast, Toast, setToastMessage, setToastStatus } = useShowToaster();
//     const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();



//     const SendDormitoryRequest = async () => {
//         try {
//             setShowLoader(true);
//             setProgress(0);
//             setOpenToast(false);
//             setToastMessage("");

//             const token = getToken('csrf-token');
//             const formData = new FormData();
//             formData.append('forType', forType);
//             formData.append('is_air_conditioned', roomType);
//             formData.append('startDate', fromDate.format('YYYY-MM-DD'));
//             formData.append('endDate', toDate.format('YYYY-MM-DD'));
//             formData.append('purpose', purpose);
//             formData.append('single_occupancy', single_occupancy || 'NO');
//             if (forType === 'COUPLE') formData.append('file', mc);

//             const response = await axios.post(`${url}/dormitories/request_tenant_room`, formData, {
//                 headers: {
//                     Authorization: `Bearer ${token}`
//                 }
//             });

//             setOpenToast(true);
//             setToastStatus('success');
//             setToastMessage(response.data.message);
//         } catch (error) {
//             // return console.log(error);

//             if (error.response?.status === 500) {
//                 removeToken('csrf-token');
//                 navigate('/access-denied');
//             } else {
//                 setOpenToast(true);
//                 setToastStatus('danger');
//                 setToastMessage(error.response?.data?.message || error.message || "An error occurred");
//             }
//         } finally {
//             $(`#request_new_dorm`).modal('hide');
//             setShowLoader(false);

//         }
//     }

//     const handleClose = () => {
//         if (callbackFunction) {
//             callbackFunction();
//         }
//         setForType('');
//         setRoomType('');
//         setMC(null);
//         setFromDate(null);
//         setToDate(null);
//         $(`#request_new_dorm`).modal('hide');
//     }

//     // Calculate minimum date (today)
//     const minDate = new Date();

//     return (
//         <>
//             <Toast callbackFunction={() => {
//                 handleClose();
//                 if (callbackFunction) callbackFunction();
//             }} />
//             <SubmitLoadingAnim cls='loader' />

//             <ModalTemplate
//                 id={'request_new_dorm'}
//                 size={'md'}
//                 header={<b>Request New Dormitory</b>}
//                 body={
//                     <>
//                         <div className='row'>
//                             <div className='col-xl-12 mb-3'>
//                                 <div className="border rounded p-3" style={{
//                                     backgroundColor: '#f8f9fa',
//                                     borderColor: '#e9ecef'
//                                 }}>
//                                     <div className="d-flex align-items-center mb-2">
//                                         <span className="material-icons-outlined mr-2 text-warning" style={{ fontSize: '16px' }}>
//                                             warning
//                                         </span>
//                                         <h6 className="mb-0" style={{ fontSize: '14px', fontWeight: '600' }}>
//                                             Before You Proceed
//                                         </h6>
//                                     </div>
//                                     <p className="mb-0" style={{ fontSize: '13px' }}>
//                                         Please ensure you select the correct accommodation type and room preference.
//                                         <span className="text-danger"> All fields marked with * are required.</span>
//                                         Your request will be processed based on availability.
//                                     </p>
//                                 </div>
//                             </div>
//                             <div className='col-xl-4'>
//                                 <FormControl size='small' fullWidth margin='dense' variant="outlined">
//                                     <InputLabel id="demo-simple-forType" style={{ fontSize: '14px' }}>For <span className='text-danger'>*</span></InputLabel>
//                                     <Select
//                                         labelId="demo-simple-forType"
//                                         id="demo-simple-select-forType"
//                                         value={forType}
//                                         label="For"
//                                         required
//                                         onChange={(e) => {
//                                             setForType(e.target.value);
//                                             setMC(null);
//                                         }}
//                                     >
//                                         <MenuItem value={userData?.gender} style={{ fontSize: '14px' }}>{userData?.gender}</MenuItem>
//                                         <MenuItem value="COUPLE" style={{ fontSize: '14px' }}>COUPLE</MenuItem>
//                                     </Select>
//                                 </FormControl>
//                             </div>
//                             <div className='col-xl-8'>
//                                 <FormControl size='small' fullWidth margin='dense' variant="outlined">
//                                     <InputLabel id="demo-simple-roomType" style={{ fontSize: '14px' }}>Room Type <span className='text-danger'>*</span></InputLabel>
//                                     <Select
//                                         labelId="demo-simple-roomType"
//                                         id="demo-simple-select-roomType"
//                                         required
//                                         value={roomType}
//                                         label="Room Type"
//                                         onChange={(e) => setRoomType(e.target.value)}
//                                     >
//                                         <MenuItem value="YES" style={{ fontSize: '14px' }}>AIR-CONDITIONED</MenuItem>
//                                         <MenuItem value="NO" style={{ fontSize: '14px' }}>NON-AIRCON</MenuItem>
//                                     </Select>
//                                 </FormControl>
//                             </div>
//                             <div className='col-xl-12 mt-3'>
//                                 <label style={{ fontSize: '14px', marginBottom: '4px', display: 'block' }}>
//                                     Date Range <span className='text-danger'>*</span>
//                                 </label>
//                                 <LocalizationProvider dateAdapter={AdapterDayjs}>
//                                     <CustomDateRangePicker
//                                         value={[fromDate, toDate]}
//                                         onChange={(from, to) => {
//                                             setFromDate(from);
//                                             setToDate(to);
//                                         }}
//                                         size="small"
//                                         placeholder="Select your stay period"
//                                     />
//                                 </LocalizationProvider>
//                                 <small className="text-muted" style={{ fontSize: '12px', display: 'block', marginTop: '4px' }}>
//                                     Select your intended check-in and check-out dates
//                                 </small>
//                             </div>
//                             <div className="col-xl-12">
//                                 <label className="text-bold" style={{ fontSize: '13px' }}>purpose</label>
//                                 <textarea
//                                     required
//                                     className="form-control"
//                                     rows="3"
//                                     value={purpose}
//                                     onChange={(e) => setPurpose(e.target.value)}
//                                     placeholder="e.g. sample place holder"
//                                 />
//                             </div>
//                             <div>
//                                 <Checkbox
//                                     icon={<PersonOutlineIcon />}
//                                     checkedIcon={<PersonIcon />}
//                                     defaultChecked={false}
//                                     onChange={(event) => {
//                                         setSingle_occupancy(event.target.checked ? 'YES' : 'NO');
//                                     }}
//                                     sx={{
//                                         '& .MuiSvgIcon-root': { fontSize: 28 }
//                                     }}
//                                 />
//                             </div>
//                         </div>

//                         {
//                             forType === 'COUPLE' &&
//                             <div className='my-2'>
//                                 <DragDropFileInput
//                                     label={<div className='mb-2'>Attach Marriage Certificate <span className='text-danger'>*</span></div>}
//                                     onChange={(file) => setMC(file)}
//                                     required
//                                 />
//                             </div>
//                         }
//                     </>
//                 }
//                 footer={
//                     <>
//                         <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
//                             <i className='fas fa-times text-danger mr-2'></i> Close
//                         </button>

//                         <button type="button" disabled={!forType || !roomType || (forType === "COUPLE" && mc === null)} onClick={() => SendDormitoryRequest()} className="btn btn-primary elevation-1">
//                             <i className='fas fa-save mr-2'></i> Submit Request
//                         </button>
//                     </>
//                 }
//             />
//         </>
//     )
// }

// export default TModalRequestNewDorm;

/* global $ */
import Diversity3Icon from '@mui/icons-material/Diversity3';
import PersonIcon from '@mui/icons-material/Person';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import Checkbox from '@mui/material/Checkbox';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useGetCurrentUser from '../../../../../hooks/useGetCurrentUser';
import useGetToken from '../../../../../hooks/useGetToken';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../hooks/useShowToaster';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import DragDropFileInput from '../../../components/DragDropFileInput';
import ModalTemplate from '../../../components/ModalTemplate';
import NoDataFound from '../../../components/NoDataFound';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import CustomDateRangePicker from './CustomDateRangePicker';

const TModalRequestNewDorm = ({ callbackFunction }) => {
    const [step, setStep] = useState(1);
    const [forType, setForType] = useState('');
    const [roomType, setRoomType] = useState('');
    const [mc, setMC] = useState(null);
    const [fromDate, setFromDate] = useState(null);
    const [purpose, setPurpose] = useState('');
    const [toDate, setToDate] = useState(null);
    const [single_occupancy, setSingle_occupancy] = useState('NO');
    const [loading, setLoading] = useState(true);



    const { url, urlWithoutToken } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { userData } = useGetCurrentUser();
    const { setOpenToast, Toast, setToastMessage, setToastStatus } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();
    const [items, setItems] = useState(null);
    const [remarks, setRemarks] = useState(null);


    const isStep1Valid = () => {
        if (!forType || !roomType || !fromDate || !toDate || !purpose.trim()) return false;
        if (forType === 'COUPLE' && !mc) return false;
        if (fromDate.isAfter(toDate)) return false;
        return true;
    };
    useEffect(() => {
        Get_items(true);
    }, []);
    const Get_items = async (isInitialLoad) => {
        try {
            setLoading(isInitialLoad);
            const token = getToken("csrf-token");
            const response = await axios.get(`${url}/dormitories/get_items`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            },
            );

            if (response.status === 200) {
                setItems(response.data.items);
                console.log(response.data.items);

            }

        } catch (error) {
            return console.log(error);

            if (error.response?.status === 500) {
                removeToken("csrf-token");
                navigate("/access-denied");
            }
        } finally {
            setLoading(false);
        }
    };
    const SendDormitoryRequest = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");

            const token = getToken('csrf-token');
            const formData = new FormData();

            formData.append('forType', forType);
            formData.append('is_air_conditioned', roomType);
            formData.append('startDate', fromDate.format('YYYY-MM-DD'));
            formData.append('endDate', toDate.format('YYYY-MM-DD'));
            formData.append('purpose', purpose);
            formData.append('single_accomodation', single_occupancy);
            formData.append('remarks', remarks);

            selectedItems.forEach((data, i) => {
                formData.append(`addsOn[${i}]`, data);
            })

            if (forType === 'COUPLE') formData.append('file', mc);

            const response = await axios.post(`${url}/dormitories/request_tenant_room`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch (error) {
            return console.log(error);
            if (error.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response?.data?.message || error.message || "An error occurred");
            }
        } finally {
            $(`#request_new_dorm`).modal('hide');
            setShowLoader(false);
        }
    }

    const handleClose = () => {
        if (callbackFunction) {
            callbackFunction();
        }
        setStep(1);
        setForType('');
        setRoomType('');
        setMC(null);
        setFromDate(null);
        setToDate(null);
        setPurpose('');
        setSingle_occupancy('NO');
        setAddOns({
            pillow_case: { checked: false, quantity: '' },
            flat_sheet: { checked: false, quantity: '' },
            fitted_sheet: { checked: false, quantity: '' },
            room_key: { checked: false, quantity: '' },
            pail: { checked: false, quantity: '' },
            dipper: { checked: false, quantity: '' },
            other: { checked: false, specify: '' }
        });
        $(`#request_new_dorm`).modal('hide');
    }

    const renderStep1 = () => {
        return (
            <>
                <div className='row'>
                    <div className='col-xl-12 mb-3'>
                        <div className="border rounded p-3" style={{
                            backgroundColor: '#f8f9fa',
                            borderColor: '#e9ecef'
                        }}>
                            <div className="d-flex align-items-center mb-2">
                                <span className="material-icons-outlined mr-2 text-warning" style={{ fontSize: '16px' }}>
                                    warning
                                </span>
                                <h6 className="mb-0" style={{ fontSize: '14px', fontWeight: '600' }}>
                                    Step 1 of 2: Basic Information
                                </h6>
                            </div>
                            <p className="mb-0" style={{ fontSize: '13px' }}>
                                Please provide your room type, date range, and purpose.
                                <span className="text-danger"> All fields marked with * are required.</span>
                            </p>
                        </div>
                    </div>
                    <div className='col-xl-4'>
                        <FormControl size='small' fullWidth margin='dense' variant="outlined">
                            <InputLabel id="demo-simple-forType" style={{ fontSize: '14px' }}>For <span className='text-danger'>*</span></InputLabel>
                            <Select
                                labelId="demo-simple-forType"
                                id="demo-simple-select-forType"
                                value={forType}
                                label="For"
                                required
                                onChange={(e) => {
                                    setForType(e.target.value);
                                    setMC(null);
                                }}
                            >
                                <MenuItem value={userData?.gender} style={{ fontSize: '14px' }}>{userData?.gender}</MenuItem>
                                <MenuItem value="COUPLE" style={{ fontSize: '14px' }}>COUPLE</MenuItem>
                            </Select>
                        </FormControl>
                    </div>
                    <div className='col-xl-8'>
                        <FormControl size='small' fullWidth margin='dense' variant="outlined">
                            <InputLabel id="demo-simple-roomType" style={{ fontSize: '14px' }}>Room Type <span className='text-danger'>*</span></InputLabel>
                            <Select
                                labelId="demo-simple-roomType"
                                id="demo-simple-select-roomType"
                                required
                                value={roomType}
                                label="Room Type"
                                onChange={(e) => setRoomType(e.target.value)}
                            >
                                <MenuItem value="YES" style={{ fontSize: '14px' }}>AIR-CONDITIONED</MenuItem>
                                <MenuItem value="NO" style={{ fontSize: '14px' }}>NON-AIRCON</MenuItem>
                            </Select>
                        </FormControl>
                    </div>
                    <div className='col-xl-12 mt-3'>
                        <label style={{ fontSize: '14px', marginBottom: '4px', display: 'block' }}>
                            Date Range <span className='text-danger'>*</span>
                        </label>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <CustomDateRangePicker
                                value={[fromDate, toDate]}
                                onChange={(from, to) => {
                                    setFromDate(from);
                                    setToDate(to);
                                }}
                                size="small"
                                placeholder="Select your stay period"
                            />
                        </LocalizationProvider>
                        <small className="text-muted" style={{ fontSize: '12px', display: 'block', marginTop: '4px' }}>
                            Select your intended check-in and check-out dates
                        </small>
                    </div>
                    <div className="col-xl-12 mt-3">
                        <label className="text-bold" style={{ fontSize: '13px' }}>Purpose <span className='text-danger'>*</span></label>
                        <textarea
                            required
                            className="form-control"
                            rows="3"
                            value={purpose}
                            onChange={(e) => setPurpose(e.target.value)}
                            placeholder="Please state the purpose of your stay..."
                        />
                    </div>
                    <div className="col-xl-12 mt-3">
                        <div className="d-flex align-items-center">
                            <Checkbox
                                icon={<Diversity3Icon />}
                                checkedIcon={<PersonIcon />}
                                checked={single_occupancy === 'YES'}
                                onChange={(event) => {
                                    setSingle_occupancy(event.target.checked ? 'YES' : 'NO');
                                }}
                                sx={{
                                    '& .MuiSvgIcon-root': { fontSize: 28 }
                                }}
                            />
                            <span style={{ fontSize: '14px' }}>Single or Accomodation</span>
                        </div>
                        <small className="text-muted" style={{ fontSize: '12px' }}>
                            Click the icon if you prefer to occupy the room alone
                        </small>
                    </div>
                </div>

                {
                    forType === 'COUPLE' &&
                    <div className='my-2'>
                        <DragDropFileInput
                            label={<div className='mb-2'>Attach Marriage Certificate <span className='text-danger'>*</span></div>}
                            onChange={(file) => setMC(file.target)}
                            required
                        />
                    </div>
                }
            </>
        );
    };

    const [addOns, setAddOns] = useState({});
    const [selectedItems, setSelectedItems] = useState([]);
    const [otherItem, setOtherItem] = useState({ checked: false, specify: '' });

    const isStep2Valid = () => {
        return selectedItems.length > 0 || otherItem.checked;
    };

    const handleItemToggle = (itemId) => {
        if (selectedItems.includes(itemId)) {
            setSelectedItems(selectedItems.filter(id => id !== itemId));
            console.log(itemId);
        } else {
            setSelectedItems([...selectedItems, itemId]);
        }
    };

    const handleOtherToggle = () => {
        const newChecked = !otherItem.checked;
        setOtherItem({
            checked: newChecked,
            specify: newChecked ? otherItem.specify : ''
        });
    };

    // console.log(selectedItems);
    const renderStep2 = () => {
        return (
            <>
                <div className='row'>
                    <div className='col-xl-12 mb-3'>
                        <div className="border rounded p-3" style={{
                            backgroundColor: '#f8f9fa',
                            borderColor: '#e9ecef'
                        }}>
                            <div className="d-flex align-items-center mb-2">
                                <span className="material-icons-outlined mr-2 text-primary" style={{ fontSize: '16px' }}>
                                    check_circle
                                </span>
                                <h6 className="mb-0" style={{ fontSize: '14px', fontWeight: '600' }}>
                                    Step 2 of 2: Additional Items
                                </h6>
                            </div>
                            <p className="mb-0" style={{ fontSize: '13px' }}>
                                Select any additional items you need. Please specify quantities where applicable.
                                <span className="text-danger"> At least one item is required.</span>
                            </p>
                        </div>
                    </div>

                    <div className="col-xl-12">
                        {loading
                            ? <SkeletonLoader onViewMode={'update'} />
                            : items.length > 0
                                ? items.map((item) => {
                                    const isSelected = selectedItems.includes(item.id);
                                    return <div
                                        key={item.id}
                                        style={{
                                            cursor: 'pointer',
                                            backgroundColor: isSelected ? '#e3f2fd' : 'transparent',
                                            border: isSelected ? '2px solid #2196f3' : '1px solid #e0e0e0',
                                            transition: 'all 0.4s ease'
                                        }}
                                        onClick={() => handleItemToggle(item.id)}
                                        className="col-xl-12 pb-2 pt-2 rounded mb-2"
                                    >
                                        <div className="h-100 m-auto">
                                            <div className="d-flex align-items-start">
                                                <div className="position-relative flex-shrink-0 m-2"
                                                    style={{
                                                        width: '200px',
                                                        height: 'auto',
                                                        overflow: 'hidden',
                                                        marginRight: '12px'
                                                    }}>
                                                    <img
                                                        src={`${urlWithoutToken}/dormitory/inventory/${item.filename}`}
                                                        alt={item.filename}
                                                        className="w-100 h-100"
                                                        style={{
                                                            objectFit: 'cover',
                                                            cursor: 'pointer'
                                                        }}
                                                    />
                                                </div>
                                                <div className="flex-grow-1 py-2" style={{ minWidth: 0 }}>
                                                    <div className="h6 mb-1 fw-semibold">
                                                        {item.name}
                                                    </div>
                                                    <div className="text-muted small">
                                                        {item.description}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                })
                                : <NoDataFound message="No available adds on" />
                        }
                    </div>
                    <div className="col-xl-12">
                        <div className="form-group mb-0">
                            <label className="text-bold" style={{ fontSize: '13px' }}>Remarks <span className='text-danger'>*</span></label>
                            <textarea
                                className="form-control"
                                rows="3"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                placeholder="e.g. Extra pillow and blanket"
                            />
                        </div>
                    </div>
                </div >
            </>
        );
    };

    const renderFooter = () => {
        if (step === 1) {
            return (
                <>
                    <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                        <i className='fas fa-times text-danger mr-2'></i> Close
                    </button>
                    <button
                        type="button"
                        onClick={() => { setStep(2); }}
                        className="btn btn-primary elevation-1"
                        disabled={!isStep1Valid()}
                    >
                        <i className='fas fa-arrow-right mr-2'></i> Next
                    </button>
                </>
            );
        } else {
            return (
                <>
                    <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => setStep(1)}>
                        <i className='fas fa-arrow-left mr-2'></i> Back
                    </button>
                    <button
                        type="button"
                        onClick={() => SendDormitoryRequest()}
                        className="btn btn-primary elevation-1"
                        disabled={!isStep2Valid()}
                    >
                        <i className='fas fa-save mr-2'></i> Submit Request
                    </button>
                </>
            );
        }
    };

    return (
        <>
            <Toast callbackFunction={() => {
                handleClose();
                if (callbackFunction) callbackFunction();
            }} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate
                id={'request_new_dorm'}
                size={'lg'}
                header={
                    <>
                        <b>Request New Dormitory</b>
                        <div className="mt-2">
                            <div className="progress" style={{ height: '5px' }}>
                                <div
                                    className="progress-bar"
                                    role="progressbar"
                                    style={{ width: step === 1 ? '50%' : '100%' }}
                                ></div>
                            </div>
                            <div className="d-flex justify-content-between mt-1">
                                <small style={{ fontSize: '12px' }}>Step 1: Basic Info</small>
                                <small style={{ fontSize: '12px' }}>Step 2: Add-ons</small>
                            </div>
                        </div>
                    </>
                }
                body={step === 1 ? renderStep1() : renderStep2()}
                footer={renderFooter()}
            />
        </>
    )
}

export default TModalRequestNewDorm;
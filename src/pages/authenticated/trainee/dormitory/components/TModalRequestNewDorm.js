/* global $ */
import PersonIcon from '@mui/icons-material/Person';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import Checkbox from '@mui/material/Checkbox';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useGetCurrentUser from '../../../../../hooks/useGetCurrentUser';
import useGetToken from '../../../../../hooks/useGetToken';
import useShowSubmitLoader from '../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../hooks/useShowToaster';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import DragDropFileInput from '../../../components/DragDropFileInput';
import ModalTemplate from '../../../components/ModalTemplate';
import CustomDateRangePicker from './CustomDateRangePicker';

const TModalRequestNewDorm = ({ callbackFunction }) => {
    const [forType, setForType] = useState('');
    const [roomType, setRoomType] = useState('');
    const [mc, setMC] = useState(null);
    const [fromDate, setFromDate] = useState(null);
    const [purpose, setPurpose] = useState(null);
    const [toDate, setToDate] = useState(null);
    const [single_occupancy, setSingle_occupancy] = useState(null);
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { userData } = useGetCurrentUser();
    const { setOpenToast, Toast, setToastMessage, setToastStatus } = useShowToaster();
    const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();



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
            formData.append('single_occupancy', single_occupancy || 'NO');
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
            // return console.log(error);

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
        setForType('');
        setRoomType('');
        setMC(null);
        setFromDate(null);
        setToDate(null);
        $(`#request_new_dorm`).modal('hide');
    }

    // Calculate minimum date (today)
    const minDate = new Date();

    return (
        <>
            <Toast callbackFunction={() => {
                handleClose();
                if (callbackFunction) callbackFunction();
            }} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate
                id={'request_new_dorm'}
                size={'md'}
                header={<b>Request New Dormitory</b>}
                body={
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
                                            Before You Proceed
                                        </h6>
                                    </div>
                                    <p className="mb-0" style={{ fontSize: '13px' }}>
                                        Please ensure you select the correct accommodation type and room preference.
                                        <span className="text-danger"> All fields marked with * are required.</span>
                                        Your request will be processed based on availability.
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
                            <div className="col-xl-12">
                                <label className="text-bold" style={{ fontSize: '13px' }}>purpose</label>
                                <textarea
                                    required
                                    className="form-control"
                                    rows="3"
                                    value={purpose}
                                    onChange={(e) => setPurpose(e.target.value)}
                                    placeholder="e.g. sample place holder"
                                />
                            </div>
                            <div>
                                <Checkbox
                                    icon={<PersonOutlineIcon />}
                                    checkedIcon={<PersonIcon />}
                                    defaultChecked={false}
                                    onChange={(event) => {
                                        setSingle_occupancy(event.target.checked ? 'YES' : 'NO');
                                    }}
                                    sx={{
                                        '& .MuiSvgIcon-root': { fontSize: 28 }
                                    }}
                                />
                            </div>
                        </div>

                        {
                            forType === 'COUPLE' &&
                            <div className='my-2'>
                                <DragDropFileInput
                                    label={<div className='mb-2'>Attach Marriage Certificate <span className='text-danger'>*</span></div>}
                                    onChange={(file) => setMC(file)}
                                    required
                                />
                            </div>
                        }
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-2'></i> Close
                        </button>

                        <button type="button" disabled={!forType || !roomType || (forType === "COUPLE" && mc === null)} onClick={() => SendDormitoryRequest()} className="btn btn-primary elevation-1">
                            <i className='fas fa-save mr-2'></i> Submit Request
                        </button>
                    </>
                }
            />
        </>
    )
}

export default TModalRequestNewDorm;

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
//     const [step, setStep] = useState(1);
//     const [forType, setForType] = useState('');
//     const [roomType, setRoomType] = useState('');
//     const [mc, setMC] = useState(null);
//     const [fromDate, setFromDate] = useState(null);
//     const [purpose, setPurpose] = useState('');
//     const [toDate, setToDate] = useState(null);
//     const [single_occupancy, setSingle_occupancy] = useState('NO');

//     // Add-ons state
//     const [addOns, setAddOns] = useState({
//         pillow_case: { checked: false, quantity: 0 },
//         flat_sheet: { checked: false, quantity: 0 },
//         fitted_sheet: { checked: false, quantity: 0 },
//         room_key: { checked: false, quantity: 0 },
//         pail: { checked: false, quantity: 0 },
//         dipper: { checked: false, quantity: 0 },
//         other: { checked: false, specify: '' }
//     });

//     const { url } = useSystemURLCon();
//     const { getToken, removeToken } = useGetToken();
//     const navigate = useNavigate();
//     const { userData } = useGetCurrentUser();
//     const { setOpenToast, Toast, setToastMessage, setToastStatus } = useShowToaster();
//     const { setShowLoader, setProgress, SubmitLoadingAnim } = useShowSubmitLoader();

//     // Validation for step 1
//     const isStep1Valid = () => {
//         if (!forType || !roomType || !fromDate || !toDate || !purpose.trim()) return false;
//         if (forType === 'COUPLE' && !mc) return false;
//         if (fromDate.isAfter(toDate)) return false;
//         return true;
//     };

//     // Validation for step 2 (at least one add-on selected)
//     const isStep2Valid = () => {
//         return Object.values(addOns).some(addOn => addOn.checked);
//     };

//     const handleAddOnChange = (key, field, value) => {
//         setAddOns(prev => {
//             const newAddOns = {
//                 ...prev,
//                 [key]: {
//                     ...prev[key],
//                     [field]: value
//                 }
//             };

//             if (field === 'checked' && value === false) {
//                 if (key === 'other') {
//                     newAddOns[key].specify = '';
//                 } else {
//                     newAddOns[key].quantity = '';
//                 }
//             }

//             return newAddOns;
//         });
//     };

//     const SendDormitoryRequest = async () => {
//         try {
//             setShowLoader(true);
//             setProgress(0);
//             setOpenToast(false);
//             setToastMessage("");

//             // Validate date range
//             if (!fromDate || !toDate) {
//                 throw new Error("Please select a valid date range");
//             }

//             if (fromDate.isAfter(toDate)) {
//                 throw new Error("End date must be after start date");
//             }

//             const token = getToken('csrf-token');
//             const formData = new FormData();
//             formData.append('forType', forType);
//             formData.append('is_air_conditioned', roomType);
//             formData.append('startDate', fromDate.format('YYYY-MM-DD'));
//             formData.append('endDate', toDate.format('YYYY-MM-DD'));
//             formData.append('purpose', purpose);
//             formData.append('single_occupancy', single_occupancy);

//             // Append add-ons
//             Object.entries(addOns).forEach(([key, value]) => {
//                 if (value.checked) {
//                     if (key === 'other') {
//                         formData.append(`addon_${key}`, value.specify);
//                     } else {
//                         formData.append(`addon_${key}`, value.quantity || 1);
//                     }
//                 }
//             });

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
//             console.log(error);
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
//         setStep(1);
//         setForType('');
//         setRoomType('');
//         setMC(null);
//         setFromDate(null);
//         setToDate(null);
//         setPurpose('');
//         setSingle_occupancy('NO');
//         setAddOns({
//             pillow_case: { checked: false, quantity: '' },
//             flat_sheet: { checked: false, quantity: '' },
//             fitted_sheet: { checked: false, quantity: '' },
//             room_key: { checked: false, quantity: '' },
//             pail: { checked: false, quantity: '' },
//             dipper: { checked: false, quantity: '' },
//             other: { checked: false, specify: '' }
//         });
//         $(`#request_new_dorm`).modal('hide');
//     }

//     const renderStep1 = () => {
//         return (
//             <>
//                 <div className='row'>
//                     <div className='col-xl-12 mb-3'>
//                         <div className="border rounded p-3" style={{
//                             backgroundColor: '#f8f9fa',
//                             borderColor: '#e9ecef'
//                         }}>
//                             <div className="d-flex align-items-center mb-2">
//                                 <span className="material-icons-outlined mr-2 text-warning" style={{ fontSize: '16px' }}>
//                                     warning
//                                 </span>
//                                 <h6 className="mb-0" style={{ fontSize: '14px', fontWeight: '600' }}>
//                                     Step 1 of 2: Basic Information
//                                 </h6>
//                             </div>
//                             <p className="mb-0" style={{ fontSize: '13px' }}>
//                                 Please provide your room type, date range, and purpose.
//                                 <span className="text-danger"> All fields marked with * are required.</span>
//                             </p>
//                         </div>
//                     </div>
//                     <div className='col-xl-4'>
//                         <FormControl size='small' fullWidth margin='dense' variant="outlined">
//                             <InputLabel id="demo-simple-forType" style={{ fontSize: '14px' }}>For <span className='text-danger'>*</span></InputLabel>
//                             <Select
//                                 labelId="demo-simple-forType"
//                                 id="demo-simple-select-forType"
//                                 value={forType}
//                                 label="For"
//                                 required
//                                 onChange={(e) => {
//                                     setForType(e.target.value);
//                                     setMC(null);
//                                 }}
//                             >
//                                 <MenuItem value={userData?.gender} style={{ fontSize: '14px' }}>{userData?.gender}</MenuItem>
//                                 <MenuItem value="COUPLE" style={{ fontSize: '14px' }}>COUPLE</MenuItem>
//                             </Select>
//                         </FormControl>
//                     </div>
//                     <div className='col-xl-8'>
//                         <FormControl size='small' fullWidth margin='dense' variant="outlined">
//                             <InputLabel id="demo-simple-roomType" style={{ fontSize: '14px' }}>Room Type <span className='text-danger'>*</span></InputLabel>
//                             <Select
//                                 labelId="demo-simple-roomType"
//                                 id="demo-simple-select-roomType"
//                                 required
//                                 value={roomType}
//                                 label="Room Type"
//                                 onChange={(e) => setRoomType(e.target.value)}
//                             >
//                                 <MenuItem value="YES" style={{ fontSize: '14px' }}>AIR-CONDITIONED</MenuItem>
//                                 <MenuItem value="NO" style={{ fontSize: '14px' }}>NON-AIRCON</MenuItem>
//                             </Select>
//                         </FormControl>
//                     </div>
//                     <div className='col-xl-12 mt-3'>
//                         <label style={{ fontSize: '14px', marginBottom: '4px', display: 'block' }}>
//                             Date Range <span className='text-danger'>*</span>
//                         </label>
//                         <LocalizationProvider dateAdapter={AdapterDayjs}>
//                             <CustomDateRangePicker
//                                 value={[fromDate, toDate]}
//                                 onChange={(from, to) => {
//                                     setFromDate(from);
//                                     setToDate(to);
//                                 }}
//                                 size="small"
//                                 placeholder="Select your stay period"
//                             />
//                         </LocalizationProvider>
//                         <small className="text-muted" style={{ fontSize: '12px', display: 'block', marginTop: '4px' }}>
//                             Select your intended check-in and check-out dates
//                         </small>
//                     </div>
//                     <div className="col-xl-12 mt-3">
//                         <label className="text-bold" style={{ fontSize: '13px' }}>Purpose <span className='text-danger'>*</span></label>
//                         <textarea
//                             required
//                             className="form-control"
//                             rows="3"
//                             value={purpose}
//                             onChange={(e) => setPurpose(e.target.value)}
//                             placeholder="Please state the purpose of your stay..."
//                         />
//                     </div>
//                     <div className="col-xl-12 mt-3">
//                         <div className="d-flex align-items-center">
//                             <Checkbox
//                                 icon={<PersonOutlineIcon />}
//                                 checkedIcon={<PersonIcon />}
//                                 checked={single_occupancy === 'YES'}
//                                 onChange={(event) => {
//                                     setSingle_occupancy(event.target.checked ? 'YES' : 'NO');
//                                 }}
//                                 sx={{
//                                     '& .MuiSvgIcon-root': { fontSize: 28 }
//                                 }}
//                             />
//                             <span style={{ fontSize: '14px' }}>Single Occupancy</span>
//                         </div>
//                         <small className="text-muted" style={{ fontSize: '12px', marginLeft: '40px' }}>
//                             Check this if you prefer to occupy the room alone
//                         </small>
//                     </div>
//                 </div>

//                 {
//                     forType === 'COUPLE' &&
//                     <div className='my-2'>
//                         <DragDropFileInput
//                             label={<div className='mb-2'>Attach Marriage Certificate <span className='text-danger'>*</span></div>}
//                             onChange={(file) => setMC(file)}
//                             required
//                         />
//                     </div>
//                 }
//             </>
//         );
//     };

//     const renderStep2 = () => {
//         return (
//             <>
//                 <div className='row'>
//                     <div className='col-xl-12 mb-3'>
//                         <div className="border rounded p-3" style={{
//                             backgroundColor: '#f8f9fa',
//                             borderColor: '#e9ecef'
//                         }}>
//                             <div className="d-flex align-items-center mb-2">
//                                 <span className="material-icons-outlined mr-2 text-primary" style={{ fontSize: '16px' }}>
//                                     check_circle
//                                 </span>
//                                 <h6 className="mb-0" style={{ fontSize: '14px', fontWeight: '600' }}>
//                                     Step 2 of 2: Additional Items
//                                 </h6>
//                             </div>
//                             <p className="mb-0" style={{ fontSize: '13px' }}>
//                                 Select any additional items you need. Please specify quantities where applicable.
//                                 <span className="text-danger"> At least one item is required.</span>
//                             </p>
//                         </div>
//                     </div>

//                     <div className="col-xl-12">
//                         <table className="table table-sm">
//                             <thead>
//                                 <tr>
//                                     <th style={{ fontSize: '14px' }}>Select</th>
//                                     <th style={{ fontSize: '14px' }}>Item</th>
//                                     <th style={{ fontSize: '14px' }}>Quantity</th>
//                                 </tr>
//                             </thead>
//                             <tbody>
//                                 {[
//                                     { key: 'pillow_case', label: 'Pillow Case' },
//                                     { key: 'flat_sheet', label: 'Flat Sheet' },
//                                     { key: 'fitted_sheet', label: 'Fitted Sheet' },
//                                     { key: 'room_key', label: 'Room Key' },
//                                     { key: 'pail', label: 'Pail' },
//                                     { key: 'dipper', label: 'Dipper' }
//                                 ].map((item) => (
//                                     <tr
//                                         key={item.key}
//                                         style={{
//                                             cursor: 'pointer',
//                                             backgroundColor: addOns[item.key].checked ? '#f0f8ff' : 'transparent'
//                                         }}
//                                         onClick={(e) => {
//                                             if (e.target.type !== 'checkbox' && e.target.type !== 'number') {
//                                                 handleAddOnChange(item.key, 'checked', !addOns[item.key].checked);
//                                             }
//                                         }}
//                                     >
//                                         <td onClick={(e) => e.stopPropagation()}>
//                                             <Checkbox
//                                                 size="small"
//                                                 checked={addOns[item.key].checked}
//                                                 onChange={(e) => handleAddOnChange(item.key, 'checked', e.target.checked)}
//                                             />
//                                         </td>
//                                         <td style={{ fontSize: '14px', verticalAlign: 'middle' }}>{item.label}</td>
//                                         <td onClick={(e) => e.stopPropagation()}>
//                                             <input
//                                                 type="number"
//                                                 className="form-control form-control-sm"

//                                                 value={addOns[item.key].quantity}
//                                                 onChange={(e) => handleAddOnChange(item.key, 'quantity', parseInt(e.target.value))}
//                                                 disabled={!addOns[item.key].checked}
//                                                 style={{ fontSize: '13px' }}
//                                             />
//                                         </td>
//                                     </tr>
//                                 ))}
//                                 <tr
//                                     style={{
//                                         cursor: 'pointer',
//                                         backgroundColor: addOns.other.checked ? '#f0f8ff' : 'transparent'
//                                     }}
//                                     onClick={(e) => {
//                                         if (e.target.type !== 'checkbox' && e.target.type !== 'text') {
//                                             handleAddOnChange('other', 'checked', !addOns.other.checked);
//                                         }
//                                     }}
//                                 >
//                                     <td onClick={(e) => e.stopPropagation()}>
//                                         <Checkbox
//                                             size="small"
//                                             checked={addOns.other.checked}
//                                             onChange={(e) => handleAddOnChange('other', 'checked', e.target.checked)}
//                                         />
//                                     </td>
//                                     <td style={{ fontSize: '14px', verticalAlign: 'middle' }}>Other (please specify)</td>
//                                     <td colSpan="2" onClick={(e) => e.stopPropagation()}>
//                                         <input
//                                             type="text"
//                                             className="form-control form-control-sm"
//                                             value={addOns.other.specify}
//                                             onChange={(e) => handleAddOnChange('other', 'specify', e.target.value)}
//                                             disabled={!addOns.other.checked}
//                                             placeholder="Specify other item"
//                                             style={{ fontSize: '13px' }}
//                                         />
//                                     </td>
//                                 </tr>
//                             </tbody>
//                         </table>
//                     </div>
//                 </div>
//             </>
//         );
//     };

//     const renderFooter = () => {
//         if (step === 1) {
//             return (
//                 <>
//                     <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
//                         <i className='fas fa-times text-danger mr-2'></i> Close
//                     </button>
//                     <button
//                         type="button"
//                         onClick={() => setStep(2)}
//                         className="btn btn-primary elevation-1"
//                         disabled={!isStep1Valid()}
//                     >
//                         <i className='fas fa-arrow-right mr-2'></i> Next
//                     </button>
//                 </>
//             );
//         } else {
//             return (
//                 <>
//                     <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => setStep(1)}>
//                         <i className='fas fa-arrow-left mr-2'></i> Back
//                     </button>
//                     <button
//                         type="button"
//                         onClick={() => SendDormitoryRequest()}
//                         className="btn btn-primary elevation-1"
//                         disabled={!isStep2Valid()}
//                     >
//                         <i className='fas fa-save mr-2'></i> Submit Request
//                     </button>
//                 </>
//             );
//         }
//     };

//     return (
//         <>
//             <Toast callbackFunction={() => {
//                 handleClose();
//                 if (callbackFunction) callbackFunction();
//             }} />
//             <SubmitLoadingAnim cls='loader' />

//             <ModalTemplate
//                 id={'request_new_dorm'}
//                 size={'lg'}
//                 header={
//                     <>
//                         <b>Request New Dormitory</b>
//                         <div className="mt-2">
//                             <div className="progress" style={{ height: '5px' }}>
//                                 <div
//                                     className="progress-bar"
//                                     role="progressbar"
//                                     style={{ width: step === 1 ? '50%' : '100%' }}
//                                 ></div>
//                             </div>
//                             <div className="d-flex justify-content-between mt-1">
//                                 <small style={{ fontSize: '12px' }}>Step 1: Basic Info</small>
//                                 <small style={{ fontSize: '12px' }}>Step 2: Add-ons</small>
//                             </div>
//                         </div>
//                     </>
//                 }
//                 body={step === 1 ? renderStep1() : renderStep2()}
//                 footer={renderFooter()}
//             />
//         </>
//     )
// }

// export default TModalRequestNewDorm;
/* global $ */
/* global Wizard */
import { Checkbox, FormControl, FormControlLabel, FormGroup, IconButton, InputLabel, MenuItem, Select, TextField } from "@mui/material";
import PageName from "../../../../components/PageName";
import { useEffect, useState } from "react";
import usePhotoToBase64 from "../../../../../../hooks/usePhotoToBase64";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import DormitoryRequestPurposeList from "../../../../../../context/DormitoryRequestPurposeList";
import useSystemURLCon from "../../../../../../hooks/useSystemURLCon";
import useGetToken from "../../../../../../hooks/useGetToken";
import { useNavigate } from "react-router-dom";
import SkeletonLoader from "../../../../components/SkeletonLoader/SkeletonLoader";
import axios from "axios";

const OURequestDormitory = () => {
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();

    const { GenerateBase64 } = usePhotoToBase64();
    const [forType, setForType] = useState('');
    const [isAirConditioned, setIsAirConditioned] = useState('');
    const [isSingleAccommodation, setIsSingleAccommodation] = useState('');
    const [supportingDocument, setSupportingDocument] = useState('');
    const [fromDate, setFromDate] = useState(null);
    const [isFetching, setIsFetching] = useState(true);
    const [toDate, setToDate] = useState(null);
    const [purpose, setPurpose] = useState("");
    const [otherPurpose, setOtherPurpose] = useState("");
    const [availableSupplies, setAvailableSupplies] = useState([]);
    const purposeList = DormitoryRequestPurposeList();

    // const GetAvailableSupplies = async (isInitialLoad) => {
    //     try {
    //         setIsFetching(isInitialLoad);

    //         const token = getToken('csrf-token');
    //         const response = await axios.post(`${url}/admin/dormitory/create-walk-in-request/get_available_supplies`, {}, {
    //             headers: {
    //                 Authorization: `Bearer ${token}`
    //             }
    //         });
            
    //         const availableSuppliesData = response.data.availableSupplies.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
    //         setAvailableSupplies(availableSuppliesData);
    //     } catch (error) {
    //         if(error.response.status === 500) {
    //             removeToken('csrf-token');
    //             navigate('/access-denied');
    //         } else {

    //         }
    //     } finally {
    //         setIsFetching(false);
    //     }
    // }

    // useEffect(() => {
    //     GetAvailableSupplies(true);
    //     return () => {};
    // }, []);

    useEffect(() => {
        if ($(".basicwizard").length > 0) {
            new Wizard(".basicwizard", {
                validate: true,
                progress: true
            });
        }
    }, []);

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Dormitory',
                    'last' : false
                }, 
                {
                    'name' : 'Request Dormitory',
                    'last' : true,
                    'address' : '/welcome/admin/dormitory/request-dormitory'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            {
                                !isFetching 
                                    ? <SkeletonLoader />
                                    : <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white basicwizard">
                                        <div className="card-header border-0 py-0">
                                            <ul className="nav nav-tabs small sr-only" id="custom-tabs-header-tab" role="tablist">
                                                <li className="nav-item">
                                                    <a className="nav-link active rounded-0" id="custom-tabs-1-tab" data-toggle="pill" href="#custom-tabs-1" role="tab" aria-controls="custom-tabs-1" aria-selected="true">
                                                        I.
                                                    </a>
                                                </li>

                                                <li className="nav-item">
                                                    <a className="nav-link rounded-0" id="custom-tabs-2-tab" data-toggle="pill" href="#custom-tabs-2" role="tab" aria-controls="custom-tabs-2" aria-selected="true">
                                                        II.
                                                    </a>
                                                </li>

                                                <li className="nav-item">
                                                    <a className="nav-link rounded-0" id="custom-tabs-3-tab" data-toggle="pill" href="#custom-tabs-3" role="tab" aria-controls="custom-tabs-3" aria-selected="true">
                                                        III.
                                                    </a>
                                                </li>
                                            </ul>
                                        </div>

                                        <div className="card-body">
                                            <div className="tab-content" id="custom-tabs-four-tabContent">
                                                <div className="tab-pane fade show active" id="custom-tabs-1" role="tabpanel" aria-labelledby="custom-tabs-1-tab">
                                                    <div className="row">
                                                        <div className="col-xl-3">
                                                            <FormControl fullWidth margin='dense'>
                                                                <InputLabel id="demo-simple-occupantStatus-label">Occupant Status <span className='text-danger'>*</span></InputLabel>
                                                                <Select
                                                                    required
                                                                    readOnly
                                                                    disabled
                                                                    labelId="demo-simple-occupantStatus-label"
                                                                    id="demo-simple-occupantStatus"
                                                                    value="NMP PERSONNEL (REGULAR/JOW)"
                                                                    label="Occupant Status"
                                                                >
                                                                    <MenuItem value="NMP PERSONNEL (REGULAR/JOW)">NMP PERSONNEL (REGULAR/JOW)</MenuItem>
                                                                </Select>
                                                            </FormControl>
                                                        </div>

                                                        <div className="col-xl-3">
                                                            <FormControl fullWidth margin='dense'>
                                                                <InputLabel id="demo-simple-for-label">For <span className='text-danger'>*</span></InputLabel>
                                                                <Select
                                                                    required
                                                                    labelId="demo-simple-for-label"
                                                                    id="demo-simple-for"
                                                                    value={forType}
                                                                    label="For"
                                                                    onChange={(e) => setForType(e.target.value)}
                                                                >
                                                                    <MenuItem value="MALE">MALE</MenuItem>
                                                                    <MenuItem value="FEMALE">FEMALE</MenuItem>
                                                                    <MenuItem value="COUPLE">COUPLE</MenuItem>
                                                                </Select>
                                                            </FormControl>
                                                        </div>

                                                        <div className="col-xl-3">
                                                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                                <DemoContainer sx={{ marginBottom: '2px' }} components={['DatePicker']}>
                                                                    <DatePicker 
                                                                        value={fromDate} 
                                                                        minDate={dayjs().add(1, 'day')}
                                                                        onChange={(e) => setFromDate(e)} 
                                                                        label={<p>From <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                                                    />
                                                                </DemoContainer>
                                                            </LocalizationProvider>
                                                        </div>

                                                        <div className="col-xl-3">
                                                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                                <DemoContainer sx={{ marginBottom: '2px' }} components={['DatePicker']}>
                                                                    <DatePicker 
                                                                        value={toDate} 
                                                                        minDate={fromDate && fromDate.add(1, 'day')}
                                                                        onChange={(e) => setToDate(e)} 
                                                                        label={<p>To <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                                                    />
                                                                </DemoContainer>
                                                            </LocalizationProvider>

                                                        </div>

                                                        
                                                        {
                                                            forType === "COUPLE" &&
                                                            <div className="col-xl-6">
                                                                <TextField
                                                                    fullWidth
                                                                    margin='dense'
                                                                    required
                                                                    label="Attach Supporting Document"
                                                                    variant="outlined"
                                                                    type="file"
                                                                    slotProps={{ 
                                                                        input: {
                                                                            inputProps: {
                                                                                accept: "image/*"
                                                                            },
                                                                        },
                                                                    }}
                                                                    onChange={async (e) => await GenerateBase64(e.target.files[0]).then((base64) => setSupportingDocument(base64))}
                                                                    focused
                                                                />
                                                            </div>
                                                        }

                                                        <div className={`col-xl-${forType === "COUPLE" ? '6' : '12'}`}>
                                                            <FormControl fullWidth margin="dense">
                                                                <InputLabel id="demo-simple-purpose-label">Purpose <span className='text-danger'>*</span></InputLabel>
                                                                <Select
                                                                    required
                                                                    labelId="demo-simple-purpose-label"
                                                                    id="demo-simple-purpose"
                                                                    value={purpose}
                                                                    label="Purpose"
                                                                    onChange={(e) => setPurpose(e.target.value)}
                                                                >
                                                                    {
                                                                        purposeList.map((p, i) => (
                                                                            <MenuItem key={i} value={p.id}>{ p.text }</MenuItem>
                                                                        ))
                                                                    }
                                                                </Select>
                                                            </FormControl>
                                                        </div>

                                                        {
                                                            purpose === "reason13" &&
                                                            <div className="col-xl-12">
                                                                <TextField
                                                                    margin='dense'
                                                                    fullWidth
                                                                    id="outlined-multiline-static-header-1"
                                                                    label={<><span>Other Purpose <span className='text-danger'>*</span></span></>}
                                                                    multiline
                                                                    value={otherPurpose}
                                                                    onChange={(e) => setOtherPurpose(e.target.value)}
                                                                    rows={5}
                                                                />
                                                            </div>
                                                        }

                                                        <div className="col-xl-12 mt-2">
                                                            <FormGroup fullWidth>
                                                                <FormControlLabel sx={{ mb: 0 }} control={<Checkbox onChange={() => setIsAirConditioned(!isAirConditioned)} />} label="Air-conditioned" />
                                                            </FormGroup>
                                                        </div>

                                                        <div className="col-xl-12">
                                                            <FormGroup fullWidth>
                                                                <FormControlLabel sx={{ my: 0 }} control={<Checkbox onChange={() => setIsSingleAccommodation(!isSingleAccommodation)} />} label="Single Accommodation" />
                                                            </FormGroup>
                
                                                            {
                                                                isSingleAccommodation &&
                                                                <div className='alert alert-light mb-0 mt-1'>
                                                                    <strong>Note:</strong> Please be advised that the rate for single accomodation is calculated based on a minimum of two full-paying occupants.
                                                                </div>
                                                            }
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="tab-pane fade" id="custom-tabs-2" role="tabpanel" aria-labelledby="custom-tabs-2-tab">
                                                    
                                                </div>
                                                
                                                <div className="tab-pane fade" id="custom-tabs-3" role="tabpanel" aria-labelledby="custom-tabs-3-tab"></div>
                                            </div>
                                        </div>

                                        <div className="card-footer bg-white border-top pb-3 pt-0">
                                            <div id="bar" className="progress my-3" style={{ height: '7px' }}>
                                                <div className="bar progress-bar progress-bar-striped progress-bar-animated bg-primary"></div>
                                            </div>

                                            <div className="row">
                                                <div className="text-left col-4 pt-2 counter"></div>
                                                
                                                <div className="col-8 text-right">
                                                    <a href="#" className="previous btn btn-default">
                                                        <i className="fas fa-arrow-left mr-1"></i> Back
                                                    </a>

                                                    <a href="#" className="next btn btn-primary elevation-1 mx-1">
                                                        Next <i className="fas fa-arrow-right ml-1"></i>
                                                    </a>

                                                    <button type='button' className={`submitRegistration ml-1 finish btn btn-primary elevation-1 sr-only`}>
                                                        <i className="fas fa-plane mr-1"></i> Submit Request
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                            }
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default OURequestDormitory;
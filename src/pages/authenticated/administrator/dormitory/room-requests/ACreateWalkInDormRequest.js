import { useEffect, useState } from 'react';
import PageName from '../../../components/PageName';
import axios from 'axios';
import useGetToken from '../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import { Autocomplete, Box, FormControl, IconButton, InputAdornment, InputLabel, MenuItem, OutlinedInput, Select, TextField, Tooltip, Typography } from '@mui/material';
import QRScannerTemplate from "../../../components/QRScannerTemplate/QRScannerTemplate";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import usePhotoToBase64 from '../../../../../hooks/usePhotoToBase64';
import useGetCurrentUser from '../../../../../hooks/useGetCurrentUser';
import NoDataFound from '../../../components/NoDataFound';

const ACreateWalkInDormRequest = () => {
    const { GenerateBase64 } = usePhotoToBase64();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();

    const { url, urlWithoutToken } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [isFetchingRooms, setIsFetchingRooms] = useState(false);
    const [availableRooms, setAvailableRooms] = useState([]);
    const [boarders, setBoarders] = useState([]);
    const [boarder, setBoarder] = useState(null);
    const [forType, setForType] = useState('');
    const [roomType, setRoomType] = useState('');
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);
    const [supportingDocument, setSupportingDocument] = useState('');

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    const GetUsers = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/masterlist/user/get_users`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log(response.data.users);
            setBoarders(response.data.users);
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    const GetAvailableRooms = async () => {
        try {
            setIsFetchingRooms(true);

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('userId', boarder.id);
            formData.append('room_for_type', forType);
            formData.append('room_type', roomType);

            const response = await axios.post(`${url}/admin/dormitory/create-walk-in-request/get_available_rooms`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            console.log(response.data.rooms);
            
            const processedData = response.data.rooms.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setAvailableRooms(processedData);
        } catch (error) {
            return console.log(error);
            
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetchingRooms(false);
        }
    }

    useEffect(() => {
        GetUsers(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(boarder && roomType && forType) {
            GetAvailableRooms();
        }
    }, [boarder, roomType, forType]);

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Dormitory',
                    'last' : false
                }, 
                {
                    'name' : 'Create Walk-in Request',
                    'last' : true,
                    'address' : '/welcome/admin/dormitory/create-walk-in-requests'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            {
                                modalIndex === 0 &&
                                <QRScannerTemplate 
                                    id={modalOpenId}
                                    callbackFunction={(e) => {
                                        setIsModalOpen('NO');
                                        setModalData(null);
                                        setModalIndex(null);

                                        if(e) {
                                            setAvailableRooms([]);
                                            setForType('');
                                            setRoomType('');
                                            setFromDate(null);
                                            setToDate(null);
                                            setSupportingDocument('');
                                            setBoarder(boarders.find((b) => b.id === e));
                                        }
                                    }}
                                />
                            }

                            <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    {
                                        isFetching
                                            ? <SkeletonLoader onViewMode={'update'} />
                                            : <>
                                                <div className="row">
                                                    <div className="col-xl-6">
                                                        <FormControl fullWidth margin='dense' variant="outlined">
                                                            <Autocomplete
                                                                disablePortal
                                                                options={boarders}
                                                                value={boarder && boarders.find((m) => Number(m.id) === Number(boarder.id))}
                                                                getOptionLabel={(option) => boarder ? `#${option.id}` + ' - ' + option.fname + ' ' + (option.mname ?? '') + ' ' + (option.lname ?? '') + ' ' + (option.suffix ?? '') : ''}
                                                                onChange={(e, value) => {
                                                                    if(value) {
                                                                        setAvailableRooms([]);
                                                                        setForType('');
                                                                        setRoomType('');
                                                                        setFromDate(null);
                                                                        setToDate(null);
                                                                        setSupportingDocument('');
                                                                        setBoarder(value);
                                                                    }
                                                                }}
                                                                fullWidth
                                                                renderOption={(props, option) => (
                                                                    <li {...props}>
                                                                        <Box>
                                                                            <Typography variant="body1">{ option.fname + ' ' + (option.mname ?? '') + ' ' + (option.lname ?? '') + ' ' + (option.suffix ?? '') }</Typography>
                                                                            <Typography variant="body2" color="text.secondary">
                                                                                { option.id }
                                                                            </Typography>
                                                                        </Box>
                                                                    </li>
                                                                )}
                                                                sx={{ 
                                                                    '& .MuiAutocomplete-clearIndicator': {
                                                                        visibility: 'visible'
                                                                    }
                                                                }}
                                                                renderInput={(params) => 
                                                                    <TextField 
                                                                        {...params} 
                                                                        label={<>Boarder <span className="text-danger">*</span></>}
                                                                        InputProps={{
                                                                            ...params.InputProps,
                                                                            endAdornment: (
                                                                                <InputAdornment position="end">
                                                                                    { params.InputProps.endAdornment }

                                                                                    <Tooltip title="Find in QR">
                                                                                        <IconButton data-toggle="modal" data-target={`#qr_code_scanner_0`} onClick={() => {
                                                                                            setIsModalOpen('YES');
                                                                                            setModalOpenId(0);
                                                                                            setModalIndex(0);
                                                                                            setModalData(null);
                                                                                        }}>
                                                                                            <span className="material-icons-outlined">qr_code</span>
                                                                                        </IconButton>
                                                                                    </Tooltip>
                                                                                </InputAdornment>
                                                                            ),
                                                                        }}
                                                                    />
                                                                }
                                                            />
                                                        </FormControl>
                                                    </div>

                                                    <div className="col-xl-3">
                                                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                            <DemoContainer components={['DatePicker']}>
                                                                <DatePicker 
                                                                    minDate={dayjs().add(1, 'day')}
                                                                    value={fromDate} 
                                                                    onChange={(e) => setFromDate(e)} 
                                                                    label={<p>From <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                                                />
                                                            </DemoContainer>
                                                        </LocalizationProvider>
                                                    </div>

                                                    <div className="col-xl-3">
                                                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                            <DemoContainer components={['DatePicker']}>
                                                                <DatePicker 
                                                                    minDate={fromDate}
                                                                    maxDate={fromDate && fromDate.add(12, 'day')}
                                                                    value={toDate} 
                                                                    onChange={(e) => setToDate(e)} 
                                                                    label={<p>To <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                                                />
                                                            </DemoContainer>
                                                        </LocalizationProvider>
                                                    </div>

                                                    <div className="col-xl-3">
                                                        <FormControl fullWidth margin='dense'>
                                                            <InputLabel id="demo-simple-roomType-label">Room Type <span className='text-danger'>*</span></InputLabel>
                                                            <Select
                                                                required
                                                                disabled={!boarder}
                                                                labelId="demo-simple-roomType-label"
                                                                id="demo-simple-roomType"
                                                                value={roomType}
                                                                label="Room Type"
                                                                onChange={(e) => setRoomType(e.target.value)}
                                                            >
                                                                <MenuItem value="YES">AIR-CONDITIONED</MenuItem>
                                                                <MenuItem value="NO">NOT AIR-CONDITIONED</MenuItem>
                                                            </Select>
                                                        </FormControl>
                                                    </div>

                                                    <div className="col-xl-3">
                                                        <FormControl fullWidth margin='dense'>
                                                            <InputLabel id="demo-simple-forType-label">For <span className='text-danger'>*</span></InputLabel>
                                                            <Select
                                                                required
                                                                labelId="demo-simple-forType-label"
                                                                id="demo-simple-forType"
                                                                value={forType}
                                                                label="For"
                                                                onChange={(e) => {
                                                                    setForType(e.target.value);
                                                                    setSupportingDocument(null);
                                                                }}
                                                            >
                                                                <MenuItem value="MALE">MALE</MenuItem>
                                                                <MenuItem value="FEMALE">FEMALE</MenuItem>
                                                                <MenuItem value="COUPLE">COUPLE</MenuItem>
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                    
                                                    {
                                                        forType === "COUPLE" &&
                                                        <div className="col-xl-3">
                                                            <TextField
                                                                fullWidth
                                                                margin='dense'
                                                                required
                                                                label="Attach Supporting Document"
                                                                variant="outlined"
                                                                type="file"
                                                                onChange={async (e) => await GenerateBase64(e.target.files[0]).then((base64) => setSupportingDocument(base64))}
                                                                focused
                                                            />
                                                        </div>
                                                    }
                                                    
                                                    <div className="col-xl-12 mt-3">
                                                        <label htmlFor="">Available Rooms:</label>

                                                        {
                                                            isFetchingRooms
                                                                ? <SkeletonLoader onViewMode={'update'} />
                                                                : availableRooms.length > 0 
                                                                    ? <></>
                                                                    : <NoDataFound message={'No available rooms found.'} />
                                                        }
                                                    </div>
                                                </div>
                                            </>
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default ACreateWalkInDormRequest;
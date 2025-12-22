import { useEffect, useState } from 'react';
import PageName from '../../../components/PageName';
import axios from 'axios';
import useGetToken from '../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import { Autocomplete, Box, Chip, FormControl, IconButton, InputAdornment, InputLabel, MenuItem, OutlinedInput, Select, TextField, Tooltip, Typography } from '@mui/material';
import QRScannerTemplate from "../../../components/QRScannerTemplate/QRScannerTemplate";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import usePhotoToBase64 from '../../../../../hooks/usePhotoToBase64';
import useGetCurrentUser from '../../../../../hooks/useGetCurrentUser';
import NoDataFound from '../../../components/NoDataFound';
import DropdownMenu from '../../../components/DropdowMenu';
import NMPDataTable from '../../../components/NMPDataTable/NMPDataTable';
import AModalChooseDormitory from './components/AModalChooseDormitory';

const ACreateWalkInDormRequest = () => {
    const { GenerateBase64 } = usePhotoToBase64();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();

    const { url, urlWithoutToken } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [isFetchingRooms, setIsFetchingRooms] = useState(false);
    const [availableDorms, setAvailableDorms] = useState([]);
    const [boarders, setBoarders] = useState([]);
    const [boarder, setBoarder] = useState(null);
    const [forType, setForType] = useState('');
    const [roomType, setRoomType] = useState('');
    const [supportingDocument, setSupportingDocument] = useState('');

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    const GetUsers = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            // const response = await axios.get(`${url}/admin/masterlist/user/get_users`, {
            //     headers: {
            //         Authorization: `Bearer ${token}`
            //     }
            // });

            const users = [
                {
                    "id": 20250005,
                    "fname": "KARYN",
                    "lname": "LEBLANC",
                    "mname": "CALLIE CUNNINGHAM",
                    "suffix": null,
                    "email": "allenalfred.beato4@gmail.com",
                    "gender": null,
                    "email_verified_at": "2025-12-13 13:46:57",
                    "birthdate": "2025-12-10",
                    "role": "TRAINER",
                    "credit_amount": "0.00",
                    "isSocial": "NO",
                    "dark_mode": "light",
                    "status": "ACTIVE",
                    "profile_picture": "default-avatar.png",
                    "qr": "202500001.png",
                    "created_at": "2025-12-13T05:44:58.000000Z",
                    "updated_at": "2025-12-13T05:46:57.000000Z",
                    "trainee_enrolled_courses_count": 0,
                    "has_data_count": 0
                },
                {
                    "id": 202500001,
                    "fname": "ISAAC",
                    "lname": "RITA",
                    "mname": "SQSQS",
                    "suffix": "Sr.",
                    "email": "isaacrita47@gmail.com",
                    "gender": "MALE",
                    "email_verified_at": "2025-11-22 15:52:40",
                    "birthdate": "2025-11-12",
                    "role": "TRAINEE",
                    "credit_amount": "0.00",
                    "isSocial": "NO",
                    "dark_mode": "light",
                    "status": "ACTIVE",
                    "profile_picture": "1766125775_6944f0cf17f9e.jpg",
                    "qr": "202500001.png",
                    "created_at": "2025-11-22T07:52:40.000000Z",
                    "updated_at": "2025-12-22T00:18:57.000000Z",
                    "trainee_enrolled_courses_count": 9,
                    "has_data_count": 772
                },
                {
                    "id": 202500003,
                    "fname": "SAMPLE",
                    "lname": "SAMPLE",
                    "mname": "SAMPLE",
                    "suffix": "JR.",
                    "email": "johnbryanjavellana2@gmail.com",
                    "gender": "FEMALE",
                    "email_verified_at": "2025-11-22 15:52:40",
                    "birthdate": "2002-12-15",
                    "role": "TRAINER",
                    "credit_amount": "0.00",
                    "isSocial": "YES",
                    "dark_mode": "light",
                    "status": "ACTIVE",
                    "profile_picture": "default-avatar.png",
                    "qr": "202500001.png",
                    "created_at": "2025-11-24T00:09:07.000000Z",
                    "updated_at": "2025-12-16T09:40:02.000000Z",
                    "trainee_enrolled_courses_count": 0,
                    "has_data_count": 118
                },
                {
                    "id": 202500004,
                    "fname": "PROJECTS",
                    "lname": null,
                    "mname": null,
                    "suffix": null,
                    "email": "projects.gdrive.only@gmail.com",
                    "gender": "MALE",
                    "email_verified_at": "2025-11-28 18:46:21",
                    "birthdate": null,
                    "role": "TRAINEE",
                    "credit_amount": "0.00",
                    "isSocial": "YES",
                    "dark_mode": "light",
                    "status": "ACTIVE",
                    "profile_picture": "60e23268-c817-4ecd-9792-39daf4d26eaf.png",
                    "qr": "202500004.png",
                    "created_at": "2025-11-28T10:46:21.000000Z",
                    "updated_at": "2025-11-28T10:54:51.000000Z",
                    "trainee_enrolled_courses_count": 0,
                    "has_data_count": 8
                },
                {
                    "id": 202500006,
                    "fname": "CHRISTEN",
                    "lname": "ALSTON",
                    "mname": "BRITANNI LLOYD",
                    "suffix": null,
                    "email": "vinytaqywu@mailinator.com",
                    "gender": null,
                    "email_verified_at": null,
                    "birthdate": "2025-12-10",
                    "role": "ADMIN-DORMITORY",
                    "credit_amount": "0.00",
                    "isSocial": "NO",
                    "dark_mode": "light",
                    "status": "ACTIVE",
                    "profile_picture": "default-avatar.png",
                    "qr": null,
                    "created_at": "2025-12-13T05:58:32.000000Z",
                    "updated_at": "2025-12-13T05:58:32.000000Z",
                    "trainee_enrolled_courses_count": 0,
                    "has_data_count": 0
                },
                {
                    "id": 202500007,
                    "fname": "SELMA",
                    "lname": "WEST",
                    "mname": "SHANNON BAXTER",
                    "suffix": null,
                    "email": "ryhe@mailinator.com",
                    "gender": null,
                    "email_verified_at": null,
                    "birthdate": "2025-12-10",
                    "role": "ADMIN-DORMITORY",
                    "credit_amount": "0.00",
                    "isSocial": "NO",
                    "dark_mode": "light",
                    "status": "ACTIVE",
                    "profile_picture": "default-avatar.png",
                    "qr": null,
                    "created_at": "2025-12-13T05:59:32.000000Z",
                    "updated_at": "2025-12-13T05:59:32.000000Z",
                    "trainee_enrolled_courses_count": 0,
                    "has_data_count": 0
                },
                {
                    "id": 202500008,
                    "fname": "MONTANA",
                    "lname": "BOWMAN",
                    "mname": "JADEN PEARSON",
                    "suffix": null,
                    "email": "vyjakupefi@mailinator.com",
                    "gender": null,
                    "email_verified_at": null,
                    "birthdate": "2025-12-09",
                    "role": "ADMIN-DORMITORY",
                    "credit_amount": "0.00",
                    "isSocial": "NO",
                    "dark_mode": "light",
                    "status": "ACTIVE",
                    "profile_picture": "default-avatar.png",
                    "qr": null,
                    "created_at": "2025-12-13T06:00:08.000000Z",
                    "updated_at": "2025-12-13T06:00:08.000000Z",
                    "trainee_enrolled_courses_count": 0,
                    "has_data_count": 0
                },
                {
                    "id": 202500009,
                    "fname": "VIELKA",
                    "lname": "ROTH",
                    "mname": "SACHA GEORGE",
                    "suffix": null,
                    "email": "wuzo@mailinator.com",
                    "gender": null,
                    "email_verified_at": null,
                    "birthdate": "2025-12-03",
                    "role": "ADMIN-DORMITORY",
                    "credit_amount": "0.00",
                    "isSocial": "NO",
                    "dark_mode": "light",
                    "status": "ACTIVE",
                    "profile_picture": "default-avatar.png",
                    "qr": null,
                    "created_at": "2025-12-13T06:05:17.000000Z",
                    "updated_at": "2025-12-13T06:05:17.000000Z",
                    "trainee_enrolled_courses_count": 0,
                    "has_data_count": 0
                },
                {
                    "id": 202500010,
                    "fname": "EVSU",
                    "lname": "FOMS",
                    "mname": null,
                    "suffix": null,
                    "email": "fomsevsu@gmail.com",
                    "gender": null,
                    "email_verified_at": "2025-12-20 14:48:57",
                    "birthdate": null,
                    "role": "TRAINEE",
                    "credit_amount": "0.00",
                    "isSocial": "YES",
                    "dark_mode": "light",
                    "status": "ACTIVE",
                    "profile_picture": "a0c2a1f2-5af5-4453-9cce-736c8eb6e2fc.png",
                    "qr": "202500010.png",
                    "created_at": "2025-12-20T06:48:57.000000Z",
                    "updated_at": "2025-12-20T06:49:08.000000Z",
                    "trainee_enrolled_courses_count": 0,
                    "has_data_count": 20
                }
            ];

            // setBoarders(response.data.users);
            setBoarders(users);
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    const GetAvailableDorms = async (isInitialLoad) => {
        try {
            setIsFetchingRooms(isInitialLoad);

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('userId', boarder.id);
            formData.append('room_for_type', forType);
            formData.append('room_type', roomType);

            const response = await axios.post(`${url}/admin/dormitory/create-walk-in-request/get_available_dorms`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            console.log(response.data.dorms);
            
            const processedData = response.data.dorms.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setAvailableDorms(processedData);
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
            GetAvailableDorms(true);
        }
    }, [boarder, roomType, forType]);

    const tableColumns = [
        {
            name: "ID#",
            selector: row => row.id,
            sortable: true,
            width: "130px",
            style: { whiteSpace: "nowrap" },
        },
        {
            name: "Name",
            selector: row => row.room_name,
            sortable: true
        },
        {
            name: "Daily Cost",
            selector: row => `₱${Number(row.room_cost).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            sortable: true
        },
        {
            name: "Type",
            selector: row => row.room_fee_type,
            sortable: true
        },
        {
            name: "Air-conditioned",
            selector: row => row.is_air_conditioned,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.is_air_conditioned} color={row.is_air_conditioned === 'YES' ? 'primary' : 'error'} />
               </div> 
            ),
            sortable: true,
            width: "200px"
        },
        {
            name: "Room Count",
            selector: row => row.rooms_count,
            sortable: true
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'launch',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#choose_dormitory_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'label' : 'Choose Dormitory',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData({
                                ...row,
                                filename: supportingDocument,
                                forType: forType,
                                userId: boarder.id,
                                isAirConditioned: roomType
                            });
                            setModalOpenId(row.id);
                            setModalIndex(1);
                        },
                    }
                ];
                
                return <DropdownMenu id={row.id} menuItems={menuItems} />;
            },
            ignoreRowClick: true
        },
    ];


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
                                            setAvailableDorms([]);
                                            setForType('');
                                            setRoomType('');
                                            setSupportingDocument('');
                                            setBoarder(boarders.find((b) => b.id === e));
                                        }
                                    }}
                                />
                            }

                            {
                                modalIndex === 1 &&
                                <AModalChooseDormitory 
                                    id={modalOpenId}
                                    data={modalData}
                                    httpMethod={'POST'}
                                    modalTitle="Dormitory Request Details"
                                    callbackFunction={(e) => {
                                        if(e) {
                                            return navigate('/welcome/admin/dormitory/room-requests');
                                        }

                                        setIsModalOpen('NO');
                                        GetAvailableDorms(false);
                                        setModalData(null);
                                        setModalIndex(null);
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
                                                                        setAvailableDorms([]);
                                                                        setForType('');
                                                                        setRoomType('');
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
                                                    
                                                    <div className="col-xl-12 mt-3">
                                                        <label htmlFor="">Available Dorms:</label>

                                                        {
                                                            isFetchingRooms
                                                                ? <SkeletonLoader onViewMode={'update'} />
                                                                : availableDorms.length > 0 
                                                                    ? <NMPDataTable 
                                                                        withExport
                                                                        progressPending={isFetching}
                                                                        columns={tableColumns} 
                                                                        data={availableDorms}
                                                                        selectableRows={false}
                                                                        selectedRows={null}
                                                                    />
                                                                    : <NoDataFound message={'No available dorms found.'} />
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
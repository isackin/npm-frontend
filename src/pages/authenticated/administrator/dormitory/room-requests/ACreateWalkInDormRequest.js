import { useEffect, useState } from 'react';
import PageName from '../../../components/PageName';
import axios from 'axios';
import useGetToken from '../../../../../hooks/useGetToken';
import { Link, useNavigate } from 'react-router-dom';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import { Autocomplete, Box, Chip, FormControl, IconButton, InputAdornment, InputLabel, MenuItem, Select, TextField, Tooltip, Typography } from '@mui/material';
import QRScannerTemplate from "../../../components/QRScannerTemplate/QRScannerTemplate";
import usePhotoToBase64 from '../../../../../hooks/usePhotoToBase64';
import NoDataFound from '../../../components/NoDataFound';
import DropdownMenu from '../../../components/DropdowMenu';
import NMPDataTable from '../../../components/NMPDataTable/NMPDataTable';
import AModalChooseDormitory from './components/AModalChooseDormitory';
import AModalChooseSupply from './components/AModalChooseSupply';

const ACreateWalkInDormRequest = () => {
    const { GenerateBase64 } = usePhotoToBase64();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();

    const { url } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [isFetchingRooms, setIsFetchingRooms] = useState(false);
    const [availableDorms, setAvailableDorms] = useState([]);
    const [boarders, setBoarders] = useState([]);
    const [addedSupplies, setAddedSupplies] = useState([]);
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
            const response = await axios.get(`${url}/admin/masterlist/user/get_users`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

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

    const GetAvailableDorms = async (isInitialLoad) => {
        try {
            setIsFetchingRooms(isInitialLoad);

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('userId', boarder.id);
            formData.append('room_for_type', forType);
            formData.append('room_type', roomType);
            formData.append('processType', "WALK-IN");

            const response = await axios.post(`${url}/admin/dormitory/create-walk-in-request/get_available_dorms`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            console.log(response.data);
            
            const availableDormsData = response.data.dorms.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setAvailableDorms(availableDormsData);
        } catch (error) {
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
                                        setModalOpenId(null);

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
                                modalIndex === 2 &&
                                <AModalChooseSupply 
                                    id={modalOpenId}
                                    data={modalData}
                                    modalTitle={"Add Supply"}
                                    callbackFunction={(e) => {
                                        setIsModalOpen('NO');
                                        setModalData(null);
                                        setModalIndex(null);
                                        setModalOpenId(null);

                                        if(e) {
                                            setAddedSupplies(s => [...s, {

                                            }]);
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
                                            return navigate('/welcome/admin/dormitory/requests/all');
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
                                                                : <>
                                                                    {
                                                                        availableDorms.length > 0 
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

                                                                    {
                                                                        (availableDorms.length > 0) && 
                                                                            addedSupplies.length <= 0
                                                                                ? <div className='alert alert-light mt-3 text-center mb-0'>
                                                                                    <span className='material-icons-outlined' style={{ fontSize: '50px' }}>add_to_photos</span><br/>
                                                                                    Click <Link to="#" data-toggle="modal" data-target="#choose_supply_2" onClick={() => {
                                                                                        setIsModalOpen('YES');
                                                                                        setModalOpenId(2);
                                                                                        setModalIndex(2);
                                                                                        setModalData(null);
                                                                                    }} className="text-bold text-dark">here</Link> to add supplies.
                                                                                </div> : <>

                                                                                </>
                                                                    }
                                                                    
                                                                </>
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
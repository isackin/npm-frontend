/* global $ */
import { useEffect, useState } from 'react'
import useEchoBroadcast from '../../../../../hooks/useEchoBroadCast';
import useGetToken from '../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import axios from 'axios';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import NMPDataTable from '../../../components/NMPDataTable/NMPDataTable';
import NoDataFound from '../../../components/NoDataFound';
import ModalDeleteRow from '../../components/ModalDeleteRow';
import { Chip } from '@mui/material';
import '../style.css';
import ModalAddDormitoryRoom from './components/ModalAddDormitoryRoom';

const ARooms = ({ room_id }) => {
    const [rooms, setRooms] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { echoInstance } = useEchoBroadcast();
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    useEffect(() => {
        GetDormitoryRooms(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-dormitory-updates"; 
            echoInstance.private(channelName).listen('BEDormitory', (_) => isModalOpen === "NO" && GetDormitoryRooms(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetDormitoryRooms = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/dormitory/get_dormitory_rooms/${room_id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(response.status === 200) {
                const processedData = response.data.rooms.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
                setRooms(processedData);
            }
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    const tableColumns = [
        {
            name: "Room ID#",
            selector: row => row.id,
            sortable: true,
            width: "150px"
        },
        {
            name: "Available Slot",
            selector: row => row.room_available_slot,
            sortable: true,
            width: "180px"
        },
        {
            name: "Status",
            cell: (row) => (
                <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.room_available_slot === 0 ? 'OCCUPIED' : row.room_status} color={row.room_status === 'AVAILABLE' ? 'primary' : row.room_available_slot === 0 ? 'error' : 'warning'} />
                </div> 
            ),
            sortable: true,
            width: "180px"
        },
        {
            name: "Actions",
            cell: (row) => {
                return row.has_data_count <= 0 ? <>
                    <button type="button" data-toggle="modal" onClick={() => {
                        setIsModalOpen('YES');
                        setModalOpenId(row.id);
                        setModalIndex(1);
                    }} disabled={row.has_data_count > 0} data-target={`#data_row_${row.id}`} className={`btn btn-default btn-sm`}>
                        <i className='fas fa-trash text-danger mr-1'></i> Remove
                    </button>
                </> : <></>
            },
            ignoreRowClick: true,
            width: "180px"
        },
    ];

    return (
        <div className='px-4 pt-3'>
            {
                modalIndex === 1 &&
                <ModalDeleteRow
                    id={modalOpenId}
                    modalTitle={`Remove Room`}
                    url={`${url}/admin/dormitory/remove_room`}
                    message="Are you sure you want to remove this room? This cannot be undone."
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetDormitoryRooms(false);
                        setModalData(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                modalIndex === 2 &&
                <ModalAddDormitoryRoom
                    id={modalOpenId}
                    modalTitle={`Add Room`}
                    data={modalData}
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetDormitoryRooms(false);
                        setModalData(null);
                        setModalIndex(null);
                    }}
                />
            }

            <button data-toggle="modal" data-target={`#add_dorm_room_0`} onClick={() => {
                setIsModalOpen('YES');
                setModalData(room_id);
                setModalIndex(2);
                setModalOpenId(0);
            }} className="btn btn-primary btn-sm elevation-1 mb-2">
                <i className="fas fa-plus mr-1"></i> Add Room
            </button>

            {
                isFetching
                    ? <SkeletonLoader onViewMode="update" />
                    : rooms.length > 0
                        ? <NMPDataTable 
                            withExport
                            progressPending={isFetching}
                            columns={tableColumns} 
                            data={rooms}
                            selectableRows={false}
                            selectedRows={null}
                        /> : <NoDataFound message="No rooms yet." />
            }
        </div>
    )
}

export default ARooms;
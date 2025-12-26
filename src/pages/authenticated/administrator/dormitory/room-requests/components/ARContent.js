import { useEffect, useState } from 'react';
import useGetToken from '../../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import axios from 'axios';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import NMPDataTable from '../../../../components/NMPDataTable/NMPDataTable';
import NoDataFound from '../../../../components/NoDataFound';
import useDateFormat from '../../../../../../hooks/useDateFormat';
import { Chip } from '@mui/material';
import dayjs from 'dayjs';
import DropdownMenu from '../../../../components/DropdowMenu';
import useEchoBroadcast from '../../../../../../hooks/useEchoBroadCast';

const ARContent = ({ type, rawType }) => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [roomRequests, setRoomRequest] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { formatDateToReadable } = useDateFormat();  
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { echoInstance } = useEchoBroadcast();

    useEffect(() => {
        GetRoomRequests(true);
        return () => {};
    }, [type]);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-dormitory-updates"; 
            echoInstance.private(channelName).listen('BEDormitory', (_) => !isModalOpen && GetRoomRequests(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetRoomRequests = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/dormitory/get_all_requests`, {
                tenantStatus: type
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const processedData = response.data.room_requests.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setRoomRequest(processedData);
        } catch (error) {
            return console.log(error);
            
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
            name: "Trace#",
            selector: row => row.trace_number,
            sortable: true,
            width: "200px"
        },
        {
            name: "Boarder",
            selector: row => `${row.boarder.fname} ${row.boarder.mname ?? ''} ${row.boarder.lname ?? ''} ${row.boarder.suffix ?? ''}`,
            sortable: true,
            width: "250px"
        },
        {
            name: "File",
            cell: (row) => (
                <>
                    {
                        row.filename ? <a href={`${urlWithoutToken}/marriage-files/${row.filename}`} target="_blank">
                            <i className="fas fa-file-pdf text-danger mr-1"></i> View
                        </a> : '--'
                    }
                </>
            ),
            ignoreRowClick: true,
            width: "120px",
            style: { whiteSpace: "nowrap" },
        },
        {
            name: "Room",
            selector: row => row.dormitory_room ? `Room#${row.dormitory_room.id} - ${row.dormitory_room.dormitory.room_name}` : '--',
            sortable: true,
        },
        {
            name: "Air-conditioned",
            cell: (row) => (
                <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.is_air_conditioned} color={row.is_air_conditioned === 'YES' ? 'primary' : 'error'} />
                </div> 
            ),
            sortable: true,
            width: "150px"
        },
        {
            name: "Process",
            cell: (row) => (
                <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.process_type} color={row.process_type === 'WALK-IN' ? 'primary' : 'warning'} />
                </div> 
            ),
            sortable: true,
            width: "150px"
        },
        {
            name: "For",
            selector: row => row.room_for_type,
            cell: (row) => (
                <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.room_for_type} color={row.room_for_type !== 'COUPLE' ? 'primary' : 'error'} />
                </div> 
            ),
            sortable: true,
            width: "130px"
        },
        {
            name: "Status",
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.tenant_status} color={['ACTIVE', 'APPROVED', 'PAID'].includes(row.tenant_status) ? 'success' : (['CANCELLED', 'TERMINATED', 'REJECTED'].includes(row.tenant_status) ? 'error' : 'warning')} />
               </div> 
            ),
            sortable: true,
            width: "160px"
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'launch',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => navigate(`/welcome/admin/dormitory/requests/${rawType}/view/${row.trace_number}`),
                        'label' : 'View Request'
                    }
                ];

                return <DropdownMenu id={row.id} menuItems={menuItems} />;
            },
            ignoreRowClick: true,
            width: "100px"
        },
    ];

    return (
        <>
            {
                isFetching 
                    ? <SkeletonLoader onViewMode="update" />
                    : roomRequests.length > 0
                        ? <NMPDataTable 
                            withExport
                            progressPending={isFetching}
                            columns={tableColumns} 
                            data={roomRequests}
                            selectableRows={false}
                            selectedRows={null}
                        /> : <NoDataFound message="No requests yet." />
            }
        </>
    )
}

export default ARContent;
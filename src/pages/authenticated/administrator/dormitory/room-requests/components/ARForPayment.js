import { useCallback, useEffect, useState } from 'react';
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
import AModalUpdateRequest from './../components/AModalUpdateRequest';
import ModalShowTraineeInfo from '../../../enrollment/trainee/components/ModalShowTraineeInfo';
import useEchoBroadcast from '../../../../../../hooks/useEchoBroadCast';

const ARForPayment = () => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [roomRequests, setRoomRequest] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { formatDateToReadable } = useDateFormat();  
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { echoInstance } = useEchoBroadcast();

    const GetRoomRequests = useCallback(async (isInitialLoad) => { 
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/dormitory/get_all_requests`, {
                tenantStatus: ['FOR PAYMENT']
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(response.status === 200) {
                setRoomRequest(response.data.room_requests);
            }
        } catch (error) {
            if(error.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }, [url, getToken, removeToken, navigate]);

    useEffect(() => {
        GetRoomRequests(true);
    }, [GetRoomRequests]);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-dormitory-updates"; 
            
            const eventHandler = (_) => {
                if (isModalOpen === "NO") {
                    GetRoomRequests(false);
                }
            };
            
            const channel = echoInstance.private(channelName);
            channel.listen('BEDormitory', eventHandler);
            return () => channel.stopListening('BEDormitory', eventHandler); 
        }
    }, [isModalOpen, echoInstance, GetRoomRequests]);

    const tableColumns = [
        {
            name: "ID#",
            selector: row => row.id,
            sortable: true,
            width: "120px"
        },
        {
            name: "Trainee",
            selector: row => `${row.trainee.fname} ${row.trainee.mname ?? ''} ${row.trainee.lname ?? ''} ${row.trainee.suffix ?? ''}`,
            sortable: true,
        },
        {
            name: "Type",
            cell: (row) => (
                <div className='text-center'>
                        <Chip size="small" className="px-2 elevation-1" label={row.room_type} color={row.room_type === 'AIR-CONDITIONED' ? 'primary' : 'error'} />
                </div> 
            ),
            sortable: true,
            width: "230px"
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
            width: "120px"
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
            selector: row => row.dormitory_room ? row.dormitory_room.room_name : '--',
            sortable: true,
        },
        {
            name: "Date Range",
            selector: row => row.tenant_from_date ? `${formatDateToReadable(row.tenant_from_date)} -- ${formatDateToReadable(row.tenant_to_date)} (${dayjs(row.tenant_to_date).diff(row.tenant_from_date, 'day')} days)` : '--',
            sortable: true,
        },
        {
            name: "Status",
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.tenant_status} color={row.tenant_status !== 'LOST' ? 'primary' : 'error'} />
               </div> 
            ),
            sortable: true,
            width: "150px"
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'visibility',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#trainee_info_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => setIsModalOpen(true),
                        'label' : 'View Requester'
                    },
                    {
                        'icon' : 'edit',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#update_request_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => setIsModalOpen(true),
                        'label' : 'Update Request'
                    }
                ];

                return <>
                    <DropdownMenu id={row.id} menuItems={menuItems} />

                    <ModalShowTraineeInfo 
                        id={row.id}
                        data={row}
                        modalTitle="View Requester"
                        callbackFunction={(e) => {
                            GetRoomRequests(false);
                            setIsModalOpen(e);
                        }}
                    />

                    <AModalUpdateRequest
                        id={row.id}
                        data={row}
                        canUpdateRoom={false}
                        modalTitle="Update Request"
                        callbackFunction={(e) => {
                            GetRoomRequests(false);
                            setIsModalOpen(e);
                        }}
                    />
                </>
            },
            ignoreRowClick: true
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
                        /> : <NoDataFound message="No room for payment requests yet." />
            }
        </>
    )
}

export default ARForPayment;
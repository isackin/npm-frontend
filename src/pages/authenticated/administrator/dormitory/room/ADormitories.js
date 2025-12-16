import { useNavigate } from 'react-router-dom';
import useGetToken from '../../../../../hooks/useGetToken';
import NMPDataTable from '../../../components/NMPDataTable/NMPDataTable';
import NoDataFound from '../../../components/NoDataFound';
import PageName from '../../../components/PageName';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import { useEffect, useState } from 'react';
import axios from 'axios';
import ModalDeleteRow from '../../components/ModalDeleteRow';
import { Chip } from '@mui/material';
import DropdownMenu from '../../../components/DropdowMenu';
import useEchoBroadcast from '../../../../../hooks/useEchoBroadCast';

const ADormitories = () => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [dormitories, setRooms] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    useEffect(() => {
        GetDormitories(true);
        return () => {};
    }, []);
    
    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-dormitory-updates"; 
            echoInstance.private(channelName).listen('BEDormitory', (_) => isModalOpen === "NO" && GetDormitories(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetDormitories = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/dormitory/get`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(response.status === 200) {
                const processedData = response.data.dormitories.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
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
            name: "ID#",
            selector: row => row.id,
            sortable: true,
            width: "120px"
        },
        {
            name: "Name",
            selector: row => row.room_name,
            sortable: true,
            width: "300px"
        },
        {
            name: "Type",
            selector: row => row.is_air_conditioned === 'YES' ? 'AIR-CONDITIONED' : 'NOT AIR-CONDITIONED',
            sortable: true,
        },
        {
            name: "Daily Cost",
            selector: row => row.room_cost,
            sortable: true,
            width: "150px"
        },
        {
            name: "For",
            selector: row => row.room_for_type,
            sortable: true,
            width: "150px"
        },
        {
            name: "Available Room",
            selector: row => row.rooms_count,
            sortable: true,
            width: "150px"
        },
        {
            name: "Status",
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.room_status} color={row.room_status === 'ACTIVE' ? 'primary' : 'error'} />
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
                        'icon' : 'launch',
                        'url' : '#',
                        'data-toggle' : '',
                        'data-target' : ``,
                        'id' : 'f',
                        'textColor' : '',
                        'label' : 'View Dorm',
                        'onClick' : () => navigate(`/welcome/admin/dormitory/dormitories/view/${row.id}`)
                    }
                ];

                if(row.tenants_count === 0) {
                    menuItems.push({
                        'icon' : 'delete',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#data_row_${row.id}`,
                        'id' : 'e',
                        'textColor' : 'danger',
                        'label' : 'Remove',
                        'onClick' : () => {
                            setModalOpenId(row.id);
                            setIsModalOpen('YES');
                            setModalIndex(1);
                        },
                    });
                }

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
                    'name' : 'Dormitories',
                    'last' : true,
                    'address' : '/welcome/admin/dormitory/dormitories'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row">
                        {
                            modalIndex === 1 &&
                            <ModalDeleteRow
                                id={modalOpenId}
                                modalTitle={`Remove Dormitory`}
                                url={`${url}/admin/dormitory/remove_dormitory`}
                                message="Are you sure you want to remove this dormitory? This cannot be undone."
                                callbackFunction={() => {
                                    setIsModalOpen('NO');
                                    GetDormitories(false);
                                    setModalData(null);
                                    setModalIndex(null);
                                }}
                            />
                        }

                        <div className="col-xl-12">
                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    {
                                        isFetching 
                                            ? <SkeletonLoader onViewMode="update" />
                                            : dormitories.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={dormitories}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No dormitories yet." />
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

export default ADormitories;
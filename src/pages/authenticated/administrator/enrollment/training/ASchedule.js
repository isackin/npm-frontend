import { useEffect, useState } from 'react';
import PageName from '../../../components/PageName'
import axios from 'axios';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import { useNavigate } from 'react-router-dom';
import { Chip } from '@mui/material';
import useGetToken from '../../../../../hooks/useGetToken';
import ModalDeleteRow from '../../components/ModalDeleteRow';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import NMPDataTable from '../../../components/NMPDataTable/NMPDataTable';
import NoDataFound from '../../../components/NoDataFound';
import DropdownMenu from '../../../components/DropdowMenu';
import useEchoBroadcast from '../../../../../hooks/useEchoBroadCast';
import AModalNewSchedule from './modals-create-or-update/AModalNewSchedule';
import useDateFormat from '../../../../../hooks/useDateFormat';
import dayjs from 'dayjs';

const ASchedule = () => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const { formatDateToReadable } = useDateFormat();
    const [schedules, setSchedules] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    useEffect(() => {
        GetSchedules(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-training-updates"; 
            echoInstance.private(channelName).listen('BETraining', (_) => isModalOpen === "NO" && GetSchedules(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetSchedules = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/enrollment/get_schedules`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const processedData = response.data.schedules.map((item, index) => item.main.id ? { ...item, 'id': item.main.id, 'index': index % 10  } : item);
            setSchedules(processedData);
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
            selector: row => row.main.id,
            sortable: true,
            width: "120px"
        },
        {
            name: "Module",
            selector: row => row.module.main.name,
            sortable: true,
            width: "300px"
        },
        {
            name: "Batch",
            selector: row => row.main.batch_number,
            sortable: true,
            width: "150px"
        },
        {
            name: "Date Range",
            selector: row => {
                const dateCount = dayjs(row.main.schedule_to).diff(row.main.schedule_from, 'day');
                return `${formatDateToReadable(row.main.schedule_from)} to ${formatDateToReadable(row.main.schedule_to)} (${dateCount} day${dateCount > 1 ? 's' : ''}) `
            },
            sortable: true,
            width: "360px"
        },
        {
            name: "Available Slot",
            selector: row => row.main.schedule_slot,
            sortable: true,
            width: "150px"
        },
        {
            name: "Daily Hours",
            selector: row => row.main.daily_hours,
            sortable: true,
            width: "150px"
        },
        {
            name: "Status",
            selector: row => row.main.status,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.main.status} color={row.main.status === 'ACTIVE' ? 'primary' : 'error'} />
               </div> 
            ),
            sortable: true,
            width: "150px"
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [];

                if(row.main.has_data_count === 0) {
                    menuItems.push(
                        {
                            'icon' : 'create',
                            'url' : '#',
                            'data-toggle' : 'modal',
                            'data-target' : `#training_${row.main.id}`,
                            'id' : 'f',
                            'textColor' : '',
                            'onClick' : () => {
                                setIsModalOpen('YES');
                                setModalData(row);
                                setModalOpenId(row.id);
                                setModalIndex(0);
                            },
                            'label' : 'Update Training'
                        }, {
                            'icon' : 'delete',
                            'url' : '#',
                            'data-toggle' : 'modal',
                            'data-target' : `#data_row_${row.main.id}`,
                            'id' : 'e',
                            'textColor' : 'danger',
                            'label' : 'Remove',
                            'onClick' : () => {
                                setModalOpenId(row.main.id);
                                setIsModalOpen('YES');
                                setModalIndex(1);
                            },
                        }
                    );
                }

                return <>
                    <DropdownMenu id={row.main.id} menuItems={menuItems} />
                </>
            },
            ignoreRowClick: true
        },
    ];

    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Enrollment',
                    'last' : false
                },
                {
                    'name' : 'Training',
                    'last' : false
                },
                {
                    'name' : 'Schedule',
                    'last' : true,
                    'address' : '/welcome/admin/enrollment/training/schedules'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    {   
                        modalIndex === 0 && 
                        <AModalNewSchedule 
                            data={modalData} 
                            httpMethod={modalData ? 'UPDATE' : "POST"}
                            modalOpenId={modalOpenId}
                            id={modalOpenId}
                            modalTitle={`${modalData ? 'Update' : "Create"} Schedule`}
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetSchedules(false);
                                setModalData(null);
                                setModalOpenId(null);
                                setModalIndex(null);
                            }}
                        />
                    }
                    
                    {
                        modalIndex === 1 &&
                        <ModalDeleteRow
                            id={modalOpenId}
                            modalTitle={`Remove Schedule`}
                            url={`${url}/admin/enrollment/remove_schedule`}
                            message="Are you sure you want to remove this training schedule? This cannot be undone."
                            callbackFunction={(e) => {
                                setIsModalOpen('NO');
                                GetSchedules(false);
                                setModalData(null);
                                setModalOpenId(null);
                                setModalIndex(null);
                            }}
                        />
                    }

                    <div className="row fade-up">
                        <div className="col-xl-12">
                            {
                                !isFetching &&
                                <button data-toggle="modal" onClick={() => {
                                    setModalData(null);
                                    setIsModalOpen('YES');
                                    setModalOpenId(0);
                                    setModalIndex(0);
                                }} data-target="#training_0" className="btn btn-default btn-sm mb-2">
                                    <i className="fas fa-plus mr-1 text-primary"></i> Create Schedule
                                </button>
                            }
                            
                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    {
                                        isFetching 
                                            ? <SkeletonLoader onViewMode="update" />
                                            : schedules.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={schedules}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No schedules yet." />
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

export default ASchedule;
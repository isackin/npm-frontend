import { useEffect, useState } from 'react'
import PageName from '../../../components/PageName'
import useGetToken from '../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import ModalDeleteRow from '../../components/ModalDeleteRow';
import { Chip } from '@mui/material';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import NMPDataTable from '../../../components/NMPDataTable/NMPDataTable';
import NoDataFound from '../../../components/NoDataFound';
import axios from 'axios';
import ModalPosition from './components/ModalPosition';
import DropdownMenu from '../../../components/DropdowMenu';
import useEchoBroadcast from '../../../../../hooks/useEchoBroadCast';

const APositions = () => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [positions, setPositions] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    useEffect(() => {
        GetPositions(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-masterlist-updates"; 
            echoInstance.private(channelName).listen('BEMasterlist', (_) => isModalOpen === "NO" && GetPositions(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetPositions = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/masterlist/position/get_positions`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(response.status === 200) {
                const processedData = response.data.positions.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
                setPositions(processedData);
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
            minWidth: "120px",  
            maxWidth: "120px",
        },
        {
            name: "Name",
            selector: row => row.name,
            sortable: true,
        },
        {
            name: "Short Name",
            selector: row => row.short_name,
            sortable: true,
        },
        {
            name: "Status",
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.status} color={row.status === 'ACTIVE' ? 'primary' : 'error'} />
               </div> 
            ),
            sortable: true,
            minWidth: "150px",  
            maxWidth: "150px",
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'create',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#position_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('NO');
                            setModalData(row);
                            setModalOpenId(row.id);
                            setModalIndex(0);
                        },
                        'label' : 'Update Position'
                    },
                    {
                        'icon' : 'delete',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#data_row_${row.id}`,
                        'id' : 'e',
                        'textColor' : 'danger',
                        'onClick' : () => {
                            setModalOpenId(row.id);
                            setIsModalOpen('NO');
                            setModalIndex(1);
                        },
                        'label' : 'Remove'
                    }
                ];

                return <DropdownMenu id={row.id} menuItems={menuItems} />;
            },
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },
    ];

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Masterlist',
                    'last' : false
                },
                {
                    'name' : 'Positions',
                    'last' : true,
                    'url'  : '/welcome/admin/masterlist/positions'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    {
                        !isFetching &&
                        <button data-toggle="modal" data-target="#position_0" onClick={() => {
                            setIsModalOpen('NO');
                            setModalOpenId(0);
                            setModalIndex(0);
                            setModalData(null);
                        }} className="btn btn-default btn-sm mb-2">
                            <i className="fas fa-plus mr-1 text-primary"></i> Create New Position
                        </button>
                    }

                    {
                        modalIndex === 0 &&
                        <ModalPosition 
                            data={modalData} 
                            httpMethod={modalData ? 'UPDATE' : "POST"}
                            id={modalOpenId}
                            modalTitle={`${modalData ? 'Update' : "Create"} Position`}
                            callbackFunction={() => {
                                setIsModalOpen('YES');
                                GetPositions(false);
                                setModalData(null);
                                setModalIndex(null);
                            }}
                        />
                    }

                    {
                        modalIndex === 1 &&
                        <ModalDeleteRow
                            id={modalOpenId}
                            modalTitle={`Remove Position`}
                            url={`${url}/admin/masterlist/position/remove_position`}
                            message="Are you sure you want to remove this position? This cannot be undone."
                            callbackFunction={() => {
                                setIsModalOpen('YES');
                                GetPositions(false);
                                setModalData(null);
                                setModalIndex(null);
                            }}
                        />
                    }

                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    {
                                        isFetching 
                                            ? <SkeletonLoader onViewMode="update" />
                                            : positions.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={positions}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No positions yet." />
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

export default APositions;
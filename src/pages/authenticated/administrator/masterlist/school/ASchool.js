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
import ModalSchool from './modals-create-or-update/ModalSchool';
import DropdownMenu from '../../../components/DropdowMenu';
import useEchoBroadcast from '../../../../../hooks/useEchoBroadCast';

const ASchool = () => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [schools, setSchools] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    useEffect(() => {
        GetSchools(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-masterlist-updates"; 
            echoInstance.private(channelName).listen('BEMasterlist', (_) => isModalOpen === "NO" && GetSchools(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetSchools = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/masterlist/school/get_schools`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(response.status === 200) {
                const processedData = response.data.schools.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
                setSchools(processedData);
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
            selector: row => row.school_name,
            sortable: true,
        },
        {
            name: "Address",
            selector: row => row.school_address,
            sortable: true,
        },
        {
            name: "Status",
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.school_status} color={row.school_status === 'ACTIVE' ? 'primary' : 'error'} />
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
                        'data-target' : `#school_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.id);
                            setModalIndex(0);
                        },
                        'label' : 'Update School'
                    }
                ];

                if(row.has_data_count === 0) {
                    menuItems.push({
                        'icon' : 'delete',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#data_row_${row.id}`,
                        'id' : 'e',
                        'textColor' : 'danger',
                        'onClick' : () => {
                            setModalOpenId(row.id);
                            setIsModalOpen('YES');
                            setModalIndex(1);
                        },
                        'label' : 'Remove'
                    });
                }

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
                    'name' : 'Schools',
                    'last' : true,
                    'url'  : '/welcome/admin/masterlist/school'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    {
                        !isFetching &&
                        <button data-toggle="modal" data-target="#school_0" onClick={() => {
                            setIsModalOpen('YES');
                            setModalOpenId(0);
                            setModalIndex(0);
                            setModalData(null);
                        }} className="btn btn-default btn-sm mb-2">
                            <i className="fas fa-plus mr-1 text-primary"></i> Create New School
                        </button>
                    }

                    {
                        modalIndex === 0 &&
                        <ModalSchool 
                            data={modalData} 
                            httpMethod={modalData ? 'UPDATE' : "POST"}
                            id={modalOpenId}
                            modalTitle={`${modalData ? 'Update' : "Create"} School`}
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetSchools(false);
                                setModalData(null);
                                setModalIndex(null);
                            }}
                        />
                    }

                    {
                        modalIndex === 1 &&
                        <ModalDeleteRow
                            id={modalOpenId}
                            modalTitle={`Remove School`}
                            url={`${url}/admin/masterlist/school/remove_school`}
                            message="Are you sure you want to remove this school? This cannot be undone."
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetSchools(false);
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
                                            : schools.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={schools}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No schools yet." />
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

export default ASchool
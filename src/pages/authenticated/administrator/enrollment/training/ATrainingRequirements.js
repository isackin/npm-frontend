import { useEffect, useState } from 'react';
import PageName from '../../../components/PageName';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import NMPDataTable from '../../../components/NMPDataTable/NMPDataTable';
import NoDataFound from '../../../components/NoDataFound';
import axios from 'axios';
import useGetToken from '../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import { Chip } from '@mui/material';
import ModalDeleteRow from '../../components/ModalDeleteRow';
import ModalRequirement from './modals-create-or-update/ModalRequirement';
import DropdownMenu from '../../../components/DropdowMenu';
import useEchoBroadcast from '../../../../../hooks/useEchoBroadCast';

const ATrainingRequirements = () => {
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [requirements, setRequirements] = useState([]);
    const { echoInstance } = useEchoBroadcast();
    
    const [modalOpenId, setModalOpenId] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalData, setModalData] = useState(null);
    const [modalIndex, setModalIndex] = useState(null);

    useEffect(() => {
        GetRequirements(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-training-updates"; 
            echoInstance.private(channelName).listen('BETraining', (_) => isModalOpen === "NO" && GetRequirements(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetRequirements = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/enrollment/get_requirements`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            const processedData = response.data.requirements.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setRequirements(processedData);
        } catch(error) {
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
            width: "130px",
            style: { whiteSpace: "nowrap" },
        },
        {
            name: "Name",
            selector: row => row.name,
            sortable: true,
            width: "250px"
        },
        {
            name: "Description",
            selector: row => row.description,
            sortable: true,
            width: "550px"
        },
        {
            name: "Type",
            selector: row => row.status,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.isBasic === "YES" ? 'BASIC' : 'SPECIFIC'} color={row.isBasic === "YES" ? 'primary' : 'warning'} />
               </div> 
            ),
            sortable: true,
            width: "130px",
        },
        {
            name: "Required",
            selector: row => row.status,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.isRequired} color={row.isRequired === "YES" ? 'error' : 'warning'} />
               </div> 
            ),
            sortable: true,
            width: "130px",
        },
        {
            name: "Status",
            selector: row => row.status,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.status} color={row.status === 'ACTIVE' ? 'primary' : 'error'} />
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
                        'icon' : 'create',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#requirement_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalOpenId(row.id);
                            setModalData(row);
                            setModalIndex(0);
                        },
                        'label' : 'Update Training Requirement'
                    }
                ];

                if(row.has_data_count === 0 && row.trainee_file_count === 0) {
                    menuItems.push({
                        'icon' : 'delete',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#data_row_${row.id}`,
                        'id' : 'e',
                        'textColor' : 'danger',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalOpenId(row.id);
                            setModalIndex(1);
                        },
                        'label' : 'Remove'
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
                    'name' : 'Enrollment',
                    'last' : false
                },
                {
                    'name' : 'Training',
                    'last' : false
                },
                {
                    'name' : 'Requirements',
                    'last' : true,
                    'address' : '/welcome/admin/training/components/requirements'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    {
                        !isFetching &&
                        <button data-toggle="modal" data-target="#requirement_0" onClick={() => {
                            setIsModalOpen('YES');
                            setModalOpenId(0);
                            setModalIndex(0);
                            setModalData(null);
                        }} className="btn btn-default btn-sm mb-2">
                            <i className="fas fa-plus mr-1 text-primary"></i> Create Requirement
                        </button>
                    }

                    {
                        modalIndex === 0 &&
                        <ModalRequirement 
                            data={modalData} 
                            httpMethod={modalData ? 'UPDATE' : "POST"}
                            id={modalOpenId}
                            modalOpenId={modalOpenId}
                            modalTitle={`${modalData ? 'Update' : "Create"} Requirement`}
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetRequirements(false);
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
                            modalTitle={`Remove Requirement`}
                            url={`${url}/admin/enrollment/training-requirements/remove_trequirement`}
                            message="Are you sure you want to remove this requirement? This cannot be undone."
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetRequirements(false);
                                setModalData(null);
                                setModalOpenId(null);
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
                                            : requirements.length > 0
                                                ? <NMPDataTable
                                                    withExport 
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={requirements}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No training requirements found." />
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

export default ATrainingRequirements
import { useNavigate } from 'react-router-dom';
import useGetToken from '../../../../../hooks/useGetToken';
import PageName from '../../../components/PageName';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import { useEffect, useState } from 'react';
import axios from 'axios';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import NMPDataTable from '../../../components/NMPDataTable/NMPDataTable';
import NoDataFound from '../../../components/NoDataFound';
import useDateFormat from '../../../../../hooks/useDateFormat';
import ModalShowUploadedRequirements from './components/ModalShowUploadedRequirements';
import ModalShowTraineeInfo from './components/ModalShowTraineeInfo';
import ModalShowTrainingInfo from './components/ModalShowTrainingInfo';
import ModalSetAsExpired from './components/ModalSetAsExpired';
import DropdownMenu from '../../../components/DropdowMenu';
import { Chip } from '@mui/material';
import useEchoBroadcast from '../../../../../hooks/useEchoBroadCast';

const APending = () => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [applications, setApplications] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { formatDateToReadable } = useDateFormat();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { echoInstance } = useEchoBroadcast();

    useEffect(() => {
        GetApplications(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(!isModalOpen) {
            const channelName = "initialize-trainee-application-updates"; 
            echoInstance.private(channelName).listen('BETraineeApplication', (_) => GetApplications(false));
            return () => echoInstance.leave(channelName);
        }
    }, [isModalOpen]);

    const GetApplications = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/enrollment/get_applications`, {
                applicationStatus : ['PENDING'],
                isExpired : 'NO'
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(response.status === 200) {
                setApplications(response.data.applications);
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
            selector: row => `${row.trainee.fname} ${row.trainee.mname ?? ''} ${row.trainee.lname ?? ''} ${row.trainee.suffix ?? ''}`,
            sortable: true,
        },
        {
            name: "Email",
            selector: row => row.trainee.email,
            sortable: true,
        },
        {
            name: "Training",
            selector: row => `${row.training.module.name} (${row.training.module.acronym})`,
            sortable: true,
        },
        {
            name: "Schedule",
            selector: row => `${formatDateToReadable(row.training_schedule.training_schedule_from)} to ${formatDateToReadable(row.training_schedule.training_schedule_to)}`,
            sortable: true,
            width: "300px"
        },
        {
            name: "Date Applied",
            selector: row => formatDateToReadable(row.created_at),
            sortable: true,
            width: "150px"
        },
        {
            name: "Status",
            selector: row => row.trainee_requirement.length > 0 && row.trainee_requirement.find(r => r.remarks !== null) ? "With Remark" : row.trainee_requirement.length <= 0 ? "No Requirements" : "OK",
            cell: (row) => {
                const label = row.trainee_requirement.length > 0 && row.trainee_requirement.find(r => r.remarks !== null) ? "With Remark" : row.trainee_requirement.length <= 0 ? "No Requirements" : "OK";
                return <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={label} color={label !== 'OK' ? 'error' : 'primary'} />
                </div> 
            },
            sortable: true,
            width: "150px"
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'school',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#training_info_${row.id}`,
                        'id' : 'e',
                        'textColor' : '',
                        'label' : 'Training Information',
                        'onClick' : () => setIsModalOpen(true)
                    },
                    {
                        'icon' : 'accessibility',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#trainee_info_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'label' : 'Trainee Information',
                        'onClick' : () => setIsModalOpen(true)
                    },
                    {
                        'icon' : 'attach_file',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#trainee_application_requirements_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'label' : <>Uploaded Requirements { ((row.trainee_requirement.length > 0 && row.trainee_requirement.find(r => r.remarks !== null)) || row.trainee_requirement.length <= 0) && <i className='fas fa-exclamation ml-2 text-danger'></i> }</>,
                        'onClick' : () => setIsModalOpen(true)
                    },
                    {
                        'icon' : 'timer_off',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#training_expiration_status_${row.id}`,
                        'id' : 'f',
                        'textColor' : 'danger',
                        'label' : 'Set as Expired',
                        'onClick' : () => setIsModalOpen(true)
                    }
                ];

                return <>
                    <DropdownMenu id={row.id} menuItems={menuItems} />

                    <ModalShowTrainingInfo 
                        data={row}
                        id={row.id}
                        callbackFunction={() => {
                            setIsModalOpen(false);
                            GetApplications(false);
                        }}
                        modalTitle="Training Information"
                    />

                    <ModalShowTraineeInfo 
                        data={row}
                        id={row.id}
                        callbackFunction={() => {
                            setIsModalOpen(false);
                            GetApplications(false);
                        }}
                        modalTitle="Trainee Information"
                    />

                    <ModalShowUploadedRequirements 
                        data={row}
                        id={row.id}
                        callbackFunction={() => {
                            setIsModalOpen(false);
                            GetApplications(false);
                        }}
                        modalTitle="Uploaded Requirements"
                    />

                    <ModalSetAsExpired 
                        id={row.id}
                        isExpired={true}
                        callbackFunction={() => {
                            setIsModalOpen(false);
                            GetApplications(false);
                        }}
                        modalTitle="Training Expire Status"
                    />
                </>
            },
            ignoreRowClick: true
        }
    ];

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Trainee Application',
                    'last' : false
                }, 
                {
                    'name' : 'Pending',
                    'last' : true,
                    'address' : '/welcome/admin/trainee-application/pending'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border shadow-sm rounded-0">
                                <div className="card-body">
                                    {
                                        isFetching 
                                            ? <SkeletonLoader onViewMode="update" />
                                            : applications.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={applications}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No pending training request yet." />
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

export default APending;
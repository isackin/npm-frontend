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
import DropdownMenu from '../../../components/DropdowMenu';
import useEchoBroadcast from '../../../../../hooks/useEchoBroadCast';

const AEnrolled = () => {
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
                applicationStatus : ['ENROLLED']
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
            name: "Trainee ID#",
            selector: row => row.trainee.id,
            sortable: true,
            width: "130px"
        },
        {
            name: "Name",
            selector: row => `${row.trainee.fname} ${row.trainee.mname ?? ''} ${row.trainee.lname ?? ''} ${row.trainee.suffix ?? ''}`,
            sortable: true
        },
        {
            name: "Email",
            selector: row => row.trainee.email,
            sortable: true,
        },
        {
            name: "Training",
            selector: row => `${row.training.module.name} (${row.training.module.acronym})`,
            sortable: true
        },
        {
            name: "Schedule",
            selector: row => `${formatDateToReadable(row.training_schedule.training_schedule_from)} to ${formatDateToReadable(row.training_schedule.training_schedule_to)}`,
            sortable: true,
            width: "300px"
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'school',
                        'show' : true,
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#training_info_${row.id}`,
                        'id' : 'e',
                        'textColor' : '',
                        'onClick' : () => setIsModalOpen(true),
                        'label' : 'Training Information'
                    },
                    {
                        'icon' : 'accessibility',
                        'show' : true,
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#trainee_info_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => setIsModalOpen(true),
                        'label' : 'Trainee Information'
                    },
                    {
                        'icon' : 'attach_file',
                        'show' : true,
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#trainee_application_requirements_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => setIsModalOpen(true),
                        'label' : 'Uploaded Requirements'
                    },
                    {
                        'icon' : 'create',
                        'show' : true,
                        'url' : '#',
                        'data-toggle' : '',
                        'data-target' : '',
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => setIsModalOpen(true),
                        'label' : 'Update Status'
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
                </>
            },
            ignoreRowClick: true
        },
    ];

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Trainee Application',
                    'last' : false
                }, 
                {
                    'name' : 'Enrolled',
                    'last' : true,
                    'address' : '/welcome/admin/trainee-application/enrolled'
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
                                                /> : <NoDataFound message="No enrolled trainees yet." />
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

export default AEnrolled;
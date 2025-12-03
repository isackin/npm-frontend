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
import ModalTrainingRequestStatus from './components/ModalTrainingRequestStatus';
import { Chip } from '@mui/material';
import ModalSetAsExpired from './components/ModalSetAsExpired';
import DropdownMenu from '../../../components/DropdowMenu';
import useEchoBroadcast from '../../../../../hooks/useEchoBroadCast';

const AForVerification = () => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [applications, setApplications] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { formatDateToReadable } = useDateFormat();
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    useEffect(() => {
        GetApplications(true);
        return () => {};
    }, []);

    useEffect(() => {
        const channelName = "initialize-trainee-application-updates"; 
        echoInstance.private(channelName).listen('BETraineeApplication', (_) => isModalOpen === "NO" && GetApplications(false));
        return () => echoInstance.leave(channelName);
    }, [echoInstance, isModalOpen]);

    const GetApplications = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/enrollment/get_applications`, {
                applicationStatus : ['RESERVED', 'FOR-PAYMENT', 'PROCESSING PAYMENT'],
                isExpired : 'NO'
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(response.status === 200) {
                const processedData = response.data.applications.map((item, index) => item.training.main.info.id ? { ...item, 'id': index + 1, 'index': index % 10 } : item);
                setApplications(processedData);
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

    const tableStatus = (row) => {
        return row.requirements.find(r => ['', null].includes(r.uploaded_file)) 
            ? "Incomplete Requirement" 
            : row.requirements.some(r => !['', null].includes(r.uploaded_file) && !['', null].includes(r.remarks)) ? "With Remarks" : "OK";
    }

    const tableColumns = [
        {
            name: "ID#",
            selector: row => row.training.main.info.id,
            sortable: true,
            width: "120px"
        },
        {
            name: "Name",
            selector: row => `${row.trainee_info.account.fname} ${row.trainee_info.account.mname ?? ''} ${row.trainee_info.account.lname ?? ''} ${row.trainee_info.account.suffix ?? ''}`,
            sortable: true,
        },
        {
            name: "Training",
            selector: row => `${row.training.main.name.module.name} (${row.training.main.name.module.acronym})`,
            sortable: true,
             width: "250px",
        },
        {
            name: "Schedule",
            selector: row => `${formatDateToReadable(row.training.schedule.training_schedule_from)} to ${formatDateToReadable(row.training.schedule.training_schedule_to)}`,
            sortable: true,
            width: "300px",
        },
        {
            name: "Progress",
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.training.main.info.enrolled_course_status} color={row.training.main.info.enrolled_course_status === 'RESERVED' ? 'primary' : 'warning'} />
               </div> 
            ),
            sortable: true,
            width: "190px"
        },
        {
            name: "Status",
            selector: row => tableStatus(row),
            cell: (row) => {
                const label = tableStatus(row);
                return <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={label} color={label !== 'OK' ? 'error' : 'primary'} />
                </div> 
            },
            sortable: true,
            width: "200px",
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'school',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#training_info_${row.training.main.info.id}`,
                        'id' : 'e',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.training.main.info.id);
                            setModalIndex(0);
                        },
                        'label' : 'Training Information'
                    },
                    {
                        'icon' : 'accessibility',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#trainee_info_${row.training.main.info.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.training.main.info.id);
                            setModalIndex(1);
                        },
                        'label' : 'Trainee Information'
                    },
                    {
                        'icon' : 'attach_file',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#trainee_application_requirements_${row.training.main.info.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.training.main.info.id);
                            setModalIndex(2);
                        },
                        'label' : <>Uploaded Requirements { tableStatus(row) !== "OK" && <i className='fas fa-exclamation ml-2 text-danger'></i> }</>
                    }
                ];

                if(row.training.main.info.enrolled_course_status === 'RESERVED') {
                    menuItems.push({
                        'icon' : 'create',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#training_decline_${row.training.main.info.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.training.main.info.id);
                            setModalIndex(3);
                        },
                        'label' : 'Update Status'
                    }); 
                }

                if(row.training.main.info.enrolled_course_status === 'FOR-PAYMENT') {
                    menuItems.push({
                        'icon' : 'timer_off',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#training_expiration_status_${row.training.main.info.id}`,
                        'id' : 'f',
                        'textColor' : 'danger',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.training.main.info.id);
                            setModalIndex(4);
                        },
                        'label' : 'Set as Expired'
                    }); 
                }

                return <>
                    <DropdownMenu id={row.training.main.info.id} menuItems={menuItems} />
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
                    'name' : 'For Verification',
                    'last' : true,
                    'address' : '/welcome/admin/trainee-application/for-verification'
                }
            ]} />

            {
                isModalOpen &&
                <>
                    {
                        modalIndex === 0 &&
                        <ModalShowTrainingInfo 
                            data={modalData}
                            id={modalOpenId}
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetApplications(false);
                                setModalData(null);
                                setModalIndex(null);
                            }}
                            modalTitle="Training Information"
                        />
                    }

                    {
                        modalIndex === 1 &&
                        <ModalShowTraineeInfo 
                            data={modalData}
                            id={modalOpenId}
                            callbackFunction={() => {
                                GetApplications(false);
                                setModalData(null);
                                setModalIndex(null);
                                setIsModalOpen('NO');
                            }}
                            modalTitle="Trainee Information"
                        />
                    }

                    {
                        modalIndex === 2 &&
                        <ModalShowUploadedRequirements 
                            data={modalData}
                            id={modalOpenId}
                            callbackFunction={() => {
                                GetApplications(false);
                                setModalData(null);
                                setModalIndex(null);
                                setIsModalOpen('NO');
                            }}
                            modalTitle="Uploaded Requirements"
                        />
                    }

                    {
                        modalIndex === 3 &&
                        <ModalTrainingRequestStatus 
                            data={modalData}
                            id={modalOpenId}
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetApplications(false);
                                setModalData(null);
                                setModalIndex(null);
                            }}
                            modalTitle="Update Training Request Status"
                        />
                    }

                    {
                        modalIndex === 4 &&
                        <ModalSetAsExpired 
                            id={modalOpenId}
                            isExpired={true}
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetApplications(false);
                                setModalData(null);
                                setModalIndex(null);
                            }}
                            modalTitle="Training Expire Status"
                        />
                    }
                </>
            }

            <section className="content">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-xl-12">
                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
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
                                                /> : <NoDataFound message="No training request for verifications yet." />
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

export default AForVerification;
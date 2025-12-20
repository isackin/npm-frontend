import { useEffect, useState } from 'react'
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import NMPDataTable from '../../../components/NMPDataTable/NMPDataTable';
import { Badge, Chip, Tooltip } from '@mui/material';
import useDateFormat from '../../../../../hooks/useDateFormat';
import NoDataFound from '../../../components/NoDataFound';
import ModalUploadRequirement from './ModalUploadRequirement';
import DropdownMenu from '../../../components/DropdowMenu';
import ModalProcessTraining from './ModalProcessTraining';
import ModalProcessPayment from './ModalProcessPayment';

const TEnrollmentTable = ({ data, isFetching, type, callbackFunction, selectedRowsFunc, selectedRow }) => {
    const { formatDateToReadable } = useDateFormat();
    const [processStatus, setProcessStatus] = useState('');

    const columns = [
        {
            name: "Learning Type",
            selector: row => row.training_schedule.training_schedule_preference,
            sortable: true,
            minWidth: "130px",
            maxWidth: "130px",
        },
        {
            name: "Training Name",
            selector: row => row.training.module.name,
            sortable: true,
        },
        {
            name: <div style={{ cursor: 'pointer' }} className='d-flex align-items-center'>
                Requirements 
                <Tooltip title={
                    <>
                        <div>
                            Make sure to check the requirements before proceeding
                        </div>
                    </>
                }>
                    <span className='material-icons-outlined ml-1' style={{ fontSize: '13px' }}>help_outline</span>
                </Tooltip>
            </div>,
            cell: (row) => (
                <>
                    <Badge invisible={row.trainee_requirement.length > 0 && !row.trainee_requirement.find((r) => r.remarks !== null)} badgeContent='!' color="error">
                        <button data-toggle='modal' data-target={`#requirements_${row.id}`} className="btn btn-primary elevation-1" onClick={() => callbackFunction(true)}>
                            <i className="fas fa-paperclip"></i>
                        </button>
                    </Badge>
                
                    <ModalUploadRequirement 
                        callbackFunction={callbackFunction}
                        data={row}
                        id={row.id}
                    />
                </>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            minWidth: "100px",
            maxWidth: "100px",
        },
        {
            name: "Course Type",
            selector: row => row.training.module_type.name,
            sortable: true,
            minWidth: "180px",
            maxWidth: "180px",
        },
        {
            name: "Venue",
            selector: row => row.training_schedule.training_venue,
            sortable: true,
            minWidth: "240px",
            maxWidth: "240px",
        },
        {
            name: "Course Schedule",
            selector: row => `${formatDateToReadable(row.training_schedule.training_schedule_from)} to ${formatDateToReadable(row.training_schedule.training_schedule_to)}`,
            sortable: true,
        },
        {
            name: "Status",
            cell: (row) => {
                const chipColor = row.enrolled_course_status === "RESERVED" ? "primary" : (row.enrolled_course_status === "PENDING" ? "warning" : row.enrolled_course_status === "IR" ? "error" : "success");
                return <Chip className='elevation-1 px-2' color={chipColor} label={row.enrolled_course_status} />;
            },
            sortable: true,
            minWidth: "140px",
            maxWidth: "160px",
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'cancel',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#process_training_${`${type}_${row.id}`}`,
                        'id' : 'e',
                        'textColor' : 'danger',
                        'label' : 'Cancel Training',
                        'onClick' : () => {
                            callbackFunction(true);
                            setProcessStatus("CANCELLED");
                        }
                    }
                ];

                if(row.enrolled_course_status === "PENDING" && (row.trainee_requirement.length > 0 && row.trainee_requirement.find((r) => r.remarks === null))) {
                    menuItems.unshift({
                        'icon' : 'add_task',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#process_training_${`${type}_${row.id}`}`,
                        'id' : 'f',
                        'textColor' : '',
                        'label' : 'Reserve Training',
                        'onClick' : () => {
                            callbackFunction(true);
                            setProcessStatus("RESERVED");
                        }
                    });
                }

                if(row.enrolled_course_status === "FOR-PAYMENT" && (row.trainee_requirement.length > 0 && row.trainee_requirement.find((r) => r.remarks === null))) {
                    menuItems.unshift({
                        'icon' : 'add_shopping_cart',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#process_training_payment_${`${type}_${row.id}`}`,
                        'id' : 'f',
                        'textColor' : '',
                        'label' : 'Process Payment',
                        'onClick' : () => {
                            callbackFunction(true);
                            setProcessStatus("PROCESSING PAYMENT");
                        }
                    });
                }

                return <>
                    <DropdownMenu id={row.id} menuItems={menuItems} />

                    {
                        type === "PENDING_OR_RESERVED"
                            ? <ModalProcessTraining 
                                id={`${type}_${row.id}`}
                                callbackFunction={() => {
                                    callbackFunction(false);
                                    selectedRowsFunc({
                                        'data' : []
                                    });
                                }}
                                status={processStatus}
                                data={[row.id]}
                                dataReference={data}
                            /> : <ModalProcessPayment
                                id={`${type}_${row.id}`}
                                callbackFunction={() => {
                                    callbackFunction(false);
                                    selectedRowsFunc({
                                        'data' : []
                                    });
                                }}
                                from="TABLE"
                                status={processStatus}
                                data={[row.id]}
                                dataReference={data}
                            />
                    }
                </>
            },
            sortable: false,
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        }
    ];

    return (
        <>
            {
                data.length > 0 && isFetching
                    ? <SkeletonLoader onViewMode="update"/>
                    : data.length > 0  
                        ? <NMPDataTable 
                            progressPending={isFetching}
                            columns={columns}
                            data={data}
                            selectableRows={true}
                            selectedRows={selectedRow}
                            isRowDisabled={(row) => {
                                return (row.trainee_requirement.length > 0 && row.trainee_requirement.find((r) => r.remarks !== null)) || 
                                        row.trainee_requirement.length <= 0 || 
                                        ['RESERVED', 'FOR PAYMENT', 'PROCESSING PAYMENT'].includes(row.enrolled_course_status);
                            }}
                            onSelectedRowsChange={(ids) => {
                                const normalized = Array.isArray(ids) ? ids.map(Number) : [];
                                selectedRowsFunc({
                                    'data' : normalized
                                });
                            }}
                        /> : <NoDataFound message="No data found." />
            }
        </>
    )
}

export default TEnrollmentTable;
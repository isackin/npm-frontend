import { useEffect, useState } from "react";
import PageName from "../../components/PageName";
import useGetToken from "../../../../hooks/useGetToken";
import axios from "axios";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import { useNavigate } from "react-router-dom";

const AInvoiceOthers = () => {
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const [invoices, setInvoices] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { getToken, removeToken } = useGetToken();

    useEffect(() => {
        GetInvoices(true);
        return () => {};
    }, []);

    const GetInvoices = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/invoice/get_invoices`, {
                invoiceStatus : 'CANCELLED'
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log(response.data.invoices);
            if(response.status === 200) {
                setInvoices(response.data.invoices);
            }
        } catch (error) {
            return console.log(error.response);

            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    // const tableColumns = [
    //     {
    //         name: "ID#",
    //         selector: row => row.id,
    //         sortable: true,
    //         minWidth: "120px",  
    //         maxWidth: "120px",
    //     },
    //     {
    //         name: "Name",
    //         selector: row => `${row.trainee.fname} ${row.trainee.mname} ${row.trainee.lname} ${row.trainee.suffix ?? ''}`,
    //         sortable: true,
    //     },
    //     {
    //         name: "Email",
    //         selector: row => row.trainee.email,
    //         sortable: true,
    //     },
    //     {
    //         name: "Training",
    //         selector: row => `${row.training.module.name} (${row.training.module.acronym})`,
    //         sortable: true,
    //     },
    //     {
    //         name: "Schedule",
    //         selector: row => `${formatDateToReadable(row.training_schedule.training_schedule_from)} to ${formatDateToReadable(row.training_schedule.training_schedule_to)}`,
    //         sortable: true,
    //     },
    //     {
    //         name: "Actions",
    //         cell: (row) => {
    //             const menuItems = [
    //                 {
    //                     'icon' : 'school',
    //                     'show' : true,
    //                     'url' : '#',
    //                     'data-toggle' : 'modal',
    //                     'data-target' : `#training_info_${row.id}`,
    //                     'id' : 'e',
    //                     'textColor' : '',
    //                     'label' : 'Training Information'
    //                 },
    //                 {
    //                     'icon' : 'accessibility',
    //                     'show' : true,
    //                     'url' : '#',
    //                     'data-toggle' : 'modal',
    //                     'data-target' : `#trainee_info_${row.id}`,
    //                     'id' : 'f',
    //                     'textColor' : '',
    //                     'label' : 'Trainee Information'
    //                 },
    //                 {
    //                     'icon' : 'attach_file',
    //                     'show' : true,
    //                     'url' : '#',
    //                     'data-toggle' : 'modal',
    //                     'data-target' : `#trainee_application_requirements_${row.id}`,
    //                     'id' : 'f',
    //                     'textColor' : '',
    //                     'label' : 'Uploaded Requirements'
    //                 },
    //                 {
    //                     'icon' : 'create',
    //                     'show' : true,
    //                     'url' : '#',
    //                     'data-toggle' : '',
    //                     'data-target' : '',
    //                     'id' : 'f',
    //                     'textColor' : '',
    //                     'label' : 'Update Status'
    //                 }
    //             ];

    //             return <>
    //                 <Link to="#" onClick={() => setOpenDrawerId(row.id)} className="text-dark text-center border rounded-circle text-bold mx-3 elevation-1 data-table-ellipsis-button" type="button">
    //                     <i className="fas fa-ellipsis-v"></i>
    //                 </Link>

    //                 <SideDrawer 
    //                     anchor="right" 
    //                     id={row.id} 
    //                     openDrawerId={openDrawerId} 
    //                     callbackFunction={(e) => {
    //                         setOpenDrawerId(e);
    //                     }}
    //                     menuItems={menuItems}
    //                 />

    //                 <ModalShowTrainingInfo 
    //                     data={row}
    //                     id={row.id}
    //                     callbackFunction={() => GetApplications(false)}
    //                     modalTitle="Training Information"
    //                 />

    //                 <ModalShowTraineeInfo 
    //                     data={row}
    //                     id={row.id}
    //                     callbackFunction={() => GetApplications(false)}
    //                     modalTitle="Trainee Information"
    //                 />

    //                 <ModalShowUploadedRequirements 
    //                     data={row}
    //                     id={row.id}
    //                     callbackFunction={() => GetApplications(false)}
    //                     modalTitle="Uploaded Requirements"
    //                 />
    //             </>
    //         },
    //         ignoreRowClick: true,
    //         allowOverflow: true,
    //         button: true,
    //     },
    // ];

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Invoices',
                    'last' : false
                },
                {
                    'name' : 'Others',
                    'last' : true,
                    'address' : '/welcome/admin/invoices/others'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border shadow-sm rounded-0">
                                <div className="card-body">

                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default AInvoiceOthers;
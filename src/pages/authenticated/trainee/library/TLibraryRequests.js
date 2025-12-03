import { useEffect, useState } from "react";
import PageName from "../../components/PageName";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import useGetToken from "../../../../hooks/useGetToken";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import useDateFormat from "../../../../hooks/useDateFormat";
import dayjs from "dayjs";
import DropdownMenu from "../../components/DropdowMenu";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../components/NoDataFound";
import TModalCancelRequest from "./components/TModalCancelRequest";
import TModalViewRequest from "./components/TModalViewRequest";
import { ClassNames } from "@emotion/react";

const TLibraryRequests = () => {
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    const [bookReservation, setBookReservation] = useState([]);
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable } = useDateFormat();

    const GetRequests = async (isInitialLoad) => {
        try {
            setLoading(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/libraries/get_requests`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            
            if(response.status === 200) {
                setBookReservation(response.data.books);
            } 
        } catch (error) {
            return console.log(error);

            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        GetRequests(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(!isModalOpen) {
            const interval = setInterval(() => GetRequests(false), 2000);
            return () => clearInterval(interval);
        }
    }, [isModalOpen]);

    const tableColumns = [
        {
            name: "ID",
            selector: row => row.mainRequestDetails.id,
            sortable: true,
            width: "100px"
        },
        {
            name: "Transaction #",
            selector: row => row.mainRequestDetails.trace_number,
            sortable: true,
            width: "250px"
        },
        {
            name: "Date Range",
            selector: row => `${formatDateToReadable(row.mainRequestDetails.from_date)} -- ${formatDateToReadable(row.mainRequestDetails.to_date)} (${dayjs(row.mainRequestDetails.to_date).diff(row.mainRequestDetails.from_date, 'day')} days)`,
            sortable: true,
            width: "380px"
        },
        {
            name: "Books",
            selector: row => `${String(row.borrowedBooks[0].book_catalog.title).substring(0, 70)}${String(row.borrowedBooks[0].book_catalog.title).length > 70 ? '...' : ''} ${row.borrowedBooks[0].book_catalog > 1 ? `+${row.borrowedBooks[0].book_catalog - 1} more` : ''}`,
            width: '400px'
        },
        {
            name: "Action",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'visibility',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#view_book_request_${row.id}`,
                        'id' : 'e',
                        'label' : 'View Request',
                        'onClick' : () => setIsModalOpen(true)
                    }
                ];
                
                if(row.borrowedBooks.find((d) => !["CANCELLED", "RECEIVED", "LOST", "RETURNED", "REJECTED"].includes(d.status))) {
                    menuItems.push({
                        'icon' : 'cancel',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#cancel_request_${row.id}`,
                        'id' : 'e',
                        'textColor': 'danger',
                        'label' : 'Cancel Request',
                        'onClick' : () => setIsModalOpen(true)
                    });
                }
                
                return <>
                    <DropdownMenu id={row.id} menuItems={menuItems} />

                    <TModalCancelRequest 
                        id={row.id}
                        data={row}
                        dataReference={row}
                        callbackFunction={(e) => setIsModalOpen(e)}
                        from="TABLE"
                    />

                    <TModalViewRequest 
                        id={row.id}
                        data={row}
                        dataReference={row}
                        callbackFunction={(e) => setIsModalOpen(e)}
                        from="TABLE"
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
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'Requests',
                    'last' : true,
                    'url': '/welcome/trainee/library/requests'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border shadow-sm rounded-0">
                                <div className="card-body">
                                    {
                                        loading 
                                            ? <SkeletonLoader onViewMode="update" />
                                            : bookReservation.length > 0
                                                ? <NMPDataTable 
                                                    progressPending={loading}
                                                    columns={tableColumns} 
                                                    data={bookReservation}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                    conditionalStyle={[
                                                        {
                                                            when: row => dayjs(row.to_date).diff(dayjs()) <= 1 && row.borrowedBooks.find((dd) => ["CANCELLED", "LOST", "RETURNED", "REJECTED"].includes(dd.status)),
                                                            classNames: ['bg-danger']
                                                        }
                                                    ]}
                                                /> : <NoDataFound message="No book request yet." />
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

export default TLibraryRequests;
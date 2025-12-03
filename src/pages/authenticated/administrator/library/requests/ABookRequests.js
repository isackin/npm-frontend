import axios from "axios";
import useGetToken from "../../../../../hooks/useGetToken";
import { useNavigate } from "react-router-dom";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import { useEffect, useState } from "react";
import useDateFormat from "../../../../../hooks/useDateFormat";
import dayjs from "dayjs";
import DropdownMenu from "../../../components/DropdowMenu";
import PageName from "../../../components/PageName";
import SkeletonLoader from "../../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../components/NoDataFound";
import useEchoBroadcast from "../../../../../hooks/useEchoBroadCast";

const ABookRequests = () => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [bookReservation, setBookReservation] = useState([]);
    const { formatDateToReadable } = useDateFormat();
    const { echoInstance } = useEchoBroadcast();

    useEffect(() => {
        GetBookReservations(true);
        return () => {};
    }, []);

    useEffect(() => {
        const channelName = "initialize-library-updates"; 
        echoInstance.private(channelName).listen('BELibrary', (_) => GetBookReservations(false));
        return () => echoInstance.leave(channelName);
    }, [echoInstance]);

    const GetBookReservations = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/books/get_book_reservation`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            const processedData = response.data.reservations.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setBookReservation(processedData);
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
            name: "Transaction #",
            selector: row => row.trace_number,
            sortable: true,
            width: "180px"
        },
        {
            name: "Borrower",
            selector: row => `${row.trainee.fname} ${row.trainee.mname ?? ''} ${row.trainee.lname ?? ''} ${row.trainee.suffix ?? ''}`,
            sortable: true,
        },
        {
            name: "Date Range",
            selector: row => `${formatDateToReadable(row.from_date)} to ${formatDateToReadable(row.to_date)} (${dayjs(row.to_date).diff(row.from_date, 'day')} days)`,
            sortable: true,
            width: "370px"
        },
        {
            name: "Books",
            selector: row => `${String(row.borrowed_books[0].books.catalog.title).substring(0, 30)}${String(row.borrowed_books[0].books.catalog.title).length > 30 ? '...' : ''} ${row.borrowed_books.length > 1 ? `+${row.borrowed_books.length - 1} more` : ''}`,
            width: '270px'
        },
        {
            name: "Date of Request",
            selector: row => formatDateToReadable(row.created_at, true),
            width: '260px'
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'launch',
                        'textColor' : '',
                        'label' : 'View Request',
                        'onClick' : () => navigate(`/welcome/admin/library/requests/${row.trace_number}`),
                    }
                ];

                return  <DropdownMenu id={row.id} menuItems={menuItems} />;
            },
            ignoreRowClick: true
        },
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
                    'address' : '/welcome/admin/library/books'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    {
                                        isFetching 
                                            ? <SkeletonLoader onViewMode="update" />
                                            : bookReservation.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={bookReservation}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                    conditionalStyle={[
                                                        {
                                                            when: row => dayjs(row.to_date).diff(dayjs()) <= 2 && row.borrowed_books.find((dd) => !["CANCELLED", "LOST", "RETURNED", "REJECTED"].includes(dd.status)),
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

export default ABookRequests;
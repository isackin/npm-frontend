import axios from "axios";
import useGetToken from "../../../../../hooks/useGetToken";
import { useNavigate } from "react-router-dom";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import { useEffect, useState } from "react";
import useDateFormat from "../../../../../hooks/useDateFormat";
import dayjs from "dayjs";
import DropdownMenu from "../../../components/DropdowMenu";
import SkeletonLoader from "../../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../components/NoDataFound";
import useEchoBroadcast from "../../../../../hooks/useEchoBroadCast";
import { Chip } from "@mui/material";

const ABookRequests = ({ type }) => {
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
            const response = await axios.post(`${url}/admin/books/get_book_reservation`, {
                'type' : type
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            const processedData = response.data.reservations.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setBookReservation(processedData);
        } catch (error) {
            return console.log(error);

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
            selector: row => {
                const daysCount = dayjs(row.to_date).diff(row.from_date, 'day');
                return `${formatDateToReadable(row.from_date)} to ${formatDateToReadable(row.to_date)} (${daysCount} day${daysCount > 1 ? 's' : ''})`;
            },
            sortable: true,
            width: "370px"
        },
        {
            name: "Books",
            selector: row => `${String(row.borrowed_books[0].books.catalog.title).substring(0, 30)}${String(row.borrowed_books[0].books.catalog.title).length > 30 ? '...' : ''} ${row.borrowed_books.length > 1 ? `+${row.borrowed_books.length - 1} more` : ''}`,
            width: '230px'
        },
        {
            name: "Date of Request",
            selector: row => formatDateToReadable(row.created_at, true),
            width: '220px'
        },
        {
            name: "Status",
            selector: row => row.status,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.status} color={['ACTIVE'].includes(row.status) ? 'primary' : ['COMPLETED'].includes(row.status) ? 'success' : ['FOR CSM'].includes(row.status) ? 'warning' : 'error'} />
               </div> 
            ),
            sortable: true,
            width: "150px",
        },
        {
            name: "Type",
            selector: row => row.type,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.type} color={row.type === 'WALK-IN' ? 'primary' : 'error'} />
               </div> 
            ),
            sortable: true,
            width: "120px",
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
                            // conditionalStyle={[
                            //     {
                            //         when: row => dayjs(row.to_date).diff(dayjs()) <= 2 && row.borrowed_books.find((dd) => !["CANCELLED", "LOST", "RETURNED", "REJECTED"].includes(dd.status)),
                            //         classNames: ['bg-danger']
                            //     }
                            // ]}
                        /> : <NoDataFound message="No book request yet." />
            }
        </>
    )
}

export default ABookRequests;
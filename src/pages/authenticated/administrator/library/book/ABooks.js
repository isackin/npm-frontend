import { useEffect, useState } from 'react';
import PageName from '../../../components/PageName';
import useGetToken from '../../../../../hooks/useGetToken';
import { Link, useNavigate } from 'react-router-dom';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import axios from 'axios';
import ProfilePictureWithOnLoad from '../../components/ProfilePictureWithOnLoad';
import DropdownMenu from '../../../components/DropdowMenu';
import ModalDeleteRow from '../../components/ModalDeleteRow';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import NMPDataTable from '../../../components/NMPDataTable/NMPDataTable';
import NoDataFound from '../../../components/NoDataFound';
import useEchoBroadcast from '../../../../../hooks/useEchoBroadCast';
import { Chip } from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';

const ABooks = () => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [books, setBooks] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    useEffect(() => {
        GetBooks(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-library-updates"; 
            echoInstance.private(channelName).listen('BELibrary', (_) => isModalOpen === "NO" && GetBooks(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetBooks = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/books/get_books`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const processedData = response.data.books.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setBooks(processedData);
        } catch (error) {
            console.log(error);
            
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                alert(error.response.data.message);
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
        // {
        //     name: "QR",
        //     cell: (row) => <ProfilePictureWithOnLoad src={`${urlWithoutToken}/qr/book/${row.qr}`} alt={`book_alt_${row.id}`} isRounded={false} />,
        //     ignoreRowClick: true,
        //     width: "80px",
        //     style: { whiteSpace: "nowrap" },
        // },
        {
            name: "Photo",
            cell: (row) => <ProfilePictureWithOnLoad src={`${urlWithoutToken}/book-uploaded-files/image/${row.photo}`} alt={`book_alt_${row.id}`} />,
            ignoreRowClick: true,
            width: "100px",
            style: { whiteSpace: "nowrap" },
        },
        {
            name: "ISBN",
            selector: row => row.catalog.isbn,
            sortable: true,
            width: "190px"
        },
        {
            name: "Title",
            selector: row => row.catalog.title,
            sortable: true,
        },
        {
            name: "Genre",
            selector: row => row.catalog.genre.name,
            sortable: true,
        },
        {
            name: "Copies",
            selector: row => row.copies_count > 0 ? row.copies_count : <i className='text-muted'>-- None --</i>,
            sortable: true,
        },
        {
            name: "Status",
            selector: row => row.pdf_copy ? 'EBOOK' : 'PHYSICAL',
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.pdf_copy ? 'EBOOK' : 'PHYSICAL'} color={row.pdf_copy ? 'error' : 'primary'} />
               </div> 
            ),
            sortable: true,
            width: "200px"
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'launch',
                        'url' : '#',
                        'data-toggle' : '',
                        'data-target' : ``,
                        'id' : 'f',
                        'onClick' : () => navigate(`/welcome/admin/library/books/list/${row.id}`),
                        'textColor' : '',
                        'label' : 'View Book'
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
                        'label' : 'Remove',
                        'onClick' : () => {
                            setModalOpenId(row.id);
                            setIsModalOpen('YES');
                            setModalIndex(1);
                        },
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
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'Books',
                    'last' : true,
                    'address' : '/welcome/admin/library/books'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row">
                        {
                            modalIndex === 1 &&
                            <ModalDeleteRow
                                id={modalOpenId}
                                modalTitle={`Remove Book`}
                                url={`${url}/admin/books/remove_book`}
                                message="Are you sure you want to remove this book? This cannot be undone."
                                callbackFunction={() => {
                                    setIsModalOpen('NO');
                                    GetBooks(false);
                                    setModalData(null);
                                    setModalIndex(null);
                                }}
                            />
                        }

                        <div className="col-xl-12">
                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    {
                                        isFetching
                                            ? <SkeletonLoader onViewMode="update" />
                                            : books.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={books}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No books yet." />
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

export default ABooks;
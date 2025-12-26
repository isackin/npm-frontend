import dayjs from "dayjs";
import SkeletonLoader from "../../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../components/NoDataFound";
import { Autocomplete, Box, Chip, FormControl, IconButton, InputAdornment, InputLabel, MenuItem, OutlinedInput, Select, TextField, Tooltip, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { Activity } from "react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import axios from "axios";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import { Link, useNavigate } from "react-router-dom";
import useGetToken from "../../../../../hooks/useGetToken";
import AViewBorrower from "./view-request/AViewBorrower";
import DropdownMenu from "../../../components/DropdowMenu";
import ProfilePictureWithOnLoad from "../../components/ProfilePictureWithOnLoad";
import useShowSubmitLoader from "../../../../../hooks/useShowSubmitLoader";
import useShowToaster from "../../../../../hooks/useShowToaster";
import PageName from "../../../components/PageName";
import QRScannerTemplate from "../../../components/QRScannerTemplate/QRScannerTemplate";
import AModalViewFinalRequest from "./components/AModalViewFinalRequest";

const ACreateWalkInRequest = ({ callbackFunction }) => {
    const { getToken, removeToken } = useGetToken();
    const [borrower, setBorrower] = useState('');
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);
    const [borrowers, setBorrowers] = useState([]);
    const [books, setBooks] = useState([]);
    const [selectedRow, setSelectedRow] = useState([]);
    const { url, urlWithoutToken } = useSystemURLCon();
    const [purpose, setPurpose] = useState("");
    const [otherPurpose, setOtherPurpose] = useState("");
    const [isFetching, setIsFetching] = useState(true);
    const [isFetchingBooks, setIsFetchingBooks] = useState(false);
    const [showBorrowerDetails, setShowBorrowerDetails] = useState(false);
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId, toastStatus } = useShowToaster();
    const navigate = useNavigate();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    const [qrCodeText, setQRCodeText] = useState('');

    useEffect(() => {
        GetUsers(true);
        return () => {};
    }, []);

    const purposeList = [
        { id: "reason1", text : "Access required training materials that aren't online" },
        { id: "reason2", text : "Dive deeper into topics covered in class" },
        { id: "reason3", text : "Prepare for exams or certification tests" },
        { id: "reason4", text : "Read case studies and real-world examples" },
        { id: "reason5", text : "Build research and critical-thinking skills" },
        { id: "reason6", text : "Stay current with industry trends and best practices" },
        { id: "reason7", text : "Explore supplementary subjects that broaden skill sets" },
        { id: "reason8", text : "Have a quiet, focused environment for reading" },
        { id: "reason9", text : "Reference specific chapters while working on projects" },
        { id: "reason10", text : "Develop a habit of continuous, self-directed learning" },
        { id: "reason11", text : "Improve vocabulary and professional communication" },
        { id: "reason12", text : "Gain diverse perspectives from authors worldwide" },
        { id: "reason13", text : "Other" }
    ];

    const GetUsers = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/masterlist/user/get_users`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setBorrowers(response.data.users);
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    const GetUserAvailableBook = async (borrowerId) => {
        try {
            setIsFetchingBooks(true);

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('userId', borrowerId);

            const response = await axios.post(`${url}/admin/books/get_available_books`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            const processedData = response.data.books.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setBooks(processedData);
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetchingBooks(false);
        }
    }

    const tableColumns = [
        {
            name: "ID#",
            selector: row => row.id,
            sortable: true,
            width: "100px"
        },
        {
            name: "Photo",
            cell: (row) => <ProfilePictureWithOnLoad src={`${urlWithoutToken}/book-uploaded-files/image/${row.photo}`} alt={`book_alt_${row.id}`} />,
            ignoreRowClick: true,
            width: "100px",
            style: { whiteSpace: "nowrap" },
        },
        {
            name: "Copies UI",
            selector: row => row.copies.map(r => r.unique_identifier).join(" "),
            cell: (row) => {
                const uis = row.copies.map(r => r.unique_identifier).join(" ");
                return <>{ uis }</>;
            },
            sortable: true,
            width: "190px",
            omit: true
        },
        {
            name: "ISBN",
            selector: row => row.catalog.isbn,
            sortable: true,
            width: "190px",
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
            name: "Available Copies",
            selector: row => row.copies.length > 0 ? row.copies.length : <i className='text-muted'>-- None --</i>,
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
            name: "Availability",
            selector: row => row.availabilityStatus,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.availabilityStatus} color={row.availabilityStatus === 'RESERVED' ? 'warning' : ['AVAILABLE', 'RECOMMENDED'].includes(row.availabilityStatus) ? 'success' : 'error'} />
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

                return <DropdownMenu id={row.id} menuItems={menuItems} />;
            },
            ignoreRowClick: true
        },
    ];

    return (
        <>
            <Toast callbackFunction={() => toastStatus === 'success' ? navigate('/welcome/admin/library/requests/all') : {}} />
            <SubmitLoadingAnim cls='loader' isLoading={true} />

            <PageName pageName={[ 
                {
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'Create Walk-in Request',
                    'last' : true,
                    'address' : '/welcome/admin/library/requests/new-walk-in'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            {
                                modalIndex === 0 &&
                                <QRScannerTemplate 
                                    id={modalOpenId}
                                    callbackFunction={(e) => {
                                        setIsModalOpen('NO');
                                        setModalData(null);
                                        setModalIndex(null);

                                        if(e) {
                                            let error = false;

                                            if(modalOpenId === 0) {
                                                let c = borrowers.some((m) => Number(m.id) === Number(e));
                                                if(c) {
                                                    setBorrower(e);
                                                    setSelectedRow([]);
                                                    GetUserAvailableBook(e);
                                                    return;
                                                } error = true;
                                            } else {
                                                let c = books.find((m) => m.copies.some((b) => { return b.unique_identifier === e; }));

                                                if(c) {
                                                    if(c.copies.find((b) => { return b.unique_identifier === e; }).status === "AVAILABLE") {
                                                        if(!selectedRow.some((s) => s.id === c.id)) {
                                                            setSelectedRow(prev => [...prev, {
                                                                id: c.id,
                                                                preferredBookCopy: e
                                                            }]);

                                                            // alert('Added.');
                                                            setQRCodeText(e);
                                                        }
                                                        
                                                    } else alert("Book is unavailable. Please try again.");

                                                    return;
                                                } error = true;
                                            }

                                            if(error) alert(`The QR code data provided does not correspond to an existing ${modalOpenId === 0 ? 'user' : 'book'}.`);
                                        }
                                    }}
                                />
                            }

                            {
                                modalIndex === 2 &&
                                <AModalViewFinalRequest 
                                    id={modalOpenId}
                                    data={modalData}
                                    callbackFunction={(e) => {
                                        if(e) {
                                            navigate('/welcome/admin/library/requests');
                                        }

                                        setIsModalOpen('NO');
                                        setModalData(null);
                                        setModalIndex(null);
                                    }}
                                />
                            }

                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    {
                                        isFetching
                                            ? <SkeletonLoader onViewMode="update" />
                                            : <>
                                                <div className="row">
                                                    <div className="col-xl-6">
                                                        <FormControl fullWidth margin='dense' variant="outlined">
                                                            <Autocomplete
                                                                disablePortal
                                                                options={borrowers}
                                                                value={borrower && borrowers.find((m) => Number(m.id) === Number(borrower))}
                                                                getOptionLabel={(option) => borrower ? `#${option.id}` + ' - ' + option.fname + ' ' + (option.mname ?? '') + ' ' + (option.lname ?? '') + ' ' + (option.suffix ?? '') : ''}
                                                                onChange={(e, value) => {
                                                                    setBorrower(value ? value.id : '');
                                                                    if(value && value.id) {
                                                                        setSelectedRow([]);
                                                                        GetUserAvailableBook(value.id);
                                                                    }
                                                                }}
                                                                fullWidth
                                                                renderOption={(props, option) => (
                                                                    <li {...props}>
                                                                        <Box>
                                                                            <Typography variant="body1">{ option.fname + ' ' + (option.mname ?? '') + ' ' + (option.lname ?? '') + ' ' + (option.suffix ?? '') }</Typography>
                                                                            <Typography variant="body2" color="text.secondary">
                                                                                { option.id }
                                                                            </Typography>
                                                                        </Box>
                                                                    </li>
                                                                )}
                                                                sx={{ 
                                                                    '& .MuiAutocomplete-clearIndicator': {
                                                                        visibility: 'visible'
                                                                    }
                                                                }}
                                                                renderInput={(params) => 
                                                                    <TextField 
                                                                        {...params} 
                                                                        label={<>Borrower <span className="text-danger">*</span></>}
                                                                        InputProps={{
                                                                            ...params.InputProps,
                                                                            endAdornment: (
                                                                                <InputAdornment position="end">
                                                                                    { params.InputProps.endAdornment }

                                                                                    <Tooltip title="Find in QR">
                                                                                        <IconButton data-toggle="modal" data-target={`#qr_code_scanner_0`} onClick={() => {
                                                                                            setIsModalOpen('YES');
                                                                                            setModalOpenId(0);
                                                                                            setModalIndex(0);
                                                                                            setModalData(null);
                                                                                        }}>
                                                                                            <span className="material-icons-outlined">qr_code</span>
                                                                                        </IconButton>
                                                                                    </Tooltip>
                                                                                </InputAdornment>
                                                                            ),
                                                                        }}
                                                                    />
                                                                }
                                                            />
                                                        </FormControl>
                                                    </div>

                                                    <div className="col-xl-3">
                                                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                            <DemoContainer components={['DatePicker']}>
                                                                <DatePicker 
                                                                    minDate={dayjs().add(1, 'day')}
                                                                    value={fromDate} 
                                                                    onChange={(e) => setFromDate(e)} 
                                                                    label={<p>From <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                                                />
                                                            </DemoContainer>
                                                        </LocalizationProvider>
                                                    </div>

                                                    <div className="col-xl-3">
                                                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                            <DemoContainer components={['DatePicker']}>
                                                                <DatePicker 
                                                                    minDate={fromDate}
                                                                    maxDate={fromDate && fromDate.add(12, 'day')}
                                                                    value={toDate} 
                                                                    onChange={(e) => setToDate(e)} 
                                                                    label={<p>To <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                                                />
                                                            </DemoContainer>
                                                        </LocalizationProvider>
                                                    </div>

                                                    <div className="col-xl-6">
                                                        <FormControl fullWidth margin="dense">
                                                            <InputLabel id="demo-simple-purpose-label">Purpose <span className='text-danger'>*</span></InputLabel>
                                                            <Select
                                                                required
                                                                labelId="demo-simple-purpose-label"
                                                                id="demo-simple-purpose"
                                                                value={purpose}
                                                                label="Purpose"
                                                                onChange={(e) => setPurpose(e.target.value)}
                                                            >
                                                                {
                                                                    purposeList.map((p, i) => (
                                                                        <MenuItem key={i} value={p.id}>{ p.text }</MenuItem>
                                                                    ))
                                                                }
                                                            </Select>
                                                        </FormControl>
                                                    </div>
                                                    
                                                    {
                                                        purpose === "reason13" &&
                                                        <div className="col-xl-6">
                                                            <FormControl margin="dense" fullWidth variant="outlined">
                                                                <InputLabel htmlFor="otherPurpose">Other Purpose <span className='text-danger'>*</span></InputLabel>
                                                                <OutlinedInput
                                                                    required
                                                                    value={otherPurpose}
                                                                    onChange={(e) => setOtherPurpose(e.target.value)}
                                                                    id="otherPurpose"
                                                                    type="text"
                                                                    label="Other Purpose"
                                                                />
                                                            </FormControl>
                                                        </div>
                                                    }

                                                    {
                                                        borrower &&
                                                        <>
                                                            <div className="col-xl-12 mt-2">
                                                                <label className="text-bold">
                                                                    Borrower Details: 
                                                                    <Link to="#" onClick={() => setShowBorrowerDetails(!showBorrowerDetails)} className="ml-2">
                                                                        <i className={`fas fa-${showBorrowerDetails ? 'eye' : 'eye-slash'}`}></i>
                                                                    </Link>
                                                                </label>

                                                                <div className={!showBorrowerDetails && 'sr-only'}>
                                                                    <AViewBorrower userId={borrower} />
                                                                </div>
                                                            </div>

                                                            <div className="col-xl-12 mt-2">
                                                                <label className="text-bold">
                                                                    Available Books:
                                                                </label>
                                                                
                                                                {
                                                                    isFetchingBooks
                                                                        ? <SkeletonLoader onViewMode="update" />
                                                                        :  books.length > 0
                                                                            ? <NMPDataTable 
                                                                                withExport
                                                                                progressPending={isFetchingBooks}
                                                                                columns={tableColumns} 
                                                                                textToSearch={qrCodeText}
                                                                                searchEndAdornment={
                                                                                    <IconButton data-toggle="modal" data-target={`#qr_code_scanner_1`} onClick={() => {
                                                                                        setIsModalOpen('YES');
                                                                                        setModalOpenId(1);
                                                                                        setModalIndex(0);
                                                                                        setModalData(null);
                                                                                    }}>
                                                                                        <span className="material-icons-outlined">qr_code</span>
                                                                                    </IconButton>
                                                                                }
                                                                                data={books}
                                                                                isRowDisabled={(row) => { 
                                                                                    return !['AVAILABLE', 'RECOMMENDED'].includes(row.availabilityStatus) || (!row.pdf_copy && row.copies_count <= 0);
                                                                                }}
                                                                                selectableRows={true}
                                                                                selectedRows={selectedRow.map(row => row.id)}
                                                                                onSelectedRowsChange={(ids) => {
                                                                                    const normalized = Array.isArray(ids) ? ids.map(Number) : [];
                                                                                    const keptObjects = selectedRow.filter(obj => normalized.includes(obj.id));
                                                                                    const existingIds = keptObjects.map(obj => obj.id);
                                                                                    const newIds = normalized.filter(id => !existingIds.includes(id));
                                                                                    const newObjects = newIds.map(id => ({ id }));
                                                                                    setSelectedRow([...keptObjects, ...newObjects]);
                                                                                }}
                                                                            /> : <NoDataFound message="No books yet." />
                                                                }
                                                            </div>
                                                        </>
                                                    }
                                                </div>

                                                <button type="button" data-toggle="modal" data-target="#request_preview_0" onClick={() => {
                                                    setIsModalOpen('YES');
                                                    setModalOpenId(0);
                                                    setModalIndex(2);
                                                    setModalData({
                                                        borrower: borrowers.find((b) => b.id === borrower),
                                                        from: fromDate,
                                                        to: toDate,
                                                        purpose: purpose !== 'reason13' ? purposeList.find((p) => p.id === purpose)?.text : otherPurpose,
                                                        books: selectedRow.map((e) => ({
                                                            book: books.find((b) => b.id === e.id),
                                                            preferredBookCopy: e?.preferredBookCopy
                                                        }))
                                                    });
                                                }} disabled={ 
                                                    !borrower ||
                                                    !fromDate ||
                                                    !toDate ||
                                                    !purpose ||
                                                    (purpose === 'reason13' && !otherPurpose) ||  
                                                    selectedRow.length <= 0
                                                } className={`btn btn-primary mt-3 btn-md elevation-1`}>
                                                    <i className='fas fa-external-link-alt mr-1'></i> Proceed
                                                </button>
                                            </>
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

export default ACreateWalkInRequest;
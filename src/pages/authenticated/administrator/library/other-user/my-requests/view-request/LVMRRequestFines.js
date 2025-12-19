import axios from "axios";
import { useEffect, useState } from "react";
import useGetToken from "../../../../../../../hooks/useGetToken";
import useDateFormat from "../../../../../../../hooks/useDateFormat";
import useSystemURLCon from "../../../../../../../hooks/useSystemURLCon";
import { useNavigate } from "react-router-dom";
import { Chip, FormControl, InputLabel, Link, OutlinedInput } from "@mui/material";
import DropdownMenu from "../../../../../components/DropdowMenu";
import SkeletonLoader from "../../../../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../../../components/NoDataFound";
import useGetCurrentUser from "../../../../../../../hooks/useGetCurrentUser";
import TablePaginationTemplate from "../../../../../components/TablePaginationTemplate";
import AModalViewFine from "./components/AModalViewFine";


const LVMRRequestFines = ({ mainData }) => {
    const [isFetching, setIsFetching] = useState(true);
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable } = useDateFormat();
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const [fines, setFines] = useState([]);
    const [filteredFines, setFilteredFines] = useState([]);
    const [booksThatNeedFine, setBooksThatNeedFine] = useState(null);

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    const [searchText, setSearchText] = useState('');

    const GetRequestFines = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/books/get_book_reservation/get_fines`, {
                'libraryId': mainData.libraryId,
                'userId': mainData.userId
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const processedData = response.data.fines.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setFilteredFines(processedData);
            setFines(processedData);
        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        } finally {
            setIsFetching(false);
        }
    }

    useEffect(() => {
        if(mainData) {
            GetRequestFines(true);
            return () => {};
        }
    }, [mainData]);

    const ExtensionCard = (content, index) => {
        return <>
            <div className="card tableRow" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="card-header border-bottom py-3 border-light">
                    <div className="d-flex align-items-center justify-content-between">
                        Trace#: { content.trace_number }

                        <a href="#" data-toggle="modal" data-target={`#view_fine_${index}`} onClick={() => {
                            setIsModalOpen('YES');
                            setModalData(content);
                            setModalIndex(1);
                            setModalOpenId(index);
                        }} className="border rounded-circle shadow-sm d-flex p-1 mt-4 middle">
                            <span className="material-icons-outlined">launch</span>
                        </a>
                    </div>
                </div>

                <div className="card-body py-2">
                    <div className="row">
                        <div className="col-xl-12">
                            <div className="text-bold text-muted">Amount</div>
                        </div>

                        <div className="col-xl-12">
                            <div className="text-truncate">₱{ Number(content.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }</div>
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-xl-12">
                            <div className="text-bold text-muted">Details</div>
                        </div>

                        <div className="col-xl-12">
                            <div className="text-truncate">{ content.details }</div>
                        </div>
                    </div>

                    <div className="w-100 text-bold d-flex align-items-center text-muted">
                        <img className='mr-2' src='/system-images/15d4793a-150f-47e0-9a61-b8d0557d7ae5_removalai_preview.png' height={20} style={{ 
                            transform: 'rotate(-5deg)',
                            opacity: '0.5'
                        }} /> 
                        <span className='mt-2'>{ content.status }</span>
                    </div>
                </div>
            </div>
        </>
    }

    const handleSearch = (newSearchText) => {
        const value = String(newSearchText).trim().toLowerCase();
        setSearchText(newSearchText);

        if(value.length <= 0) {
            return setFilteredFines(fines);
        }

        const filterData = filteredFines.filter((br, _) => {
            return String(br.status).toLowerCase().includes(value) ||
                   String(br.trace_number).toLowerCase().includes(value) ||
                   String(br.amount).toLowerCase().includes(value) ||
                   String(br.details).toLowerCase().includes(value)
        });
        
        setFilteredFines(filterData);
    };

    return (
        <>
            {
                modalIndex === 1 &&
                <AModalViewFine 
                    data={modalData}
                    id={modalOpenId}
                    callbackFunction={() => {

                    }}
                />
            }
            
            <div className="card border-0 shadow-none m-0 bg-transparent">
                <div className="card-header border-0 bg-white rounded-bottom shadow-sm">
                    <div className="card-body p-0">
                        <FormControl fullWidth size='small' margin='dense' variant="outlined">
                            <InputLabel htmlFor="requestBookSearch">Search</InputLabel>
                            <OutlinedInput
                                value={searchText}
                                onChange={(e) => handleSearch(e.target.value)}
                                id="requestBookSearch"
                                type="text"
                                label={<p>Search</p>}
                            />
                        </FormControl>
                    </div>
                </div>

                <div className="card-body px-0 pt-3">
                    {
                        isFetching
                            ? <SkeletonLoader onViewMode={'update'} />
                            : filteredFines.length > 0
                                ? <>
                                    <div className="row">
                                        {
                                            filteredFines.map((request, index) => (
                                                <div className="col-xl-3" key={index}>
                                                    { ExtensionCard(request, index) }
                                                </div>
                                            ))
                                        }
                                    </div>
                                    
                                    <TablePaginationTemplate 
                                        dataset={filteredFines} 
                                        rowsPerPage={rowsPerPage}
                                        page={page}
                                        labelRowsPerPage={"Fines per page:"} 
                                        callbackFunction={(e) => {
                                            setRowsPerPage(e.rows);
                                            setPage(e.page);
                                        }} 
                                    />
                                </> : <NoDataFound message={'No requests found.'} />
                    }
                </div>
            </div>
        </>
    )
}

export default LVMRRequestFines;
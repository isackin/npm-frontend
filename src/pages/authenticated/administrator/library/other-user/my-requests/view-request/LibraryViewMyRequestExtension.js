import { useEffect, useState } from "react";
import TablePaginationTemplate from "../../../../../components/TablePaginationTemplate";
import useGetToken from "../../../../../../../hooks/useGetToken";
import useDateFormat from "../../../../../../../hooks/useDateFormat";
import useSystemURLCon from "../../../../../../../hooks/useSystemURLCon";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import SkeletonLoader from "../../../../../components/SkeletonLoader/SkeletonLoader";
import NoDataFound from "../../../../../components/NoDataFound";
import useGetCurrentUser from "../../../../../../../hooks/useGetCurrentUser";

const LibraryViewMyRequestExtension = ({ libraryId, canRequest }) => {
    const [isFetching, setIsFetching] = useState(true);
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable, countDays } = useDateFormat();
    const { url } = useSystemURLCon();
    const navigate = useNavigate();

    const [filteredRequests, setFilteredRequests] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);
    const { userData } = useGetCurrentUser();

    const ExtensionCard = (content) => {
        return <>
            <div className="card">
                <div className="card-header border-bottom py-1 border-light">
                    CTRL#: { content.id }
                </div>
                <div className="card-body py-2">
                    <div className="row">
                        <div className="col-xl-12">
                            <div className="text-bold text-muted">Initial Date</div>
                        </div>

                        <div className="col-xl-12">
                            <div>{`${formatDateToReadable(content.library.from_date)} to ${formatDateToReadable(content.library.to_date)} (${countDays(content.library.from_date, content.library.to_date)})`}</div>
                        </div>
                    </div>

                    <div className="row mt-1">
                        <div className="col-xl-12">
                            <div className="text-bold text-muted">Target</div>
                        </div>

                        <div className="col-xl-12">
                            <div>{`${formatDateToReadable(content.date_of_extension)} (${countDays(content.library.to_date, content.date_of_extension)} additional)`}</div>
                        </div>
                    </div>

                    <div className="row mt-1">
                        <div className="col-xl-12">
                            <div className="text-bold text-muted">Purpose</div>
                        </div>

                        <div className="col-xl-12">
                            <div className="text-truncate">{ content.purpose }</div>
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

    const GetExtensionRequest = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/books/get_book_reservation/get_extension_request`, {
                'libraryId': libraryId,
                'userId': userData?.id
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log(response.data.extensionRequests);
            setFilteredRequests(response.data.extensionRequests);
        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        } finally {
            setIsFetching(false);
        }
    }

    useEffect(() => {
        if(userData) {
            GetExtensionRequest(true);
            return () => {};
        }
    }, [libraryId, userData]);

    return (
        <>
            <div className="card border-0 shadow-none m-0 bg-transparent">
                <div className="card-header border-0 bg-white rounded-bottom shadow-sm">
                    <button className="btn btn-primary btn-sm elevation-1" disabled={!canRequest}>
                        Request Extension
                    </button>
                </div>

                <div className="card-body px-0 pt-3">
                    {
                        isFetching
                            ? <SkeletonLoader onViewMode={'update'} />
                            : filteredRequests.length > 0
                                ? <>
                                    <div className="row">
                                        {
                                            filteredRequests.map((request, index) => (
                                                <div className="col-xl-3" key={index}>
                                                    { ExtensionCard(request) }
                                                </div>
                                            ))
                                        }
                                    </div>

                                    <TablePaginationTemplate 
                                        dataset={filteredRequests} 
                                        labelRowsPerPage={"Requests per page:"} 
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

export default LibraryViewMyRequestExtension;
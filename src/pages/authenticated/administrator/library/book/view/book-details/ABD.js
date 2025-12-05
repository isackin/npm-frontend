import { useEffect, useState } from "react";
import useGetToken from "../../../../../../../hooks/useGetToken";
import { useNavigate } from "react-router-dom";
import useSystemURLCon from "../../../../../../../hooks/useSystemURLCon";
import axios from "axios";
import SkeletonLoader from "../../../../../components/SkeletonLoader/SkeletonLoader";
import ACreateOrUpdateBook from "../../components/ACreateOrUpdateBook";

const ABD = ({ book_id }) => {
    const [viewMode, setViewMode] = useState('view');
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [book, setBookInfo] = useState([]);
    const [isFetching, setIsFetching] = useState(true);

    useEffect(() => {
        GetBookInfo();
        return () => {};
    }, []);

    const GetBookInfo = async () => {
        try {
            setIsFetching(true);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/books/get_book_info/${book_id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log(response.data.book);
            
            if(response.status === 200) {
                console.log(response.data.book);
                setBookInfo(response.data.book);
            }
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

    return (
        <>  
            {
                // !isFetching &&
                <div className="d-flex border-bottom border-light justify-content-end align-items-center mt-1 py-2 px-4">
                    <div>
                        <button onClick={() => setViewMode('view')} className={`text--fontPos13--xW8hS py-0 btn btn-${ viewMode === 'view' ? 'primary elevation-1' : 'default' }`}>
                            <i className="fas fa-eye mr-1"></i> View Mode
                        </button>
                        <button onClick={() => setViewMode('update')} className={`text--fontPos13--xW8hS py-0 btn btn-${ viewMode === 'update' ? 'primary elevation-1' : 'default' } ml-1`}>
                            <i className="fas fa-edit mr-1"></i> Update Mode
                        </button>
                    </div>
                </div>
            }

            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                <div className='card-body p-0'>
                    {
                        isFetching 
                            ?  <SkeletonLoader onViewMode="update" />
                            :  viewMode === 'view' 
                                ? <>Book Details</> 
                                : <div className='pt-3'>
                                    {
                                        isFetching
                                            ? <SkeletonLoader onViewMode="update" />
                                            : <ACreateOrUpdateBook  
                                                data={book}
                                                id={book_id}
                                                httpMethod="UPDATE"
                                                callbackFunction={() => {
                                                    GetBookInfo();
                                                    setViewMode('view');
                                                }} 
                                            />
                                    }
                                </div>
                    }
                </div>
            </div>
        </>
    )
}

export default ABD;
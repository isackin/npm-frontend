import { useEffect, useState } from 'react';
import useGetToken from '../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ACreateOrUpdateRoom from '../ACreateOrUpdateRoom';
import ADormViewMode from './ADormViewMode';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';

const ADormOverview = ({ room_id }) => {
    const [viewMode, setViewMode] = useState('view');
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [roomDetails, setRoomDetails] = useState([]);
    const [isFetching, setIsFetching] = useState(true);

    useEffect(() => {
        GetRoomBasicInfo();
        return () => {};
    }, []);

    const GetRoomBasicInfo = async () => {
        try {
            setIsFetching(true);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/dormitory/get_dormitory_info/${room_id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(response.status === 200) {
                setRoomDetails(response.data.dormitory[0]);
            }
        } catch (error) {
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
                !isFetching &&
                <div className="d-flex border-bottom border-light justify-content-end align-items-center mt-1 py-2 px-3">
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
                <div className='card-body px-4 py-0'>
                    {
                        isFetching 
                            ?  <SkeletonLoader onViewMode="update" />
                            :  viewMode === 'view' 
                                ? <ADormViewMode data={roomDetails} /> 
                                : <div className='px-3 pt-3 pb-2'>
                                    {
                                        isFetching
                                            ? <SkeletonLoader onViewMode="update" />
                                            : <ACreateOrUpdateRoom
                                                id={room_id} 
                                                httpMethod="update"
                                                data={roomDetails}
                                                callbackFunction={() => {
                                                    GetRoomBasicInfo();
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

export default ADormOverview;
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useGetToken from '../../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import AUserPersonalDetails from './AUserPersonalDetails';
import ACreateOrUpdateUserForm from './ACreateOrUpdateUserForm';

const AUserDetails = () => {
    const { user_id } = useParams();
    const [viewMode, setViewMode] = useState('view');
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [userBasicInfo, setUserBasicInfo] = useState([]);

    useEffect(() => {
        GetUserBasicInfo();
        return () => {};
    }, []);

    const GetUserBasicInfo = async () => {
        try {
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/masterlist/user/get_user_basic_info/${user_id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(response.status === 200) {
                setUserBasicInfo(response.data.user_info);
            }
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {}
    }

    return (
        <>
            <div className="d-flex justify-content-between align-items-center py-2 border-bottom px-3">
                <div>
                    <button onClick={() => setViewMode('view')} className={`text--fontPos13--xW8hS py-0 btn btn-${ viewMode === 'view' ? 'primary elevation-1' : 'default' }`}>
                        <i className="fas fa-eye mr-1"></i> View Mode
                    </button>
                    <button onClick={() => setViewMode('update')} className={`text--fontPos13--xW8hS py-0 btn btn-${ viewMode === 'update' ? 'primary elevation-1' : 'default' } ml-1`}>
                        <i className="fas fa-edit mr-1"></i> Update Mode
                    </button>
                </div>
            </div>

            <div className="card elevation-0 border-0 p-0 m-0 rounded-0">
                <div className='card-body p-0'>
                    {
                        viewMode === 'view' 
                            ? <AUserPersonalDetails data={userBasicInfo} /> 
                            : <div className='px-3 pb-4 pt-3'>
                                <ACreateOrUpdateUserForm
                                    id={user_id} 
                                    httpMethod="update"
                                    data={userBasicInfo}
                                    callbackFunction={() => {
                                        setViewMode('view');
                                        GetUserBasicInfo();
                                    }} 
                                />
                            </div>
                    }
                </div>
            </div>
        </>
    )
}

export default AUserDetails
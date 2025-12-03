import React, { useEffect, useState } from 'react'
import ViewBook from './ViewBook';
import { useNavigate } from 'react-router-dom';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../../hooks/useGetToken';
import axios from 'axios';
import ACreateOrUpdateBook from '../components/ACreateOrUpdateBook';

const AViewBookDetails = ({ book_id }) => {
    const [viewMode, setViewMode] = useState('view');
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [bookDetails, setBookDetails] = useState([]);

    useEffect(() => {
        GetBookBasicInfo();
        return () => {};
    }, []);

    const GetBookBasicInfo = async () => {
        try {
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/books/get_book_info/${book_id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(response.status === 200) {
                setBookDetails(response.data.bookInfo);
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
                            ? <ViewBook data={bookDetails} /> 
                            : <ACreateOrUpdateBook 
                                id={bookDetails.id}
                                data={bookDetails}
                                httpMethod="update"
                                callbackFunction={() => {
                                    GetBookBasicInfo(false);
                                    setViewMode('view');
                                }} 
                            />
                    }
                </div>
            </div>
        </>
    )
}

export default AViewBookDetails;
import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useSystemURLCon from './useSystemURLCon';
import useGetToken from './useGetToken';

const useGetCurrentUser = () => {
    const [userData, setUserData] = useState(null);
    const { getToken, removeToken } = useGetToken();
    const { url } = useSystemURLCon();
    const navigate = useNavigate();

    const GetCurrentUser = useCallback(async () => {
        try {
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/user`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setUserData(response.data.user);
            return response.data.user;
        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        }
    }, [userData]);

    useEffect(() => {
        GetCurrentUser();   
    }, []);

    return { userData, refreshUser: GetCurrentUser };
};

export default useGetCurrentUser;

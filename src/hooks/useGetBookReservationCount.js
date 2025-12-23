import React, { useEffect, useState } from 'react'
import useGetCurrentUser from './useGetCurrentUser';
import useSystemURLCon from './useSystemURLCon';
import axios from 'axios';
import useGetToken from './useGetToken';
import { useNavigate } from 'react-router-dom';

const useGetBookReservationCount = (useCurrentUser = false, customUrl, prefix = '', useNow = true) => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { userData } = useGetCurrentUser();
    const { url } = useSystemURLCon();
    const [reservationCount, setReservationCount] = useState([]);

    const GetBookReservationCount = async () => {
        try {
            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/${prefix}/${customUrl}`, {
                userId: useCurrentUser ? userData?.id : null
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            console.log(response.data.reservationCount);
            setReservationCount(response.data.reservationCount);
        } catch (error) {
            return console.log(error);
            
            removeToken('csrf-token');
            navigate('/access-denied');
        }
    };

    useEffect(() => {
        if(userData && customUrl) {
            useNow && GetBookReservationCount();   
        }
    }, [useCurrentUser, customUrl, userData, useNow]);

    return { reservationCount, refreshCount: GetBookReservationCount };
}

export default useGetBookReservationCount;
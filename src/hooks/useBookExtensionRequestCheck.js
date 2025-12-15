import { useEffect, useState } from 'react';
import useSystemURLCon from './useSystemURLCon';
import axios from 'axios';
import useGetToken from './useGetToken';
import { useNavigate } from 'react-router-dom';

const useBookExtensionRequestCheck = (customUrl, mainData) => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [hasPendingBookExtension, setHasPendingBookExtension] = useState(false);

    const BookExtensionRequestCheck = async () => {
        try {
            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/${customUrl}`, {
                userId: mainData.userId,
                libraryId: mainData.libraryId
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setHasPendingBookExtension(response.data.pendingExtensionCheck);
        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        }
    };

    useEffect(() => {
        if(mainData) {
            console.log("mainData: ", mainData);
            
            BookExtensionRequestCheck();
        }    
    }, [mainData, customUrl]);

    return { hasPendingBookExtension, refreshCheck: BookExtensionRequestCheck };
}

export default useBookExtensionRequestCheck;
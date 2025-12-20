import React, { useEffect, useState } from 'react'
import useGetToken from '../../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { useNavigate } from 'react-router-dom';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import axios from 'axios';
import TraineeInfo from '../../../../components/TraineeInfo/TraineeInfo';

const AViewBorrower = ({ userId }) => {
    const [trainee, setTrainee] = useState(null);
    const [isFetching, setIsFetching] = useState(true);
    const { getToken, removeToken } = useGetToken();
    const { url } = useSystemURLCon();
    const navigate = useNavigate();

    const GetTraineeFromRequest = async () => {
        try {
            setIsFetching(true);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/trainee-info/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setTrainee(response.data.traineeInfo);
        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        } finally {
            setIsFetching(false);
        }
    }

    useEffect(() => {
        GetTraineeFromRequest();
        return () => {};
    }, [userId]);

    return (
        <>
            {
                isFetching
                    ? <SkeletonLoader onViewMode="update" />
                    : <TraineeInfo trainee={trainee} isTrainee={trainee.role === 'TRAINEE'} />
            }
        </>
    )
}

export default AViewBorrower;
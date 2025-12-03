import { useEffect, useState } from 'react'
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import useGetToken from '../../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import useDateFormat from '../../../../../../hooks/useDateFormat';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import NMPDataTable from '../../../../components/NMPDataTable/NMPDataTable';
import NoDataFound from '../../../../components/NoDataFound';

const AUserActivities = () => {
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const { url } = useSystemURLCon();
    const { user_id } = useParams();
    const [activities, setActivities] = useState([]);
    const [isFetchingActivities, setIsFetchingActivities] = useState(true);
    const { formatDateToReadable } = useDateFormat();

    useEffect(() => {
        GetActivities(true);
        return () => {};
    }, []);

    const tableColumns = [
        {
            name: "Date",
            selector: row => formatDateToReadable(row.created_at, true),
            sortable: true,
            minWidth: "300px",
            maxWidth: "300px",
            style: { whiteSpace: "nowrap" },
        },
        {
            name: "Activity",
            selector: row => row.actions,
            sortable: true,
        },
    ];

    const GetActivities = async (isInitialLoad) => {
        try {
            setIsFetchingActivities(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/masterlist/user/get_user_activities/${user_id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            
            if(response.status === 200) {
                setActivities(response.data.activities);
            } 
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                alert(error.response.data.message);
            }
        } finally {
            setIsFetchingActivities(false);
        }
    }
    
    return (
        <>
            {
                isFetchingActivities
                    ? <SkeletonLoader onViewMode='update' />
                    : activities.length > 0 
                        ? <NMPDataTable 
                            withExport
                            progressPending={isFetchingActivities}
                            columns={tableColumns} 
                            data={activities}
                            selectableRows={false}
                            selectedRows={null}
                        /> : <NoDataFound message="No activities yet." />
            }
        </>
    )
}

export default AUserActivities;
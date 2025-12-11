import { useEffect, useState } from 'react'
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import useGetToken from '../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import useDateFormat from '../../../../../hooks/useDateFormat';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import NoDataFound from '../../../components/NoDataFound';
import NMPDataTable from '../../../components/NMPDataTable/NMPDataTable';
import useGetCurrentUser from '../../../../../hooks/useGetCurrentUser';
import useEchoBroadcast from '../../../../../hooks/useEchoBroadCast';

const ViewActivities = () => {
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const { url } = useSystemURLCon();
    const [activities, setActivities] = useState([]);
    const [isFetchingActivities, setIsFetchingActivities] = useState(true);
    const { formatDateToReadable } = useDateFormat();
    const { echoInstance } = useEchoBroadcast();
    let ab = 0;

    useEffect(() => {
        GetActivities(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-audit-trail-updates"; 
            echoInstance.private(channelName).listen('BEAuditTrail', (_) => GetActivities(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance]);

    const tableColumns = [
        {
            name: "Date",
            selector: row => formatDateToReadable(row.created_at, true),
            sortable: true,
            width: "300px",
            style: { whiteSpace: "nowrap" },
        },
        {
            name: "From",
            selector: row => `User ID#${row.user_id}`,
            sortable: true,
            width: "270px",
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
            const response = await axios.get(`${url}/admin/my-account/get_activities`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            
            if(response.status === 200) {
                const processedData = response.data.activities.map((item, index) => item.id ? { 
                    ...item, 
                    'index': index % 10 
                } : item);
                setActivities(processedData);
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

export default ViewActivities;
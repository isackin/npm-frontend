import PageName from '../../components/PageName';
import NMPDataTable from '../../components/NMPDataTable/NMPDataTable';
import { useEffect, useState } from 'react';
import SkeletonLoader from '../../components/SkeletonLoader/SkeletonLoader';
import NoDataFound from '../../components/NoDataFound';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import useGetToken from '../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../hooks/useSystemURLCon';
import useDateFormat from '../../../../hooks/useDateFormat';

const AuditTrails = () => {
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const { url } = useSystemURLCon();
    const [activities, setActivities] = useState([]);
    const [isFetchingActivities, setIsFetchingActivities] = useState(true);
    const { formatDateToReadable } = useDateFormat();

    const GetActivities = async (isInitialLoad) => {
        try {
            setIsFetchingActivities(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/my-account/get_activities`, {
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
        }
    ];

    return (
        <>
            <PageName pageName={[
                { 'name': 'My Account', 
                    'last': false,  

                },
                {
                    'name': 'Audit Trails',
                    'url': '/welcome/trainee/my-account/audit-trails',
                    'last': true,
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border shadow-sm rounded-0">
                                <div className="card-body">
                                    {
                                        isFetchingActivities
                                            ? <SkeletonLoader onViewMode='update' />
                                            : activities.length > 0 
                                                ? <NMPDataTable 
                                                    progressPending={isFetchingActivities}
                                                    columns={tableColumns} 
                                                    data={activities}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No activities yet." />
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default AuditTrails;
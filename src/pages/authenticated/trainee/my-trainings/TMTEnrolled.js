import { useNavigate } from "react-router-dom";
import useGetToken from "../../../../hooks/useGetToken";
import PageName from "../../components/PageName";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import { useEffect, useState } from "react";
import axios from "axios";
import useDateFormat from "../../../../hooks/useDateFormat";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
import NoDataFound from "../../components/NoDataFound";
import useCountDaysWithoutSunday from "../../../../hooks/useCountDaysWithoutSunday";
import DropdownMenu from "../../components/DropdowMenu";
import ModalChangeColor from "./components/ModalChangeColor";
import useEchoBroadcast from "../../../../hooks/useEchoBroadCast";

const TMTEnrolled = () => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [applications, setApplications] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { formatDateToReadable } = useDateFormat();
    const { countDays } = useCountDaysWithoutSunday();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { echoInstance } = useEchoBroadcast();

    useEffect(() => {
        GetApplications(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(!isModalOpen) {
            const channelName = "initialize-trainee-application-updates"; 
            echoInstance.private(channelName).listen('BETraineeApplication', (_) => GetApplications(false));
            return () => echoInstance.leave(channelName);
        }
    }, [isModalOpen]);

    const GetApplications = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/enrollment/get_applications`, {
                applicationStatus : ['ENROLLED']
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(response.status === 200) {
                setApplications(response.data.applications);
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
            <PageName pageName={[
                {
                    'name' : 'My Trainings',
                    'last' : false
                },
                {
                    'name' : 'Enrolled',
                    'last' : true,
                    'url' : '/welcome/trainee/my-trainings/enrolled'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">


                        {
                            isFetching 
                                ? <div className="col-xl-12">
                                    <div className="card border shadow-sm rounded-0">
                                        <div className="card-body"><SkeletonLoader onViewMode="update"/></div>
                                    </div>
                                </div> : applications.length > 0 
                                    ?  applications.map((a, i) => (
                                            <>
                                                <div className="col-xl-4 mb-2" key={i}>
                                                    <ModalChangeColor 
                                                        id={a.id}
                                                        data={a.bgColor ?? ''}
                                                        modalTitle="Change Background Color"
                                                        callbackFunction={(e) => {
                                                            GetApplications(false);
                                                            setIsModalOpen(e);
                                                        }}
                                                    />

                                                    <div className='card border shadow-sm' style={{ backgroundColor: a.bgColor ?? 'white' }}>
                                                        <div className='card-header text-right py-2'>
                                                            <DropdownMenu id={a.id} noMarginRight={true} menuItems={[
                                                                {
                                                                    'icon' : 'launch',
                                                                    'url' : '#',
                                                                    'data-toggle' : '',
                                                                    'data-target' : '',
                                                                    'id' : 'e',
                                                                    'textColor' : '',
                                                                    'label' : 'View Training'
                                                                },
                                                                {
                                                                    'icon' : 'color_lens',
                                                                    'url' : '#',
                                                                    'data-toggle' : 'modal',
                                                                    'data-target' : `#change_bgcolor_${a.id}`,
                                                                    'id' : 'e',
                                                                    'textColor' : '',
                                                                    'label' : 'Change color',
                                                                        'onClick' : () => setIsModalOpen(true)
                                                                },
                                                            ]} />
                                                        </div>

                                                        <div className="card-body">
                                                            <div className="text-bold h6" style={{ textOverflow: 'ellipsis' }}>
                                                                { a.training.module.name }
                                                            </div>

                                                            <div>{ a.training.module_type.name } ({ a.training_schedule.training_venue } - { a.training_schedule.training_schedule_preference })</div>
                                                            <div>{formatDateToReadable(a.training_schedule.training_schedule_from)} to {formatDateToReadable(a.training_schedule.training_schedule_to)} ({countDays(a.training_schedule.training_schedule_from, a.training_schedule.training_schedule_to)} days)</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                    )) : <div className="col-xl-12">
                                        <div className="card border shadow-sm rounded-0">
                                            <div className="card-body">
                                                <NoDataFound message="No enrolled trainings." />
                                            </div>
                                        </div>
                                    </div>
                        }
                    </div>
                </div>
            </section>
        </>
    )
}

export default TMTEnrolled;
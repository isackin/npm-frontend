import { useEffect, useState } from "react";
import PageName from "../../components/PageName";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
import TabTemplate from "../../components/TabTemplate";
import useEchoBroadcast from './../../../../hooks/useEchoBroadCast';
import useGetBookReservationCount from './../../../../hooks/useGetBookReservationCount';
import TDormitoryRequests from "./TDormitoryRequests";

const TDashboard = () => {
    const [tabId, setTabId] = useState(0);
    const [isTabDisabled, setIsTabDisabled] = useState(true);

    const STATUS_CONSTANTS = {
        IN_PROGRESS: [
            'PENDING',
            'EXTENDING',
            'TRANSFERRED',
            'FOR PAYMENT',
            'PROCESSING PAYMENT',
        ],
        SUCCESS: [
            'APPROVED',
            'PAID',
        ],
        CLOSED: [
            'TERMINATED',
            'REJECTED',
            'CANCELLED',
        ]
    };

    const { echoInstance } = useEchoBroadcast();
    
    // HARDCODED DATA FOR FRONTEND DEVELOPMENT
    const [reservationCount, setReservationCount] = useState({
        total: 8,
        in_progress: 4,
        success: 2,
        closed: 2
    });

    const refreshCount = () => {
        // Mock refresh - keeps same data for development
        setReservationCount({
            total: 8,
            in_progress: 4,
            success: 2,
            closed: 2
        });
    };

    // Original hook (commented out for development)
    // const { reservationCount, refreshCount } = useGetBookReservationCount(true, 'dormitories/count_book_reservation');

    useEffect(() => {
        if (echoInstance) {
            const channelName = "initialize-library-updates";
            echoInstance.private(channelName).listen('BELibrary', (_) => refreshCount());
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance]);


    return (
        <>
            <PageName
                pageName={[
                    {
                        name: "Dormitory",
                        last: true,
                    },
                ]}
            />

            <section className="content ">
                <div className="container-fluid ">
                    <div className="row fade-up ">
                        <div className="col-xl-12 ">
                            {reservationCount.length <= 0
                                ? <SkeletonLoader onViewMode={"update"} />
                                : <>

                                    <TabTemplate
                                        tabId={tabId}
                                        // disabled={isTabDisabled}
                                        tabs={[
                                            {
                                                icon: "push_pin",
                                                label: `All Requests (${reservationCount?.total ?? 0})`,
                                                index: 0
                                            },
                                            {
                                                icon: "hourglass_empty",
                                                label: `In Progress (${reservationCount?.in_progress ?? 0})`,
                                                index: 1
                                            },
                                            {
                                                icon: "check_circle",
                                                label: `Success (${reservationCount?.success ?? 0})`,
                                                index: 2
                                            },
                                            {
                                                icon: "cancel",
                                                label: `Closed (${reservationCount?.closed ?? 0})`,
                                                index: 3
                                            },
                                        ]}
                                        callbackFunction={(e) => setTabId(e)}
                                    />

                                    <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white p-0 m-0 pt-3">
                                        <div className="card-body p-0 m-0">
                                            <div role="tabpanel" hidden={tabId !== 0} id={`dormitory-tabpanel-0`} aria-labelledby={`dormitory-tab-0`}>
                                                {tabId === 0 && <TDormitoryRequests callbackFunction={(e) => setIsTabDisabled(e)} />}
                                            </div>

                                            <div role="tabpanel" hidden={tabId !== 1} id={`dormitory-tabpanel-1`} aria-labelledby={`dormitory-tab-1`}>
                                                {tabId === 1 && <TDormitoryRequests callbackFunction={(e) => setIsTabDisabled(e)} type={STATUS_CONSTANTS.IN_PROGRESS} />}
                                            </div>

                                            <div role="tabpanel" hidden={tabId !== 2} id={`dormitory-tabpanel-2`} aria-labelledby={`dormitory-tab-2`}>
                                                {tabId === 2 && <TDormitoryRequests callbackFunction={(e) => setIsTabDisabled(e)} type={STATUS_CONSTANTS.SUCCESS} />}
                                            </div>

                                            <div role="tabpanel" hidden={tabId !== 3} id={`dormitory-tabpanel-3`} aria-labelledby={`dormitory-tab-3`}>
                                                {tabId === 3 && <TDormitoryRequests callbackFunction={(e) => setIsTabDisabled(e)} type={STATUS_CONSTANTS.CLOSED} />}
                                            </div>
                                        </div>
                                    </div>
                                </>
                            }
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default TDashboard;
import { useEffect, useState } from "react";
import PageName from "../../../../components/PageName"
import TabTemplate from "../../../../components/TabTemplate";
import LMRContent from "./LMRContent";
import useGetBookReservationCount from "../../../../../../hooks/useGetBookReservationCount";
import SkeletonLoader from "../../../../components/SkeletonLoader/SkeletonLoader";
import useEchoBroadcast from "../../../../../../hooks/useEchoBroadCast";

const LibraryOtherUserMyRequests = () => {
    const { echoInstance } = useEchoBroadcast();
    const { reservationCount, refreshCount } = useGetBookReservationCount(true, 'books/get_book_reservation/count_book_reservation', 'admin');
    
    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-library-updates"; 
            echoInstance.private(channelName).listen('BELibrary', (_) => refreshCount());
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance]);

    const [tabId, setTabId] = useState(0);

    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'My Requests',
                    'last' : true,
                    'address' : '/welcome/admin/library/my-requests'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-xl-12">
                            {
                                reservationCount.length <= 0
                                    ? <SkeletonLoader onViewMode={'update'} />
                                    : <>
                                        <TabTemplate 
                                            tabId={tabId}
                                            tabs={[
                                                {
                                                    icon: "push_pin",
                                                    label: `All Request (${reservationCount?.total ?? 0})`,
                                                    index: 0
                                                },
                                                {
                                                    icon: "notification_important",
                                                    label: `active (${reservationCount?.active ?? 0})`,
                                                    index: 1
                                                },
                                                {
                                                    icon: "assignment",
                                                    label: `for csm (${reservationCount?.for_csm ?? 0})`,
                                                    index: 2
                                                },
                                                {
                                                    icon: "done",
                                                    label: `completed (${reservationCount?.completed ?? 0})`,
                                                    index: 3
                                                },
                                                {
                                                    icon: "more_time",
                                                    label: `extending (${reservationCount?.extending ?? 0})`,
                                                    index: 4
                                                }
                                            ]}
                                            callbackFunction={(e) => setTabId(e)}
                                        />

                                        <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-transparent">
                                            <div className="card-body p-0">
                                                <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                                    { tabId === 0 && <LMRContent /> }
                                                </div>

                                                <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                                    { tabId === 1 && <LMRContent type="ACTIVE" /> }
                                                </div>

                                                <div role="tabpanel" hidden={tabId !== 2} id={`simple-tabpanel-2`} aria-labelledby={`simple-tab-2`}>
                                                    { tabId === 2 && <LMRContent type="FOR CSM" /> }
                                                </div>

                                                <div role="tabpanel" hidden={tabId !== 3} id={`simple-tabpanel-3`} aria-labelledby={`simple-tab-3`}>
                                                    { tabId === 3 && <LMRContent type="COMPLETED" /> }
                                                </div>

                                                <div role="tabpanel" hidden={tabId !== 4} id={`simple-tabpanel-4`} aria-labelledby={`simple-tab-4`}>
                                                    { tabId === 4 && <LMRContent type="EXTENDING" /> }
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
    )
}

export default LibraryOtherUserMyRequests;
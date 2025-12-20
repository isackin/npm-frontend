import { useEffect, useState } from 'react';
import useEchoBroadcast from '../../../../hooks/useEchoBroadCast';
import PageName from '../../components/PageName';
import SkeletonLoader from '../../components/SkeletonLoader/SkeletonLoader';
import useGetBookReservationCount from './../../../../hooks/useGetBookReservationCount';
import TabTemplate from './../../components/TabTemplate';
import TLibraryRequests from './../library/TLibraryRequests';
const Invoice = () => {
    const [tabId, setTabId] = useState(0);
    const [isTabDisabled, setIsTabDisabled] = useState(true);


    const { echoInstance } = useEchoBroadcast();
    const { reservationCount, refreshCount } = useGetBookReservationCount(false, 'libraries/requests/count');

    useEffect(() => {
        if (echoInstance) {
            const channelName = "initialize-library-updates";
            echoInstance.private(channelName).listen('BELibrary', (_) => refreshCount());
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance]);

    // console.log('reserve',reservationCount);

    return (
        <>
            <PageName pageName={[
                {
                    'name': 'Trainee',
                    'last': false
                },
                {
                    'name': 'Invoice',
                    'last': true,
                    'url': '/welcome/trainee/invoice'
                }
            ]} />

            <section className="content ">
                <div className="container-fluid ">
                    <div className="row fade-up ">
                        <div className="col-xl-12 ">
                            {
                                reservationCount.length <= 0
                                    ? <SkeletonLoader onViewMode={'update'} />
                                    : <>
                                        <TabTemplate
                                            tabId={tabId}
                                            disabled={isTabDisabled}
                                            tabs={[
                                                {
                                                    icon: "push_pin",
                                                    label: `All (${reservationCount?.total ?? 0})`,
                                                    index: 0
                                                },
                                                {
                                                    icon: "fitness_center",
                                                    label: `Training (${reservationCount?.active ?? 0})`,
                                                    index: 1
                                                },
                                                {
                                                    icon: "apartment",
                                                    label: `Dormitory (${reservationCount?.extending ?? 0})`,
                                                    index: 2
                                                },
                                                {
                                                    icon: "bookmark",
                                                    label: `Library (${reservationCount?.extending ?? 0})`,
                                                    index: 3
                                                },
                                            ]}
                                            callbackFunction={(e) => setTabId(e)}
                                        />

                                        <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white p-0 m-0 pt-3">
                                            <div className="card-body p-0 m-0">
                                                <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                                    {tabId === 0 && <TLibraryRequests callbackFunction={(e) => setIsTabDisabled(e)} />}
                                                </div>
                                                <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                                    {tabId === 1 && <TLibraryRequests callbackFunction={(e) => setIsTabDisabled(e)} type="ACTIVE" />}
                                                </div>
                                                <div role="tabpanel" hidden={tabId !== 2} id={`simple-tabpanel-2`} aria-labelledby={`simple-tab-2`}>
                                                    {tabId === 2 && <TLibraryRequests callbackFunction={(e) => setIsTabDisabled(e)} type="EXTENDING" />}
                                                </div>
                                                <div role="tabpanel" hidden={tabId !== 3} id={`simple-tabpanel-3`} aria-labelledby={`simple-tab-3`}>
                                                    {tabId === 3 && <TLibraryRequests callbackFunction={(e) => setIsTabDisabled(e)} type="FOR CSM" />}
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

export default Invoice;
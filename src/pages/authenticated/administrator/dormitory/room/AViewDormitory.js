import PageName from '../../../components/PageName'
import { useParams } from 'react-router-dom';
import TabTemplate from '../../../components/TabTemplate';
import { useState } from 'react';
import ADormOverview from './ADormOverview';
import ARooms from './ARooms';

const AViewDormitory = () => {
    const { room_id } = useParams();
    const [tabId, setTabId] = useState(0);

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Dormitory',
                    'last' : false
                }, 
                {
                    'name' : 'Dormitories',
                    'last' : false,
                    'address' : '/welcome/admin/dormitory/dormitories'
                },
                {
                    'name' : 'View Dormitory',
                    'last' : false
                }, 
                {
                    'name' : `ID#: ${room_id}`,
                    'last' : true,
                    'address' : `/welcome/admin/dormitory/dormitories/view/${room_id}`
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <TabTemplate 
                                tabId={tabId}
                                tabs={[
                                    {
                                        icon: "info",
                                        label: "Overview",
                                        index: 0
                                    },
                                    {
                                        icon: "meeting_room",
                                        label: "Rooms",
                                        index: 1
                                    },
                                    {
                                        icon: "people",
                                        label: "Tenants",
                                        index: 2
                                    }
                                ]}
                                callbackFunction={(e) => setTabId(e)}
                            />

                            <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body p-0">
                                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        { tabId === 0 && <ADormOverview room_id={room_id} /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        { tabId === 1 && <ARooms room_id={room_id} /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 2} id={`simple-tabpanel-2`} aria-labelledby={`simple-tab-2`}>
                                        Tenants Content
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default AViewDormitory;
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import PageName from '../../../components/PageName';
import TabTemplate from '../../../components/TabTemplate';
import ExtensionBook from './Content/ExtensionBook';
import ViewBook from './Content/ViewBook';

const ViewTab = () => {
    const [tabId, setTabId] = useState(0);
    const { id } = useParams();


    return (
        <>
            <PageName pageName={[
                {
                    'name': 'Library',
                    'last': false
                },
                {
                    'name': 'My Requests',
                    'last': true,
                    'url': '/welcome/trainee/library/requests'
                },
                {
                    'name': 'View',
                    'last': false
                },
                {
                    'name': `Trace # ${id}`,
                    'last': true,
                    'url': `/welcome/trainee/library/requests/view/${id}`
                },
            ]} />

            <section className="content p-0">
                <div className="container-fluid ">
                    <div className="row fade-up ">
                        <div className="col-xl-12 ">
                            <TabTemplate
                                tabId={tabId}
                                tabs={[
                                    {
                                        icon: "push_pin",
                                        label: `Request Details`,
                                        index: 0
                                    },
                                    {
                                        icon: "notification_important",
                                        label: "Extend",

                                        index: 1
                                    },
                                    {
                                        icon: "report_problem",
                                        label: "Expired",
                                        index: 2
                                    },
                                ]}
                                callbackFunction={(e) => setTabId(e)}
                            />

                            <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white p-0 m-0 pt-3">
                                <div className="card-body p-0 m-0">
                                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        {tabId === 0 && <ViewBook id={id} />}
                                    </div>
                                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        <AlertBox
                                            type="warning"
                                            bgColor="#fff7e6"
                                            icon="exclamation-triangle"
                                            title="Important Borrowing Information"
                                            message="The books listed below are eligible for extension. You may extend each borrowed item for up to 12 additional days from its original due date. Please be aware that late returns accrue daily fees, and frequent delays may affect your borrowing privileges."
                                        />
                                        {tabId === 1 && <ExtensionBook id={id} />}
                                    </div>
                                    
                                    <div role="tabpanel" hidden={tabId !== 2} id={`simple-tabpanel-2`} aria-labelledby={`simple-tab-2`}>
                                        {tabId === 2 && <ViewBook type="EXPIRED" />}
                                    </div>
                                    {/* <div role="tabpanel" hidden={tabId !== 3} id={`simple-tabpanel-3`} aria-labelledby={`simple-tab-3`}>
                                        {tabId === 3 && <ViewBook type="COMPLETED" />}
                                    </div> */}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}
export const AlertBox = ({ type = 'info', icon, title, message, color = '#0078d4', bgColor }) => (
    <div className={`alert alert-${type} border-0 shadow-sm mb-3`} style={{ backgroundColor: bgColor, borderLeft: `3px solid ${color}`, padding: '0.75rem 1rem' }}>
        <div className="row align-items-center">
            <div className="col-auto">
                <span className={`fas fa-${icon}`} style={{ fontSize: '18px', color }}></span>
            </div>
            <div className="col" style={{ fontSize: '14px', lineHeight: '1.5', color: 'black' }}>
                <strong className="d-block mb-1" style={{ fontSize: '13px' }}>{title}</strong>
                {message}
            </div>
        </div>
    </div>
);
export default ViewTab;
import PageName from '../../../components/PageName';
import ARPending from './components/ARPending';
import ARForPayment from './components/ARForPayment';
import ARPaid from './components/ARPaid';
import ARApproved from './components/ARApproved';
import { useState } from 'react';
import { Tab, Tabs } from '@mui/material';

const ARoomRequest = () => {
    const [tabId, setTabId] = useState(0);
    const handleChange = (_, newValue) => setTabId(newValue);

    const tabLabel = (icon, label, index) => {
        return <div className={`d-flex align-items-center ${tabId === index && 'text-bold'}`}>
            <span className='material-icons-outlined mr-2' style={{ fontSize: "18px" }}>{icon}</span>
            { label }
        </div>
    }

    const tabProps = (index) => {
        return {
            'id': `simple-tab-${index}`,
            'style': {backgroundColor: tabId === index ? 'rgb(225.6, 233.7, 247.05)' : 'white'},
            'className': `rounded`,
            'aria-controls': `simple-tabpanel-${index}`
        };
    }

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Dormitory',
                    'last' : false
                }, 
                {
                    'name' : 'Requests',
                    'last' : true,
                    'address' : '/welcome/admin/dormitory/room-requests'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div sx={{ maxWidth: { xs: 320, sm: 480 } }}>
                                <Tabs value={tabId} onChange={handleChange} aria-label="BOOK TABS" variant="scrollable" scrollButtons="auto">
                                    <Tab label={tabLabel("pending", "Pending", 0)} { ...tabProps(0) } />
                                    <Tab label={tabLabel("payment", "For Payment", 1)} { ...tabProps(1) } />
                                    <Tab label={tabLabel("receipt", "Paid", 2)} { ...tabProps(2) } />
                                    <Tab label={tabLabel("thumb_up", "Approved", 3)} { ...tabProps(3) } />
                                    <Tab label={tabLabel("extension", "Others", 4)} { ...tabProps(4) } />
                                </Tabs>
                            </div>

                            <div className="card shadow-sm border rounded-0">
                                <div className="card-body">
                                    { tabId === 0 && <ARPending /> }
                                    { tabId === 1 && <ARForPayment /> }
                                    { tabId === 2 && <ARPaid /> }
                                    { tabId === 3 && <ARApproved /> }
                                    { tabId === 4 && 'Under development. Please wait...' }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default ARoomRequest;
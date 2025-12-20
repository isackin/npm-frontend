import { useState } from "react";
import useGetCurrentUser from "../../../../hooks/useGetCurrentUser";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import PageName from "../../components/PageName";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
import { Tab, Tabs } from '@mui/material';

const TDigitalID = () => {
    const { urlWithoutToken } = useSystemURLCon();
    const { userData } = useGetCurrentUser();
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
                    'name': 'My Account', 
                    'last': false,  
                },
                {
                    'name': 'Digital ID',
                    'url': '/welcome/trainee/my-account/digital-id',
                    'last': true,
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-4">
                            <Tabs value={tabId} onChange={handleChange} aria-label="BOOK TABS">
                                <Tab label={tabLabel("camera_front", "Front", 0)} { ...tabProps(0) } />;
                                <Tab label={tabLabel("camera_rear", "Back", 1)} { ...tabProps(1) } />;
                            </Tabs>

                            <div className="card border shadow-sm rounded-0">
                                {
                                    !userData 
                                        ? <SkeletonLoader onViewMode="update" />
                                        :  tabId === 0
                                            ?  <>
                                                <img src="/system-images/id-front-bg.png" className="card-img-top img-fluid" />

                                                <div className="card-img-overlay px-5" style={{ marginTop: '34%' }}>
                                                    <div className="row">
                                                        <div className="col-6">
                                                            <img src={`${urlWithoutToken}/user_images/${userData?.profile_picture}`} alt="" className="w-100" />
                                                        </div>

                                                        <div className="col-6">
                                                            <img src={`${urlWithoutToken}/qr/user/${userData?.qr}.png`} alt="" className="w-100" />
                                                        </div>

                                                        <div className="col-12 mt-4 pt-2 text-center">
                                                            <h3 className="text-bold">{ userData?.fname + ' ' + (userData?.mname ?? '') + ' ' + (userData?.lname ?? '') + ' ' + (userData?.suffix ?? '')}</h3>
                                                        
                                                            <div className="mt-5 h5">ID#: { userData?.id }</div>
                                                            <div className="mt-2 h5">{ userData?.email }</div>
                                                            <div className="mt-2 h5">{ userData?.additional_trainee_info.general_info.gen_info_number_one }</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </> : <>
                                                <img src="/system-images/id-back-bg.png" className="card-img-top img-fluid" />
                                            </>
                                }
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default TDigitalID;
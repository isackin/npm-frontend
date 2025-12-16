import { useNavigate } from "react-router-dom";
import PageName from "../../components/PageName";
import ACreateOrUpdateRoom from "./ACreateOrUpdateRoom";

const ACreateRoom = () => {
    const navigate = useNavigate();

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Dormitory',
                    'last' : false
                }, 
                {
                    'name' : 'Create New Room',
                    'last' : true,
                    'address' : '/welcome/admin/dormitory/new'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    <ACreateOrUpdateRoom 
                                        data={null}
                                        httpMethod="POST"
                                        id={0}
                                        callbackFunction={() => navigate('/welcome/admin/dormitory/dormitories')}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default ACreateRoom;
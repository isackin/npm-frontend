import { useNavigate, useParams } from 'react-router-dom';
import PageName from '../../../components/PageName';
import ABookRequests from './ABookRequests';
import useCapitalizeEveryWord from '../../../../../hooks/useCapitalizeEveryWord';

const ALR = () => {
    const { type } = useParams();
    const navigate = useNavigate();
    const { CapitalizeEveryWord } = useCapitalizeEveryWord();
    const finalType = type === 'for-csm' ? 'FOR CSM' : String(type).toUpperCase();

    if(!["ALL", "ACTIVE", "FOR CSM", "COMPLETED", "EXTENDING"].includes(finalType)) navigate('/access-denied'); 

    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'Requests',
                    'last' : false
                },
                {
                    'name' : CapitalizeEveryWord(finalType),
                    'last' : true,
                    'address' : `/welcome/admin/library/requests/${type}`
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    <ABookRequests type={finalType === "ALL" ? null : (finalType === 'for-csm' ? 'FOR CSM' : String(finalType).toUpperCase())} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default ALR;
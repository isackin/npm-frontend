import PageName from '../../../components/PageName';
import { useEffect, useState } from 'react';
import ARContent from './components/ARContent';
import { useNavigate, useParams } from 'react-router-dom';
import useCapitalizeEveryWord from '../../../../../hooks/useCapitalizeEveryWord';

const ARoomRequest = () => {
    const { type } = useParams();
    const { CapitalizeEveryWord } = useCapitalizeEveryWord();
    const navigate = useNavigate();
    const [finalType, setFinalType] = useState(null);

    useEffect(() => {
        switch (type) {
            case 'all':
                setFinalType([]);
                break;

            case 'pending':
                setFinalType(['PENDING']);
                break;

            case 'active':
                setFinalType(['ACTIVE', 'PAID', 'PROCESSING PAYMENT']);
                break;

            case 'approved':
                setFinalType(['APPROVED']);
                break;

            case 'extending':
                setFinalType(['EXTENDING']);
                break;

            case 'settled':
                setFinalType(['REJECTED', 'CANCELLED', 'TERMINATED']);
                break;
        
            default:
                navigate('/access-denied');
                break;
        }

        return () => {};
    }, [type]);

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Dormitory',
                    'last' : false
                }, 
                {
                    'name' : 'Requests',
                    'last' : false
                },
                {
                    'name' : CapitalizeEveryWord(type),
                    'last' : true,
                    'address' : `/welcome/admin/dormitory/requests/${type}`
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    { finalType && <ARContent type={finalType} rawType={type} /> }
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
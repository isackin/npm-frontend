import { useNavigate } from 'react-router-dom';
import PageName from '../../../components/PageName'
import LACreateOrUpdateBook from './components/ACreateOrUpdateBook';

const ANewBook = () => {
    const navigate = useNavigate();
    
    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'Create New Book',
                    'last' : true,
                    'address' : '/welcome/admin/library/books'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body p-0">
                                    <LACreateOrUpdateBook  
                                        data={null}
                                        id={0}
                                        httpMethod="POST"
                                        callbackFunction={() => navigate('/welcome/admin/library/books')}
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

export default ANewBook;
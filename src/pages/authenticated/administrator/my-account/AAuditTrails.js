import PageName from '../../components/PageName';
import ViewActivities from './MyAccountComponents/ViewActivities';

const AAuditTrails = () => {
    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'My Account',
                    'last' : false
                },
                {
                    'name' : 'Audit Traiils',
                    'last' : true,
                    'url' : '/welcome/admin/my-account/audit-trails'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    <ViewActivities />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default AAuditTrails;
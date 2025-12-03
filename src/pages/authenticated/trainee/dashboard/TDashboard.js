import PageName from "../../components/PageName";

const TDashboard = () => {
    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Dashboard',
                    'last' : true
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border shadow-sm rounded-0">
                                <div className="card-body">
                                    <div className="alert alert-light w-50 mb-0">
                                        <i className="fas fa-code mr-2"></i> Under development ...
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

export default TDashboard;
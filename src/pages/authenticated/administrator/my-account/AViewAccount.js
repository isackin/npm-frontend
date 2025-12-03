import PageName from '../../components/PageName';
import UpdateAdminAccount from './MyAccountComponents/UpdateAdminAccount';

const AViewAccount = () => {
    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'My Account',
                    'last' : false
                },
                {
                    'name' : 'View Account',
                    'last' : true,
                    'url' : '/welcome/admin/my-account/view-account'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <UpdateAdminAccount />
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default AViewAccount;
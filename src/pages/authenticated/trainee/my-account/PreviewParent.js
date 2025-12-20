import SkeletonLoader from '../../components/SkeletonLoader/SkeletonLoader';
import PageName from '../../components/PageName';
import { ProfilePictureSection, AlertBox } from './MyAccountFormSections';
import Preview from './preview';
import useMyAccountLogic from './useMyAccountLogic';
import { useEffect } from 'react';

const PreviewParent = () => {
    const logic = useMyAccountLogic();

    useEffect(() => logic.initializeUserData(true), [logic]);

    return (
        <>
            <PageName pageName={[
                { 'name': 'My Account', 
                    'last': false,  

                },
                {
                    'name': 'Preview',
                    'url': '/welcome/trainee/my-account/preview',
                    'last': true,
                }
                ]} />
            
            <logic.SubmitLoadingAnim cls="loader" />
            <logic.Toast />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border shadow-sm rounded-0">
                                <div className="card-body">
                                    {
                                        logic.isFetching ? <>
                                            <SkeletonLoader onViewMode='update' />
                                        </> : <>
                                            <AlertBox type="info" icon="info-circle" title="Profile Overview" message="You are currently viewing a preview of your profile. This information is what is currently saved and active on your account." />
                                            <ProfilePictureSection avatarPreview={logic.avatarPreview} fileInputRef={logic.fileInputRef} CheckUploadedAvatar={logic.CheckUploadedAvatar} setAvatarPreview={logic.setAvatarPreview} />
                                            <Preview logic={logic} ></Preview>
                                        </>
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default PreviewParent;
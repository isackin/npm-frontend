import React, { useState } from 'react'
import { useParams } from 'react-router-dom';
import PageName from '../../../components/PageName';
import AUserDetails from './components/AUserDetails';
import AUserActivities from './components/AUserActivities';

const AViewUser = () => {
    const { user_id } = useParams();
    
    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Masterlist',
                    'last' : false
                },
                {
                    'name' : 'Users',
                    'last' : false,
                    'address' : `/welcome/admin/masterlist/users`
                },
                {
                    'name' : 'View User',
                    'last' : false
                },
                {
                    'name' : `User ID#: ${user_id}`,
                    'last' : true,
                    'address' : `/welcome/admin/masterlist/users/${user_id}`
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card shadow-sm card-primary card-outline card-outline-tabs border">
                                <div className="card-header rounded-0 p-0 border-bottom-0">
                                    <ul className="nav nav-tabs rounded-0" id="custom-tabs-header-tab" role="tablist">
                                        <li className="nav-item">
                                            <a className="nav-link py-1 active" id="custom-tabs-main-tab" data-toggle="pill" href="#custom-tabs-main" role="tab" aria-controls="custom-tabs-main" aria-selected="true">
                                                <span className="fas fa-info pr-2"></span>
                                                Personal
                                            </a>
                                        </li>

                                        <li className="nav-item">
                                            <a className="nav-link py-1" id="custom-tabs-activities-tab" data-toggle="pill" href="#custom-tabs-activities" role="tab" aria-controls="custom-tabs-activities" aria-selected="false">
                                                <span className="fas fa-history pr-2"></span>
                                                Activities
                                            </a>
                                        </li>
                                    </ul>
                                </div>

                                <div className="card-body p-0">
                                    <div className="tab-content" id="custom-tabs-header-tabContent">
                                        <div className="tab-pane fade show active" id="custom-tabs-main" role="tabpanel" aria-labelledby="custom-tabs-main-tab">
                                            <AUserDetails />
                                        </div>

                                        <div className="tab-pane fade px-4 py-3" id="custom-tabs-activities" role="tabpanel" aria-labelledby="custom-tabs-activities-tab">
                                            <AUserActivities />
                                        </div>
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

export default AViewUser;
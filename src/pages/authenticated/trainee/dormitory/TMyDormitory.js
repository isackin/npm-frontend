import { useMediaQuery } from "react-responsive";

const TMyDormitory = () => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  return (
    <section className="content border-0">
      <div className="container-fluid border-0">
        <div className="pt-3">
          <AlertBox
            type="warning"
            bgColor="#fff3cd"
            icon="exclamation-triangle"
            title="Important: Overdue Book Penalties"
            message="Failure to return books by the specified due date incurs daily late fees. These penalties accumulate until the book is returned. Multiple overdue incidents may lead to suspension of your borrowing privileges."
          />
        </div>

        <div className="row p-1 pt-2">
          <div className="col-xl-12 bg-white p-3 rounded">
            <div>
              <strong>
                Service
              </strong>
            </div>
            <div className="d-flex align-items-center rounded">
              <div className="skeleton-box rounded p-1 mr-2" style={{ height: "auto", width: "120px", backgroundColor: "#f4f6f9" }}>
                <strong>Extension</strong>
              </div>
              <div className="skeleton-box rounded p-1 mr-2" style={{ height: "auto", width: "120px", backgroundColor: "#f4f6f9" }}>
                <strong>Beddings</strong>
              </div>
              <div className="skeleton-box rounded p-1 mr-2" style={{ height: "auto", width: "120px", backgroundColor: "#f4f6f9" }}>
                <strong>Laundry</strong>
              </div>
              <div className="skeleton-box rounded p-1 mr-2" style={{ height: "auto", width: "120px", backgroundColor: "#f4f6f9" }}>
                <strong>Others</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="row p-1 pt-2">
          <div className="col-xl-12 bg-white p-3 rounded">
            <div className="row">

              <div className={`${isMobile ? ' col-12' : 'col-8'} h-100`}>
                <strong>Room Details</strong>
                <div className="skeleton-box rounded d-flex align-items-center" style={{ height: "70px", backgroundColor: "#f4f6f9" }}>

                  <div className="col-12">
                    <div className="card-body">
                      room details
                    </div>
                  </div>

                </div>
              </div>
              {!isMobile &&
                <div className="col-4">
                  <strong>notification</strong>
                  <div className="skeleton-box rounded" style={{ height: "200px", backgroundColor: "#f4f6f9" }}>
                    <div className="card-body">
                      Notification
                    </div>
                  </div>
                </div>
              }
            </div>

            <div className="row mt-2">
              <div className={`${isMobile ? 'col-12' : 'col-lg-4 col-xl-4'}`}>
                <div className="skeleton-box rounded h-100" style={{ height: "auto", minHeight: "300px", backgroundColor: "#f4f6f9" }}>
                  <div className="d-flex justify-content-center align-items-center h-100">
                    Image Placeholder
                  </div>
                </div>
              </div>

              <div className={`${isMobile ? 'col-12' : 'col-lg-8 col-xl-8'} pt-2`}>
                <div className="skeleton-box rounded h-100" style={{ backgroundColor: "#f4f6f9", minHeight: "300px" }}>
                  <div className="p-3">
                    <div className="row">
                      <div className="col-12">
                        <div className="card-header p-0 mb-3">
                          <div className="d-flex justify-content-between">
                            <div className="skeleton-box rounded" style={{
                              height: "24px",
                              width: "200px",
                              backgroundColor: "#e0e0e0"
                            }}></div>
                            <div className="skeleton-box rounded" style={{
                              height: "24px",
                              width: "50px",
                              backgroundColor: "#e0e0e0"
                            }}></div>
                          </div>
                        </div>
                      </div>

                      <div className="card-body p-0">
                        <div className="row mb-2">
                          <div className="col-12 p-0">
                            <div className="skeleton-box rounded p-3" style={{
                              height: "80px",
                              backgroundColor: "#ddceceff"
                            }}>
                              <div className="d-flex justify-content-between align-items-center h-100">
                                <div className="skeleton-box rounded" style={{
                                  height: "20px",
                                  width: "60%",
                                  backgroundColor: "#c9b9b9"
                                }}></div>
                                <div className="skeleton-box rounded" style={{
                                  height: "30px",
                                  width: "80px",
                                  backgroundColor: "#c9b9b9"
                                }}></div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="row mb-2">
                          <div className="col-12 p-0">
                            <div className="skeleton-box rounded p-3" style={{
                              height: "80px",
                              backgroundColor: "#ddceceff"
                            }}>
                              <div className="d-flex justify-content-between align-items-center h-100">
                                <div className="skeleton-box rounded" style={{
                                  height: "20px",
                                  width: "70%",
                                  backgroundColor: "#c9b9b9"
                                }}></div>
                                <div className="skeleton-box rounded" style={{
                                  height: "30px",
                                  width: "80px",
                                  backgroundColor: "#c9b9b9"
                                }}></div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="row">
                          <div className="col-12 p-0">
                            <div className="skeleton-box rounded p-3" style={{
                              height: "80px",
                              backgroundColor: "#ddceceff"
                            }}>
                              <div className="d-flex justify-content-between align-items-center h-100">
                                <div className="skeleton-box rounded" style={{
                                  height: "20px",
                                  width: "50%",
                                  backgroundColor: "#c9b9b9"
                                }}></div>
                                <div className="skeleton-box rounded" style={{
                                  height: "30px",
                                  width: "80px",
                                  backgroundColor: "#c9b9b9"
                                }}></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
export const AlertBox = ({ type = 'info', icon, title, message, color = '#0078d4', bgColor }) => (
  <div className={`alert alert-${type} border-0 shadow-sm mb-3`} style={{ backgroundColor: bgColor, borderLeft: `3px solid ${color}`, padding: '0.75rem 1rem' }}>
    <div className="row align-items-center">
      <div className="col-auto">
      </div>
      <div className="col" style={{ fontSize: '14px', lineHeight: '1.5', color: 'black' }}>
        <strong className="d-block mb-1" style={{ fontSize: '13px' }}>
          <span className={`fas fa-${icon} mr-1`} style={{ fontSize: '18px', color }}></span>

          {title}
        </strong>
        {message}
      </div>
    </div>
  </div>
);
export default TMyDormitory

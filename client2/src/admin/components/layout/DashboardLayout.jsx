import React from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import useAuditHeartbeat from "../../hooks/useAuditHeartbeat";

const DashboardLayout = ({ children }) => {
  useAuditHeartbeat();

  return (
    <div className="dashboard-container">

      <Sidebar />

      <div className="dashboard-main">

        <Topbar />

        <div className="dashboard-content">
          {children}
        </div>

      </div>

    </div>
  );
};

export default DashboardLayout;
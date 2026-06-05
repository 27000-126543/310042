import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import Residents from "@/pages/Residents";
import Repair from "@/pages/Repair";
import RepairDetail from "@/pages/RepairDetail";
import RepairNew from "@/pages/RepairNew";
import Visitor from "@/pages/Visitor";
import VisitorNew from "@/pages/VisitorNew";
import VisitorQrcode from "@/pages/VisitorQrcode";
import Express from "@/pages/Express";
import ExpressNew from "@/pages/ExpressNew";
import Parking from "@/pages/Parking";
import ParkingNew from "@/pages/ParkingNew";
import MutualAid from "@/pages/MutualAid";
import MutualAidNew from "@/pages/MutualAidNew";
import Activities from "@/pages/Activities";
import ActivityDetail from "@/pages/ActivityDetail";
import Login from "@/pages/Login";
import { useStore } from "@/stores/useStore";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { currentUser } = useStore();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="residents" element={<Residents />} />
          <Route path="repair" element={<Repair />} />
          <Route path="repair/:id" element={<RepairDetail />} />
          <Route path="repair/new" element={<RepairNew />} />
          <Route path="visitor" element={<Visitor />} />
          <Route path="visitor/new" element={<VisitorNew />} />
          <Route path="visitor/qrcode/:id" element={<VisitorQrcode />} />
          <Route path="express" element={<Express />} />
          <Route path="express/new" element={<ExpressNew />} />
          <Route path="parking" element={<Parking />} />
          <Route path="parking/new" element={<ParkingNew />} />
          <Route path="mutual-aid" element={<MutualAid />} />
          <Route path="mutual-aid/new" element={<MutualAidNew />} />
          <Route path="activities" element={<Activities />} />
          <Route path="activities/:id" element={<ActivityDetail />} />
          <Route path="*" element={<div className="text-center text-xl text-gray-500 py-12">页面不存在</div>} />
        </Route>
      </Routes>
    </Router>
  );
}

import { Routes, Route } from "react-router-dom";
import PublicRoute from "./utils/publicRoute";
import PrivateRoute from "./utils/privateRoute";
import Dashboard from "./pages/client/Dashboard";
import { Toaster } from "react-hot-toast";
import Home from "./pages/commonPages/Home";
import MainLayout from "./layout/MainLayout";
import ClientDashboard from "./pages/client/Dashboard";

function App() {
  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <PublicRoute>
              <Home />
            </PublicRoute>
          }
        />

        <Route
          element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }
        >
          <Route path="/dashboard" element={<ClientDashboard />} />
        </Route>
      </Routes>
      <Toaster position="top-right" reverseOrder={false} duration={2000} />
    </>
  )
}

export default App;
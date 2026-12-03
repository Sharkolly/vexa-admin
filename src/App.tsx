import { lazy, Suspense } from "react";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
import { Toaster } from 'react-hot-toast';
// const Home = lazy(() => import("./pages/Home"));
// const AddToCart = lazy(() => import("./pages/AddToCart"));
const SignIn = lazy(() => import("./pages/auth/SignIn"));
const SignUp = lazy(() => import("./pages/auth/SignUp"));
const NotFound = lazy(() => import("./pages/404"));
// const VendorDashboard = lazy(() => import("./pages/Dashboard"));
const Layout = lazy(() => import("../components/ui/Layout"));
const ProductForm = lazy(() => import("./pages/AddProductPage"));
// const EditProduct = lazy(() => import("../components/ui/EditForm"));
const Order = lazy(() => import("./pages/Order"));
// const Settings = lazy(() => import("./pages/Settings"));
const Products = lazy(() => import("./pages/Products"));
const LayoutNoFooter = lazy(() => import("../components/ui/LayoutNoFooter"));
const ForgotPassword = lazy(() => import("./pages/auth/forgot-password"));
const ProtectedRoute = lazy(() => import("../components/ProtectedRoute"));
const RedirectRoute = lazy(() => import("../components/RedirectRoute"));
const AdminVendorProfile = lazy(() => import("./pages/Profile"));
import Loader from "../components/Loader";
import VendorComingSoon from "./pages/ComingSoon";

function App() {
  const router = createBrowserRouter(
    createRoutesFromElements(
      <Route>
        <Route
          path="/login"
          element={
            <RedirectRoute>
              <SignIn />
            </RedirectRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <RedirectRoute>
              <SignUp />
            </RedirectRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <RedirectRoute>
              <ForgotPassword />
            </RedirectRoute>
          }
        />
        <Route path="/" element={<Layout />}>
          <Route
            index
            element={
              <ProtectedRoute>
                {/* <VendorDashboard /> */}
                <VendorComingSoon />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <VendorComingSoon />
                {/* <VendorDashboard /> */}
              </ProtectedRoute>
            }
          />
          <Route
            path="/product-form"
            element={
              <ProtectedRoute>
                <ProductForm />
              </ProtectedRoute>
            }
          />
          {/* <Route
              path="/edit-product/:id"
              element={
                <ProtectedRoute>
                  <EditProduct />
                 </ProtectedRoute>
              }
            /> */}
          {/* <Route
            path="/edit-product/:vendor/:id"
            element={
              <ProtectedRoute>
                <EditProduct />
              </ProtectedRoute>
            }
          /> */}
          <Route
            path="/my-product"
            element={
              <ProtectedRoute>
                <Products />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <VendorComingSoon />
                {/* <Settings /> */}
              </ProtectedRoute>
            }
          />
          <Route
            path="/order"
            element={
              <ProtectedRoute>
                {/* <VendorComingSoon /> */}
                <Order />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AdminVendorProfile />
              </ProtectedRoute>
            }
          />
          {/* <Route path="/" element={<VendorDashboard />} /> */}

          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/" element={<LayoutNoFooter />}></Route>
      </Route>,
    ),
  );

  return (
    <Suspense fallback={<Loader />}>
      <RouterProvider router={router} />
      <Toaster />
    </Suspense>
  );
}

export default App;

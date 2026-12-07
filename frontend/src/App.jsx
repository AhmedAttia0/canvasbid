import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./page/Home";
import ArtworksHome from "./page/ArtworksHome";
import "./App.css";
import { ErrorProvider } from "./component/ErrorDialog";
import { AuthProvider } from "./context/AuthContext";
import { WatchlistProvider } from "./context/WatchlistContext";
import { NotificationProvider } from "./context/NotificationContext";
import ProtectedRoute from "./component/ProtectedRoute";
import { LoadingSpinner } from "./component/LoadingSpinner";

const Contact = lazy(() => import("./page/Contactus"));
const LoginForm = lazy(() => import("./page/Login"));
const RegisterForm = lazy(() => import("./page/Register"));
const Dashboard = lazy(() => import("./admin/pages/dashboard/Dashboard"));
const Artworks = lazy(() => import("./admin/pages/artworks/Artworks"));
const Users = lazy(() => import("./admin/pages/users/Users"));
const AdminMain = lazy(() => import("./admin/pages/adminMain/AdminMain"));
const Productpage = lazy(() => import("./page/Product_page"));
const Artists = lazy(() => import("./artists/artists/Artists"));
const ListArtwork = lazy(() => import("./artists/listArtwork/ListArtwork"));
const CreateArtwork = lazy(() => import("./artists/createArtwork/CreateArtwork"));
const Watchlist = lazy(() => import("./page/Watchlist"));
const Notifications = lazy(() => import("./page/Notifications"));
const ErrorPage = lazy(() => import("./page/ErrorPage"));

function App() {
  const tags = [
    "Abstract",
    "Realism",
    "Nature",
    "Portrait",
    "Digital",
    "Oil",
    "Watercolor",
    "Limited Edition",
    "Signed",
    "Modern",
  ];
  return (
    <ErrorProvider>
      <AuthProvider>
        <WatchlistProvider>
          <NotificationProvider>
            <div className="">
              {" "}
              <Suspense fallback={<LoadingSpinner />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/login" element={<LoginForm />} />
                  <Route path="/register" element={<RegisterForm />} />

                  <Route path="/admin/" element={<ProtectedRoute allowedRoles={["Admin"]} />}>
                    <Route element={<Dashboard />}>
                      <Route index element={<AdminMain />} />
                      <Route path="artworks" element={<Artworks />} />
                      <Route path="users" element={<Users />} />
                    </Route>
                  </Route>

                  <Route path="/artists/" element={<ProtectedRoute allowedRoles={["Artist"]} />}>
                    <Route element={<Artists />}>
                      <Route path="" element={<ListArtwork tags={tags} />} />
                      <Route path="create" element={<CreateArtwork tags={tags} />} />
                    </Route>
                  </Route>
                  <Route path="/artworks" element={<ArtworksHome />} />
                  <Route path="/watchlist" element={<Watchlist />} />
                  <Route path="/notifications" element={<Notifications />} />
                  <Route path="/product/:id" element={<Productpage />} />
                  <Route path="/error" element={<ErrorPage />} />
                  <Route path="*" element={<ErrorPage />} />
                </Routes>
              </Suspense>
            </div>
          </NotificationProvider>
        </WatchlistProvider>
      </AuthProvider>
    </ErrorProvider>
  );
}

export default App;

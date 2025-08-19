import {createBrowserRouter, RouterProvider, Outlet} from "react-router-dom";
import "./app.scss";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'react-toastify/dist/ReactToastify.css';
import Dashboard from "./pages/dashboard/dashboard";
import Sarcini from "./pages/sarcini/sarcini";
import Proprietati from "./pages/proprietati/proprietati";
import Navbar from "./components/Navbar/navbar";
import Footer from "./components/Footer/footer";
import Login from "./pages/login/login";
import Angajati from "./pages/angajati/angajati";
import { ToastContainer } from "react-toastify";
import { Protector } from "./local";
import { Component } from "react";
import Logout from "./pages/login/logout";
import Register from "./pages/register/register";
import Plati from "./pages/numere/plati";
import Program from "./pages/program/program";
import Profil from "./pages/profil/profil";


const Layout = () =>{
  return (
    <div className="app">
      <Navbar/>
      <Outlet/>
      <Footer/>
      <ToastContainer/>
    </div>
  )
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout/>,
    children: [
      {
        path:"/",
        element:<Protector Component={<Dashboard/>}/>
      },
      {
        path:"/sarcini",
        element:<Protector Component={<Sarcini/>}/>
      },
      {
        path:"/plati",
        element:<Protector Component={<Plati/>}/>
      },
      {
        path:"/proprietati",
        element:<Protector Component={<Proprietati/>}/>
      },
      {
        path:"/login",
        element:<Login/>
      },
      {
        path:"/angajati",
        element:<Protector Component={<Angajati/>}/>
      },
      {
        path:"/logout",
        element:<Logout/>
      },
      {
        path:"/register",
        element:<Register/>
      },
      {
        path:"/program",
        element:<Protector Component={<Program/>}/>
      },
      {
        path:"/profil",
        element:<Protector Component={<Profil/>}/>
      },
    ]
  },
]);

function App() {
  return (
    <div>
      <RouterProvider router={router} />
    </div>
  );
}

export default App;

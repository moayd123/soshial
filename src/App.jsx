import { createBrowserRouter, RouterProvider } from "react-router-dom"
import Home from "./Pages/Home/Home"
import Login from "./Pages/Login/Login"
import Register from "./Pages/Register/Register"
import Navbar from "./assets/Components/Navbar/Navbar"
import Layout from "./assets/Components/Layout/Layout"
import NotFound from "./assets/Components/NotFound/NotFound"
import AuthContextProvider from "./context/AuthContextProvider"
import PostData from "./postData/PostData"
import Profile from "./Pages/profile/Profile"
import Unauthorized from './assets/Components/unauthorized/Unauthorized';
import AuthRoute from "./assets/Components/authRoute/AuthRoute"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ToastContainer } from "react-toastify"

 const routes = createBrowserRouter([
    {
      path:'/',element:<Layout/>, children: [
         {index:true,element:<Unauthorized> <Home/> </Unauthorized>},
    {path:'/login',element: <AuthRoute> <Login/></AuthRoute>},
      {path:'/register',element:<AuthRoute><Register/></AuthRoute> },
      {path:'/*',element:<NotFound/>},
       {path:'profile',element:<Unauthorized> <Profile/></Unauthorized> },
 {path:'PostData/:postId',element: <PostData/>},
      ]
    },
  // <PostData/>
])

const client = new QueryClient()

function App() {

  return <>
    <QueryClientProvider client={client} >
       <AuthContextProvider>
         <ToastContainer />
      <RouterProvider router={routes} />
    </AuthContextProvider>

    </QueryClientProvider>
    </>
  
}

export default App

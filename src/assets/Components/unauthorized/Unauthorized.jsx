import React, { useContext } from 'react'
import { authContext } from '../../../context/AuthContextProvider'
import { LogIn } from 'lucide-react'
import Login from '../../../Pages/Login/Login'
import { Navigate } from 'react-router-dom'

export default function Unauthorized({children}) {

    let {token} = useContext(authContext)

    if(!token) {
        return <Navigate to={"/login"}/>
    }
  return <>
  {children}
  </>
}

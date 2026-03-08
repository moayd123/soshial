import React from 'react'
import Navbar from '../Navbar/Navbar'
import Footer from '../Footer/Footer'
import { Outlet } from 'react-router-dom'

export default function Layout() {
  return (
    <div>
        <Navbar />
      <div className='bg-slate-200 py-18 '>
<Outlet />
</div>  
        <Footer />
    </div>
  )
}

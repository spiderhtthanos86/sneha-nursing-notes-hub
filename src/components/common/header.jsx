import React from 'react'
import Topbar from "../layout/topbar"
import Navbar from "./navbar"

function header() {
  return (
    
        <header className='border-b border-gray-200'>
        <Topbar/>
      <Navbar/>
    </header>
  )
}

export default header

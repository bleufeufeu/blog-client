import './App.css'
import { Outlet } from "react-router-dom";
import { AuthContext } from './AuthContext';

function App() {  
  return (
    <>
      <Outlet />
    </>
  );
}

export default App

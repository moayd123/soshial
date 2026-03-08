import { Navbar, NavbarContent, NavbarItem, Button } from "@heroui/react";
import { Link, useNavigate } from "react-router-dom";
import { authContext } from "../../../context/AuthContextProvider";
import { useContext } from "react";

export default function MyNavBar() {
  const { token, setToken, userPhoto } = useContext(authContext); 
  const nav = useNavigate();

  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
    nav("/login");
  }

  return (
    <Navbar>
      {token && (
        <>
          <NavbarItem isActive>
            <Link to="/" className="text-secondary">
              Home
            </Link>
          </NavbarItem>

          <NavbarItem isActive>
            <Link to="/profile">
              <img
                src={userPhoto || "/default-avatar.png"} 
                alt="Profile"
                className="w-8 h-8 rounded-full border border-gray-300"
              />
            </Link>
          </NavbarItem>
        </>
      )}

      <NavbarContent justify="end">
        {token ? (
          <NavbarItem className="hidden lg:flex">
            <Button color="danger" variant="flat" onClick={handleLogout}>
              Logout
            </Button>
          </NavbarItem>
        ) : (
          <>
            <NavbarItem className="hidden lg:flex">
              <Link to="/login">Login</Link>
            </NavbarItem>

            <NavbarItem>
              <Button as={Link} color="primary" to="/register" variant="flat">
                Sign Up
              </Button>
            </NavbarItem>
          </>
        )}
      </NavbarContent>
    </Navbar>
  );
}
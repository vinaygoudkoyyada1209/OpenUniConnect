// src/components/LogoutButton.jsx
import { useNavigate } from "react-router-dom";
import { logout } from "../auth/auth";

export default function LogoutButton() {
  const navigate = useNavigate();

  function onLogout() {
    logout();
    navigate("/");
  }

  return (
    <button
      onClick={onLogout}
      className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 transition"
    >
      Logout
    </button>
  );
}
